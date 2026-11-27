/**
 * Cálculos do painel, do orçamento e das metas.
 * Convenção: despesa negativa nos lançamentos; os resultados são positivos.
 */
import { monthRange, shiftMonth } from "./month";
import { totals } from "./summary";
import type { Transaction } from "./types";

type Tx = Pick<Transaction, "date" | "amount_cents" | "kind" | "category_id">;

/** Conta como gasto: despesas e estornos (que diminuem o gasto). Ignora receitas e pagamentos de fatura. */
function isSpending(t: Tx): boolean {
  if (t.kind === "payment") return false;
  return t.amount_cents < 0 || t.kind === "refund";
}

/** Gasto por categoria (positivo), do maior para o menor. Estornos descontam da categoria. */
export function spendingByCategory(txs: Tx[]): { categoryId: string | null; cents: number }[] {
  const map = new Map<string | null, number>();
  for (const t of txs) {
    if (!isSpending(t)) continue;
    map.set(t.category_id, (map.get(t.category_id) ?? 0) - t.amount_cents);
  }
  return [...map.entries()]
    .map(([categoryId, cents]) => ({ categoryId, cents }))
    .filter((x) => x.cents > 0)
    .sort((a, b) => b.cents - a.cents);
}

/** Entradas e saídas de cada um dos `count` meses terminando em `endMonth`. */
export function monthlySeries(txs: Tx[], endMonth: string, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const month = shiftMonth(endMonth, i - count + 1);
    const [from, to] = monthRange(month);
    const t = totals(txs.filter((x) => x.date >= from && x.date <= to));
    return { month, incomeCents: t.incomeCents, expenseCents: t.expenseCents };
  });
}

export type BudgetLevel = "ok" | "warning" | "over";

/** Situação do orçamento: alerta a partir de 80%, estourado a partir de 100%. */
export function budgetStatus(spentCents: number, limitCents: number): { pct: number; level: BudgetLevel; remainingCents: number } {
  const pct = limitCents > 0 ? Math.round((spentCents / limitCents) * 100) : 0;
  const level: BudgetLevel = pct >= 100 ? "over" : pct >= 80 ? "warning" : "ok";
  return { pct, level, remainingCents: limitCents - spentCents };
}

/** Progresso de uma meta de economia. */
export function goalProgress(targetCents: number, contributions: { amount_cents: number }[], deadline: string | null, today: string) {
  const saved = contributions.reduce((s, c) => s + c.amount_cents, 0);
  const remaining = Math.max(0, targetCents - saved);
  const pct = targetCents > 0 ? Math.min(100, Math.max(0, Math.round((saved / targetCents) * 100))) : 0;
  let monthsLeft: number | null = null;
  let perMonthCents: number | null = null;
  if (deadline) {
    const [ty, tm] = today.slice(0, 7).split("-").map(Number);
    const [dy, dm] = deadline.slice(0, 7).split("-").map(Number);
    monthsLeft = Math.max(0, (dy - ty) * 12 + (dm - tm));
    perMonthCents = remaining === 0 ? 0 : Math.ceil(remaining / Math.max(1, monthsLeft));
  }
  return { savedCents: saved, remainingCents: remaining, pct, done: saved >= targetCents, monthsLeft, perMonthCents };
}
