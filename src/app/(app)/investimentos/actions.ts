"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseBRL } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: number };

export async function saveInvestment(_prev: FormState, fd: FormData): Promise<FormState> {
  const id = String(fd.get("id") ?? "");
  const name = String(fd.get("name") ?? "").trim();
  const type = String(fd.get("type") ?? "outro").slice(0, 40);
  const colorRaw = String(fd.get("color") ?? "");
  const color = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw : "#db2777";
  if (!name || name.length > 60) return { error: "Dê um nome (ex.: Caixinha Nubank)." };
  const supabase = await createClient();
  const row = { name, type, color };
  if (id) {
    const { error } = await supabase.from("investments").update(row).eq("id", id);
    if (error) return { error: "Não foi possível salvar." };
    revalidatePath("/", "layout");
    redirect(`/investimentos/${id}`);
  }
  const { data, error } = await supabase.from("investments").insert(row).select("id").single();
  if (error) return { error: "Não foi possível salvar." };
  // Valor inicial opcional
  const first = parseBRL(String(fd.get("amount") ?? ""));
  const date = String(fd.get("date") ?? "");
  if (first && first > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    await supabase.from("investment_movements").insert({ investment_id: data.id, date, amount_cents: first });
  }
  revalidatePath("/", "layout");
  return { ok: Date.now() };
}

export async function deleteInvestment(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("investments").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
  redirect("/investimentos");
}

/** Aplicação (colocar dinheiro) ou resgate (tirar) num investimento. */
export async function addMovement(_prev: FormState, fd: FormData): Promise<FormState> {
  const investmentId = String(fd.get("investment_id") ?? "");
  const type = String(fd.get("type") ?? "in");
  const amount = parseBRL(String(fd.get("amount") ?? ""));
  const date = String(fd.get("date") ?? "");
  const note = String(fd.get("note") ?? "").trim().slice(0, 120) || null;
  if (amount === null || amount === 0) return { error: "Digite um valor (ex.: 100,00)." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Escolha uma data válida." };
  const supabase = await createClient();
  const { error } = await supabase.from("investment_movements").insert({
    investment_id: investmentId, date, note, amount_cents: type === "out" ? -Math.abs(amount) : Math.abs(amount),
  });
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/", "layout");
  return { ok: Date.now() };
}

export async function deleteMovement(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("investment_movements").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
}
