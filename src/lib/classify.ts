/**
 * Classificação automática de lançamentos importados:
 * descobre se é parcela ("Parcela 3/10"), tarifa, juros/IOF, estorno ou pagamento,
 * e gera uma "chave do estabelecimento" usada para aprender categorias.
 */
import type { TransactionKind } from "./types";

/** Minúsculas, sem acentos, só letras/números separados por um espaço. */
export function normalizeText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// "Parcela 3/10", "Parc 03/10", "PARC.3 DE 10", "- 3/10" no fim da descrição
const INSTALLMENT_PATTERNS = [
  /\bparc(?:ela)?\.?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\b/i,
  /\b(\d{1,2})\s*\/\s*(\d{1,2})\s*$/,
];

export function extractInstallment(description: string): { number: number; total: number; base: string } | null {
  for (const re of INSTALLMENT_PATTERNS) {
    const m = description.match(re);
    if (!m) continue;
    const number = Number(m[1]);
    const total = Number(m[2]);
    if (total < 2 || total > 72 || number < 1 || number > total) continue;
    const base = description.replace(m[0], "").replace(/[\s\-–:]+$/, "").replace(/^[\s\-–:]+/, "").trim();
    return { number, total, base: base || description };
  }
  return null;
}

const RULES: { kind: TransactionKind; re: RegExp }[] = [
  { kind: "payment", re: /\b(pagamento (recebido|de fatura|fatura|efetuado)|pagto fatura|pgto fatura|pag fatura|pagamento cartao)\b/ },
  { kind: "refund", re: /\b(estorno|estornado|reembolso|cancelamento de compra|credito de|devolucao)\b/ },
  { kind: "interest", re: /\b(juros|iof|multa|encargos?|mora|rotativo)\b/ },
  { kind: "fee", re: /\b(anuidade|tarifa|taxa|seguro fatura|protecao)\b/ },
];

/**
 * Descobre o tipo do lançamento. `amountCents` segue a convenção do app
 * (despesa negativa). Em cartões, um valor positivo que não é pagamento
 * é tratado como estorno/crédito.
 */
export function classifyLine(description: string, amountCents: number, isCard: boolean): TransactionKind {
  const n = normalizeText(description);
  for (const r of RULES) if (r.re.test(n)) return r.kind;
  if (extractInstallment(description)) return "installment";
  if (isCard && amountCents > 0) return "refund";
  return "normal";
}

// Palavras que não ajudam a identificar o estabelecimento
const NOISE = new Set(["compra", "compras", "pag", "pagamento", "parcela", "parc", "de", "da", "do", "em", "no", "na", "br", "bra", "sao", "paulo", "pix", "debito", "credito", "cartao", "aut", "transferencia", "enviada", "recebida", "pelo", "com"]);

/**
 * Chave do estabelecimento: "UBER *TRIP 1234 SAO PAULO" -> "uber trip".
 * Usada para reconhecer o mesmo lugar em meses diferentes.
 */
export function merchantKey(description: string): string {
  const base = extractInstallment(description)?.base ?? description;
  const words = normalizeText(base)
    .split(" ")
    .filter((w) => w.length > 1 && !/^\d+$/.test(w) && !NOISE.has(w));
  return words.slice(0, 3).join(" ");
}
