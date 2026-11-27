"use server";

import { revalidatePath } from "next/cache";
import { parseBRL } from "@/lib/format";
import { shiftMonth } from "@/lib/month";
import { createClient } from "@/lib/supabase/server";

const okMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);

/** Define (ou remove, se vazio) o limite de uma categoria no mês. */
export async function saveBudget(fd: FormData) {
  const categoryId = String(fd.get("category_id") ?? "");
  const month = String(fd.get("month") ?? "");
  const raw = String(fd.get("limit") ?? "").trim();
  if (!okMonth(month) || !categoryId) return;
  const supabase = await createClient();
  const cents = raw === "" ? 0 : parseBRL(raw);
  if (cents === null) return;
  if (cents <= 0) {
    await supabase.from("budgets").delete().eq("category_id", categoryId).eq("month", `${month}-01`);
  } else {
    await supabase.from("budgets").upsert(
      { category_id: categoryId, month: `${month}-01`, limit_cents: Math.abs(cents) },
      { onConflict: "category_id,month" },
    );
  }
  revalidatePath("/", "layout");
}

/** Copia todos os limites do mês anterior para o mês escolhido. */
export async function copyPreviousBudgets(fd: FormData) {
  const month = String(fd.get("month") ?? "");
  if (!okMonth(month)) return;
  const supabase = await createClient();
  const { data: prev } = await supabase.from("budgets").select("category_id, limit_cents").eq("month", `${shiftMonth(month, -1)}-01`);
  if (prev?.length) {
    await supabase.from("budgets").upsert(
      prev.map((p) => ({ category_id: p.category_id, limit_cents: p.limit_cents, month: `${month}-01` })),
      { onConflict: "category_id,month" },
    );
  }
  revalidatePath("/", "layout");
}
