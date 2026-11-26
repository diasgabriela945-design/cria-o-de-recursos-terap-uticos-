"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { parseCategoryForm } from "@/lib/validation";

export type FormState = { error?: string; ok?: number };

export async function saveCategory(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = parseCategoryForm(fd);
  if (!parsed.ok) return { error: parsed.error };
  const id = String(fd.get("id") ?? "");
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("categories").update(parsed.data).eq("id", id)
    : await supabase.from("categories").insert(parsed.data);
  if (error) {
    return { error: error.code === "23505" ? "Já existe uma categoria com esse nome." : "Não foi possível salvar." };
  }
  revalidatePath("/", "layout");
  if (id) redirect("/mais/categorias");
  return { ok: Date.now() }; // limpa o formulário de nova categoria
}

export async function deleteCategory(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("categories").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
  redirect("/mais/categorias");
}
