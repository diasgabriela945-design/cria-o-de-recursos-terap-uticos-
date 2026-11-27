/** Cálculos de resumo sobre uma lista de lançamentos. */
import type { Transaction } from "./types";

type Tx = Pick<Transaction, "date" | "amount_cents" | "kind">;

export interface Totals {
  incomeCents: number; // entradas (positivo)
  expenseCents: number; // saídas (positivo, para exibir)
  balanceCents: number; // entradas - saídas
}

/**
 * Soma entradas e saídas. Pagamentos de fatura (kind = "payment") são ignorados,
 * porque o gasto já foi contado nas compras do cartão — senão contaria duas vezes.
 * Estornos (kind = "refund") diminuem as saídas em vez de contar como entrada.
 */
export function totals(txs: Tx[]): Totals {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (t.kind === "payment") continue;
    // Estorno não é dinheiro recebido: ele diminui as saídas.
    if (t.kind === "refund") expense -= t.amount_cents;
    else if (t.amount_cents > 0) income += t.amount_cents;
    else expense += -t.amount_cents;
  }
  return { incomeCents: income, expenseCents: expense, balanceCents: income - expense };
}

/** Agrupa por dia (mais recente primeiro), com o total de cada dia. */
export function groupByDay<T extends Tx>(txs: T[]): { date: string; items: T[]; totalCents: number }[] {
  const map = new Map<string, T[]>();
  for (const t of txs) {
    const list = map.get(t.date) ?? [];
    list.push(t);
    map.set(t.date, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .map(([date, items]) => ({
      date,
      items,
      totalCents: items.reduce((s, t) => s + t.amount_cents, 0),
    }));
}
