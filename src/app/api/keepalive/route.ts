/**
 * "Visita" diária ao banco de dados, chamada automaticamente pela Vercel
 * (ver vercel.json). Mantém o projeto do Supabase ativo para que o plano
 * grátis não o pause por falta de uso. Não lê nem devolve nenhum dado.
 */
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) return Response.json({ ok: false, reason: "not-configured" });
  try {
    // Consulta simples ao banco (sem login, o banco responde "sem permissão", o que já conta como atividade).
    const res = await fetch(`${SUPABASE_URL}/rest/v1/categories?select=id&limit=1`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return Response.json({ ok: true, status: res.status });
  } catch {
    return Response.json({ ok: false, reason: "unreachable" }, { status: 503 });
  }
}
