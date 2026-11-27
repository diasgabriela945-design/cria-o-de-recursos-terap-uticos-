"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseBRL } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type GoalState = { error?: string; ok?: number };

export async function saveGoal(_prev: GoalState, fd: FormData): Promise<GoalState> {
  const id = String(fd.get("id") ?? "");
  const name = String(fd.get("name") ?? "").trim();
  const target = parseBRL(String(fd.get("target") ?? ""));
  const deadlineRaw = String(fd.get("deadline") ?? "").trim();
  const deadline = /^\d{4}-(0[1-9]|1[0-2])$/.test(deadlineRaw) ? `${deadlineRaw}-01` : null;
  const colorRaw = String(fd.get("color") ?? "");
  const color = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw : "#db2777";
  if (!name || name.length > 60) return { error: "Dê um nome para a meta (ex.: Viagem)." };
  if (target === null || target <= 0) return { error: "Digite o valor que você quer juntar (ex.: 5.000,00)." };
  const supabase = await createClient();
  const row = { name, target_cents: target, deadline, color };
  const { error } = id ? await supabase.from("goals").update(row).eq("id", id) : await supabase.from("goals").insert(row);
  if (error) return { error: "Não foi possível salvar a meta." };
  revalidatePath("/", "layout");
  if (id) redirect(`/metas/${id}`);
  return { ok: Date.now() };
}

export async function deleteGoal(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("goals").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
  redirect("/metas");
}

/** Aporte (guardar dinheiro) ou retirada (valor negativo) numa meta. */
export async function addContribution(_prev: GoalState, fd: FormData): Promise<GoalState> {
  const goalId = String(fd.get("goal_id") ?? "");
  const type = String(fd.get("type") ?? "in");
  const cents = parseBRL(String(fd.get("amount") ?? ""));
  const date = String(fd.get("date") ?? "");
  if (cents === null || cents === 0) return { error: "Digite um valor (ex.: 200,00)." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Escolha uma data válida." };
  const supabase = await createClient();
  const { error } = await supabase.from("goal_contributions").insert({
    goal_id: goalId, date, amount_cents: type === "out" ? -Math.abs(cents) : Math.abs(cents),
  });
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/", "layout");
  return { ok: Date.now() };
}

export async function deleteContribution(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("goal_contributions").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
}
