/**
 * Conferência da fatura: compara a soma dos lançamentos de uma fatura com o
 * total que você digitou, separa os grupos e aponta duplicados e parcelas faltando.
 *
 * Convenção: lançamentos têm despesa NEGATIVA; os totais da fatura são exibidos
 * como valores POSITIVOS (quanto você deve pagar).
 */
import { merchantKey, normalizeText } from "./classify";
import type { Transaction } from "./types";

export type StmtTx = Pick<
  Transaction,
  "id" | "date" | "description" | "amount_cents" | "kind" | "installment_number" | "installment_total" | "source"
> & { import_id?: string | null; category_id?: string | null };

export interface Duplicate {
  id: string;
  reason: string;
}

export interface MissingInstallment {
  description: string;
  number: number;
  total: number;
  amountCents: number; // positivo
}

export interface Reconciliation {
  avista: StmtTx[];
  parcelas: StmtTx[];
  encargos: StmtTx[]; // tarifas, juros/IOF e estornos
  pagamentos: StmtTx[]; // não entram na soma
  subtotalAvista: number;
  subtotalParcelas: number;
  subtotalEncargos: number;
  computedTotal: number;
  informedTotal: number | null;
  difference: number | null; // informado - calculado
  matches: boolean | null;
  duplicates: Duplicate[];
  missing: MissingInstallment[];
  hints: string[];
}

const charge = (txs: StmtTx[]) => -txs.reduce((s, t) => s + t.amount_cents, 0);

function daysBetween(a: string, b: string): number {
  return Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;
}

export function findDuplicates(txs: StmtTx[]): Duplicate[] {
  const out = new Map<string, string>();
  const nonPayment = txs.filter((t) => t.kind !== "payment");

  // 1) Mesma data, mesmo valor e mesma descrição — exceto quando as duas linhas
  //    vieram do MESMO arquivo do banco (aí são compras reais repetidas).
  const seen = new Map<string, StmtTx>();
  for (const t of nonPayment) {
    const k = `${t.date}|${t.amount_cents}|${normalizeText(t.description)}|${t.installment_number ?? ""}`;
    const first = seen.get(k);
    if (first && !(first.import_id && first.import_id === t.import_id)) out.set(t.id, "Repetido: mesma data, valor e descrição");
    else if (!first) seen.set(k, t);
  }

  // 2) Mesma parcela da mesma loja aparecendo duas vezes (ex.: lançada à mão e importada)
  const parc = new Map<string, StmtTx>();
  for (const t of nonPayment) {
    if (!t.installment_total || out.has(t.id)) continue;
    const k = `${merchantKey(t.description)}|${t.installment_number}/${t.installment_total}`;
    const prev = parc.get(k);
    if (prev) out.set(t.source === "manual" ? t.id : prev.id, `Parcela ${t.installment_number}/${t.installment_total} aparece duas vezes`);
    else parc.set(k, t);
  }

  // 3) Lançado à mão com o mesmo valor de um importado, em datas próximas
  const imported = nonPayment.filter((t) => t.source === "import");
  for (const m of nonPayment.filter((t) => t.source === "manual" && !out.has(t.id))) {
    const twin = imported.find((i) => i.amount_cents === m.amount_cents && daysBetween(i.date, m.date) <= 5 && !out.has(i.id));
    if (twin) out.set(m.id, `Possível duplicado: lançado à mão e também importado (“${twin.description}”)`);
  }
  return [...out.entries()].map(([id, reason]) => ({ id, reason }));
}

/** Parcelas que estavam na fatura anterior e deveriam continuar nesta. */
export function findMissingInstallments(current: StmtTx[], previous: StmtTx[]): MissingInstallment[] {
  const have = new Set(
    current.filter((t) => t.installment_total).map((t) => `${merchantKey(t.description)}|${t.installment_number}/${t.installment_total}`),
  );
  const out: MissingInstallment[] = [];
  for (const p of previous) {
    if (!p.installment_total || !p.installment_number || p.installment_number >= p.installment_total) continue;
    const next = p.installment_number + 1;
    const key = `${merchantKey(p.description)}|${next}/${p.installment_total}`;
    if (!have.has(key)) {
      out.push({ description: p.description.replace(/\s*-?\s*parc(ela)?\.?\s*\d+\s*(\/|de)\s*\d+\s*$/i, "").trim() || p.description, number: next, total: p.installment_total, amountCents: -p.amount_cents });
      have.add(key);
    }
  }
  return out;
}

export function reconcile(current: StmtTx[], previous: StmtTx[], informedTotal: number | null): Reconciliation {
  const pagamentos = current.filter((t) => t.kind === "payment");
  const parcelas = current.filter((t) => t.kind === "installment");
  const encargos = current.filter((t) => t.kind === "fee" || t.kind === "interest" || t.kind === "refund");
  const avista = current.filter((t) => t.kind === "normal");

  const subtotalAvista = charge(avista);
  const subtotalParcelas = charge(parcelas);
  const subtotalEncargos = charge(encargos);
  const computedTotal = subtotalAvista + subtotalParcelas + subtotalEncargos;
  const difference = informedTotal === null ? null : informedTotal - computedTotal;
  const duplicates = findDuplicates(current);
  const missing = findMissingInstallments(current, previous);

  const hints: string[] = [];
  if (difference !== null && difference !== 0) {
    const byId = new Map(current.map((t) => [t.id, t]));
    const dupSum = duplicates.reduce((s, d) => s - (byId.get(d.id)?.amount_cents ?? 0), 0);
    const missSum = missing.reduce((s, m) => s + m.amountCents, 0);
    if (difference < 0 && dupSum === -difference) hints.push("A diferença é exatamente a soma dos lançamentos marcados como duplicados.");
    if (difference > 0 && missSum === difference) hints.push("A diferença é exatamente a soma das parcelas que estão faltando.");
    const single = missing.find((m) => m.amountCents === difference);
    if (difference > 0 && !single && missSum !== difference) hints.push("Faltam lançamentos nesta fatura: confira compras recentes, tarifas ou IOF que ainda não foram lançados.");
    if (difference < 0 && dupSum !== -difference) hints.push("Há lançamentos a mais: confira duplicados ou compras que pertencem a outra fatura.");
  }

  return {
    avista, parcelas, encargos, pagamentos,
    subtotalAvista, subtotalParcelas, subtotalEncargos,
    computedTotal, informedTotal, difference,
    matches: difference === null ? null : difference === 0,
    duplicates, missing, hints,
  };
}
