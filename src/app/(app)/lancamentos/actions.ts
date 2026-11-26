"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buildInstallments, statementMonthFor } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";
import { parseTransactionForm } from "@/lib/validation";

export type FormState = { error?: string };

/** Cria ou edita um lançamento manual. */
export async function saveTransaction(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = parseTransactionForm(fd);
  if (!parsed.ok) return { error: parsed.error };
  const t = parsed.data;
  const id = String(fd.get("id") ?? "");
  const supabase = await createClient();

  const { data: account } = await supabase
    .from("accounts").select("type, closing_day, due_day").eq("id", t.account_id).maybeSingle();
  if (!account) return { error: "Conta não encontrada." };
  const card = account.type === "credit_card" ? { closing_day: account.closing_day!, due_day: account.due_day! } : null;

  const base = {
    account_id: t.account_id,
    category_id: t.category_id,
    description: t.description,
    notes: t.notes,
  };

  if (id) {
    // Edição: altera só este lançamento.
    const { error } = await supabase.from("transactions").update({
      ...base,
      date: t.date,
      amount_cents: t.amount_cents,
      statement_month: card ? `${statementMonthFor(t.date, card)}-01` : null,
    }).eq("id", id);
    if (error) return { error: "Não foi possível salvar. Tente novamente." };
  } else if (card && t.installments > 1) {
    // Compra parcelada no cartão: uma linha por parcela, cada uma na sua fatura.
    const rows = buildInstallments(t.date, t.amount_cents, t.installments, card).map((p) => ({
      ...base,
      date: p.date,
      amount_cents: p.amount_cents,
      kind: "installment",
      installment_number: p.number,
      installment_total: p.total,
      statement_month: p.statement_month,
    }));
    const { error } = await supabase.from("transactions").insert(rows);
    if (error) return { error: "Não foi possível salvar. Tente novamente." };
  } else {
    const { error } = await supabase.from("transactions").insert({
      ...base,
      date: t.date,
      amount_cents: t.amount_cents,
      statement_month: card ? `${statementMonthFor(t.date, card)}-01` : null,
    });
    if (error) return { error: "Não foi possível salvar. Tente novamente." };
  }

  revalidatePath("/", "layout");
  redirect(`/lancamentos?mes=${t.date.slice(0, 7)}`);
}

export async function deleteTransaction(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const supabase = await createClient();
  await supabase.from("transactions").delete().eq("id", id);
  revalidatePath("/", "layout");
  redirect(`/lancamentos?mes=${String(fd.get("mes") ?? "")}`);
}
