/**
 * Gastos fixos x variáveis, contas fixas do mês, planejamento e investimentos.
 * Funções puras (testadas). Valores em centavos; resultados positivos.
 */
import { clampDay } from "./billing";
import { spendingByCategory } from "./dashboard";
import type { Category, ExpenseType, Transaction } from "./types";

type Tx = Pick<Transaction, "date" | "amount_cents" | "kind" | "category_id">;

/** (b) Quanto foi gasto em categorias fixas e variáveis (sem categoria conta como variável). */
export function splitFixedVariable(txs: Tx[], categories: Pick<Category, "id" | "expense_type">[]) {
  const type = new Map(categories.map((c) => [c.id, c.expense_type ?? "variable"]));
  let fixed = 0;
  let variable = 0;
  for (const s of spendingByCategory(txs)) {
    if (s.categoryId && type.get(s.categoryId) === "fixed") fixed += s.cents;
    else variable += s.cents;
  }
  return { fixedCents: fixed, variableCents: variable };
}

export interface FixedBill { id: string; name: string; amount_cents: number; due_day: number; active: boolean }
export interface BillPayment { bill_id: string; amount_cents: number; paid_on: string }
export type BillStatus = "paid" | "pending" | "overdue";

/** (a) Situação das contas fixas no mês: paga, a vencer ou atrasada. */
export function billsOfMonth(bills: FixedBill[], payments: BillPayment[], month: string, today: string) {
  const paidBy = new Map(payments.map((p) => [p.bill_id, p]));
  const items = bills
    .filter((b) => b.active || paidBy.has(b.id))
    .map((b) => {
      const due = `${month}-${String(clampDay(month, b.due_day)).padStart(2, "0")}`;
      const payment = paidBy.get(b.id);
      const status: BillStatus = payment ? "paid" : today > due ? "overdue" : "pending";
      return { bill: b, due, status, payment };
    })
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.bill.name.localeCompare(b.bill.name)));
  const totalCents = items.reduce((s, i) => s + (i.payment?.amount_cents ?? i.bill.amount_cents), 0);
  const paidCents = items.reduce((s, i) => s + (i.payment?.amount_cents ?? 0), 0);
  return { items, totalCents, paidCents, remainingCents: totalCents - paidCents, pendingCount: items.filter((i) => i.status !== "paid").length };
}

export interface PlannedItem { expense_type: ExpenseType; planned_cents: number; actual_cents: number | null }

/** (c) Totais da planilha: previsto, gasto e diferença por tipo. */
export function planningTotals(items: PlannedItem[]) {
  const sum = (t: ExpenseType) => {
    const list = items.filter((i) => i.expense_type === t);
    const planned = list.reduce((s, i) => s + i.planned_cents, 0);
    const actual = list.reduce((s, i) => s + (i.actual_cents ?? 0), 0);
    return { plannedCents: planned, actualCents: actual, differenceCents: planned - actual };
  };
  const fixed = sum("fixed");
  const variable = sum("variable");
  return {
    fixed, variable,
    total: {
      plannedCents: fixed.plannedCents + variable.plannedCents,
      actualCents: fixed.actualCents + variable.actualCents,
      differenceCents: fixed.differenceCents + variable.differenceCents,
    },
  };
}

/** Investimentos: total aplicado em cada um (aplicações − resgates) e no geral. */
export function investmentTotals(movements: { investment_id: string; amount_cents: number }[]) {
  const by = new Map<string, number>();
  for (const m of movements) by.set(m.investment_id, (by.get(m.investment_id) ?? 0) + m.amount_cents);
  return { byInvestment: by, totalCents: [...by.values()].reduce((s, v) => s + v, 0) };
}
