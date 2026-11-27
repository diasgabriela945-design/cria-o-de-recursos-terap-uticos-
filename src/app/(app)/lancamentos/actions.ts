"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buildInstallments, statementMonthFor } from "@/lib/billing";
import { learnCategory } from "@/lib/learning";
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
    const { data: old } = await supabase
      .from("transactions").select("category_id, statement_month, kind, date, account_id").eq("id", id).maybeSingle();
    if (!old) return { error: "Lançamento não encontrado." };
    // Mês da fatura: o escolhido no formulário; senão mantém o atual (ex.: veio da
    // fatura importada); só recalcula se a data ou o cartão mudaram.
    let statement_month: string | null = null;
    if (card) {
      if (t.statement_month) statement_month = `${t.statement_month}-01`;
      else if (old.statement_month && old.date === t.date && old.account_id === t.account_id) statement_month = old.statement_month;
      else statement_month = `${statementMonthFor(t.date, card)}-01`;
    }
    const { error } = await supabase.from("transactions").update({
      ...base,
      date: t.date,
      amount_cents: t.amount_cents,
      statement_month,
      kind: card && t.kind ? t.kind : old.kind,
    }).eq("id", id);
    if (error) return { error: "Não foi possível salvar. Tente novamente." };
    // Aprendizado: se ela mudou a categoria, o app guarda a regra para as próximas vezes.
    if (t.category_id && t.category_id !== old.category_id) {
      await learnCategory(supabase, t.description, t.category_id);
    }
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
