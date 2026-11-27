"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { statementMonthFor } from "@/lib/billing";
import { parseBRL } from "@/lib/format";
import { shiftMonth } from "@/lib/month";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: number };
const okMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const okDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);

// ------------------------------------------------------------ (a) contas fixas

export async function saveBill(_prev: FormState, fd: FormData): Promise<FormState> {
  const id = String(fd.get("id") ?? "");
  const name = String(fd.get("name") ?? "").trim();
  const amount = parseBRL(String(fd.get("amount") ?? ""));
  const due = Number(fd.get("due_day"));
  if (!name || name.length > 60) return { error: "Dê um nome (ex.: Aluguel)." };
  if (amount === null || amount <= 0) return { error: "Digite o valor (ex.: 1.500,00)." };
  if (!Number.isInteger(due) || due < 1 || due > 31) return { error: "Dia de vencimento deve ser entre 1 e 31." };
  const row = {
    name, amount_cents: amount, due_day: due,
    category_id: String(fd.get("category_id") ?? "") || null,
    account_id: String(fd.get("account_id") ?? "") || null,
    active: id ? fd.get("active") === "on" : true,
  };
  const supabase = await createClient();
  const { error } = id ? await supabase.from("fixed_bills").update(row).eq("id", id) : await supabase.from("fixed_bills").insert(row);
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/", "layout");
  if (id) redirect("/fixos");
  return { ok: Date.now() };
}

export async function deleteBill(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("fixed_bills").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
  redirect("/fixos");
}

/** Marca a conta fixa como paga no mês e, se pedido, cria o lançamento da despesa. */
export async function markBillPaid(_prev: FormState, fd: FormData): Promise<FormState> {
  const billId = String(fd.get("bill_id") ?? "");
  const month = String(fd.get("month") ?? "");
  const paidOn = String(fd.get("paid_on") ?? "");
  const amount = parseBRL(String(fd.get("amount") ?? ""));
  if (!okMonth(month) || !okDate(paidOn)) return { error: "Data inválida." };
  if (amount === null || amount <= 0) return { error: "Digite o valor pago." };
  const supabase = await createClient();
  const { data: bill } = await supabase.from("fixed_bills").select("*").eq("id", billId).maybeSingle();
  if (!bill) return { error: "Conta não encontrada." };

  let transactionId: string | null = null;
  if (fd.get("launch") === "on" && bill.account_id) {
    const { data: acc } = await supabase.from("accounts").select("type, closing_day, due_day").eq("id", bill.account_id).maybeSingle();
    const card = acc?.type === "credit_card" ? { closing_day: acc.closing_day!, due_day: acc.due_day! } : null;
    const { data: tx, error } = await supabase.from("transactions").insert({
      account_id: bill.account_id, category_id: bill.category_id, date: paidOn,
      description: bill.name, amount_cents: -amount,
      statement_month: card ? `${statementMonthFor(paidOn, card)}-01` : null,
    }).select("id").single();
    if (error) return { error: "Não foi possível criar o lançamento." };
    transactionId = tx.id;
  }
  const { error } = await supabase.from("fixed_bill_payments").insert({
    bill_id: billId, month: `${month}-01`, amount_cents: amount, paid_on: paidOn, transaction_id: transactionId,
  });
  if (error) {
    if (transactionId) await supabase.from("transactions").delete().eq("id", transactionId);
    return { error: error.code === "23505" ? "Esta conta já está marcada como paga neste mês." : "Não foi possível salvar." };
  }
  revalidatePath("/", "layout");
  return { ok: Date.now() };
}

/** Desfaz o "pago" (e apaga o lançamento criado junto, se houver). */
export async function unmarkBillPaid(fd: FormData) {
  const supabase = await createClient();
  const id = String(fd.get("id") ?? "");
  const { data: p } = await supabase.from("fixed_bill_payments").select("transaction_id").eq("id", id).maybeSingle();
  await supabase.from("fixed_bill_payments").delete().eq("id", id);
  if (p?.transaction_id) await supabase.from("transactions").delete().eq("id", p.transaction_id);
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------ (c) planejamento

export async function addPlannedItem(fd: FormData) {
  const month = String(fd.get("month") ?? "");
  const type = fd.get("type") === "fixed" ? "fixed" : "variable";
  if (!okMonth(month)) return;
  const supabase = await createClient();
  await supabase.from("planned_items").insert({ month: `${month}-01`, expense_type: type, description: "", position: Date.now() % 2_000_000_000 });
  revalidatePath("/fixos");
}

/** Salva uma linha da planilha (chamado automaticamente ao sair do campo). */
export async function updatePlannedItem(id: string, values: { description: string; planned: string; actual: string }): Promise<FormState> {
  const planned = values.planned.trim() === "" ? 0 : parseBRL(values.planned);
  const actual = values.actual.trim() === "" ? null : parseBRL(values.actual);
  if (planned === null || planned < 0) return { error: "Valor previsto inválido." };
  if (actual !== null && actual < 0) return { error: "Valor gasto inválido." };
  if (values.actual.trim() !== "" && actual === null) return { error: "Valor gasto inválido." };
  const supabase = await createClient();
  const { error } = await supabase.from("planned_items")
    .update({ description: values.description.slice(0, 100), planned_cents: planned, actual_cents: actual }).eq("id", id);
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/fixos");
  return { ok: Date.now() };
}

export async function deletePlannedItem(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("planned_items").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/fixos");
}

/** Copia as linhas (descrição e previsto) do mês anterior. */
export async function copyPlannedFromPrevious(fd: FormData) {
  const month = String(fd.get("month") ?? "");
  if (!okMonth(month)) return;
  const supabase = await createClient();
  const { data } = await supabase.from("planned_items").select("expense_type, description, planned_cents, position")
    .eq("month", `${shiftMonth(month, -1)}-01`);
  if (data?.length) await supabase.from("planned_items").insert(data.map((d) => ({ ...d, month: `${month}-01` })));
  revalidatePath("/fixos");
}
