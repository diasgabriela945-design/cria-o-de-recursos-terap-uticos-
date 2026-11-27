"use server";

import { revalidatePath } from "next/cache";
import { parseBRL } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type TotalState = { error?: string; saved?: number };

/** Salva o total da fatura digitado (do app do banco). */
export async function saveStatementTotal(_prev: TotalState, fd: FormData): Promise<TotalState> {
  const accountId = String(fd.get("account_id") ?? "");
  const month = String(fd.get("month") ?? "");
  const raw = String(fd.get("total") ?? "").trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return { error: "Mês inválido." };
  const supabase = await createClient();

  if (raw === "") {
    await supabase.from("statements").delete().eq("account_id", accountId).eq("month", `${month}-01`);
  } else {
    const cents = parseBRL(raw);
    if (cents === null || cents < 0) return { error: "Digite o total da fatura (ex.: 1.234,56)." };
    const { error } = await supabase
      .from("statements")
      .upsert({ account_id: accountId, month: `${month}-01`, informed_total_cents: cents }, { onConflict: "account_id,month" });
    if (error) return { error: "Não foi possível salvar o total." };
  }
  revalidatePath("/fatura");
  return { saved: Date.now() };
}
