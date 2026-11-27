/**
 * Projeção das próximas faturas de um cartão, com base nas parcelas que ainda vão vencer.
 *
 * Para cada compra parcelada (mesma loja + mesmo número total de parcelas), pega a
 * parcela mais recente conhecida e projeta as que faltam, uma por mês.
 * Lançamentos que já existem em faturas futuras (ex.: parcelas lançadas à mão)
 * também entram no total.
 */
import { merchantKey } from "./classify";
import { shiftMonth } from "./month";
import type { Transaction } from "./types";

export type ProjTx = Pick<Transaction, "description" | "amount_cents" | "kind" | "installment_number" | "installment_total" | "statement_month">;

export interface ProjectedMonth {
  month: string; // "AAAA-MM"
  existingCents: number; // já lançado nessa fatura (positivo)
  projectedCents: number; // parcelas previstas que ainda não existem (positivo)
  totalCents: number;
  items: { description: string; number: number; total: number; amountCents: number; projected: boolean }[];
}

export function projectStatements(txs: ProjTx[], fromMonth: string, count: number): ProjectedMonth[] {
  const months = Array.from({ length: count }, (_, i) => shiftMonth(fromMonth, i + 1));
  const result = new Map<string, ProjectedMonth>(
    months.map((m) => [m, { month: m, existingCents: 0, projectedCents: 0, totalCents: 0, items: [] }]),
  );

  // 1) O que já existe nas faturas futuras
  for (const t of txs) {
    const m = t.statement_month?.slice(0, 7);
    const pm = m ? result.get(m) : undefined;
    if (!pm || t.kind === "payment") continue;
    pm.existingCents += -t.amount_cents;
    if (t.installment_total) {
      pm.items.push({ description: t.description, number: t.installment_number ?? 0, total: t.installment_total, amountCents: -t.amount_cents, projected: false });
    }
  }

  // 2) Parcelas que ainda não existem: parte da parcela mais recente de cada compra
  const latest = new Map<string, ProjTx>();
  for (const t of txs) {
    if (!t.installment_total || !t.installment_number || !t.statement_month) continue;
    const key = `${merchantKey(t.description)}|${t.installment_total}`;
    const cur = latest.get(key);
    if (!cur || t.installment_number > cur.installment_number!) latest.set(key, t);
  }
  for (const t of latest.values()) {
    const base = t.statement_month!.slice(0, 7);
    for (let n = t.installment_number! + 1; n <= t.installment_total!; n++) {
      const pm = result.get(shiftMonth(base, n - t.installment_number!));
      if (!pm) continue;
      pm.projectedCents += -t.amount_cents;
      pm.items.push({ description: t.description, number: n, total: t.installment_total!, amountCents: -t.amount_cents, projected: true });
    }
  }

  for (const pm of result.values()) pm.totalCents = pm.existingCents + pm.projectedCents;
  return months.map((m) => result.get(m)!);
}
