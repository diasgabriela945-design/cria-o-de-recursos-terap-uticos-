import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

/** Páginas que podem ser abertas sem estar logada. */
const PUBLIC_PATHS = ["/login"];

/** Páginas que não consultam o banco (funcionam mesmo com o Supabase fora do ar). */
const NO_DB_PATHS = ["/indisponivel", "/api/keepalive"];

/**
 * Tempo máximo esperando o Supabase. Se ele não responder (ex.: projeto pausado
 * por falta de uso), mostramos uma página explicando o que fazer, em vez de a
 * Vercel exibir o erro "504 MIDDLEWARE_INVOCATION_TIMEOUT".
 */
const SUPABASE_TIMEOUT_MS = 6000;

/**
 * Roda antes de cada página: renova a sessão de login e, se não houver
 * usuária logada, manda para a tela de login.
 */
export async function updateSession(request: NextRequest) {
  if (NO_DB_PATHS.some((p) => request.nextUrl.pathname.startsWith(p))) return NextResponse.next();
  const isPublic = PUBLIC_PATHS.some((p) => request.nextUrl.pathname.startsWith(p));

  // Sem Supabase configurado ainda: só a tela de login (que explica o que fazer).
  if (!isSupabaseConfigured()) {
    return isPublic ? NextResponse.next() : redirect(request, "/login");
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const result = await Promise.race([
    supabase.auth.getUser().catch(() => "error" as const),
    new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), SUPABASE_TIMEOUT_MS)),
  ]);
  if (result === "timeout") return redirect(request, "/indisponivel");
  const user = result === "error" ? null : result.data.user;

  if (!user && !isPublic) return redirect(request, "/login");
  if (user && isPublic) return redirect(request, "/");
  return response;
}

function redirect(request: NextRequest, path: string) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = "";
  return NextResponse.redirect(url);
}
