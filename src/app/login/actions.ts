"use server";

import { redirect } from "next/navigation";
import { loginErrorMessage } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; email?: string };

/** Ação do formulário de login (roda no servidor). */
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Preencha e-mail e senha.", email };

  const supabase = await createClient();
  let error: { code?: string; status?: number; message?: string } | null = null;
  try {
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  } catch {
    error = { status: 0 };
  }
  if (error) return { error: loginErrorMessage(error), email };

  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
