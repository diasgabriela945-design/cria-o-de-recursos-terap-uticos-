/**
 * Sugestão automática de categoria.
 *
 * 1) Primeiro usa as REGRAS APRENDIDAS: toda vez que você corrige a categoria de
 *    um lançamento, o app guarda "estabelecimento -> categoria" (tabela category_rules).
 * 2) Se não houver regra, usa palavras-chave comuns (uber -> Transporte etc.).
 */
import { merchantKey, normalizeText } from "./classify";
import type { Category, TransactionKind } from "./types";

export interface Rule {
  pattern: string; // chave do estabelecimento (ver merchantKey)
  category_id: string;
}

/** Palavras-chave padrão -> nome da categoria padrão (ver categories.ts). */
export const BUILTIN_KEYWORDS: { words: string[]; category: string }[] = [
  { words: ["uber", "99 app", "99app", "99 pop", "cabify", "posto", "shell", "ipiranga", "petrobras", "combustivel", "estacionamento", "sem parar", "conectcar", "metro", "onibus"], category: "Transporte" },
  { words: ["ifood", "rappi", "restaurante", "lanchonete", "padaria", "burger", "pizza", "mcdonald", "bk ", "subway", "cafe", "bar "], category: "Alimentação" },
  { words: ["supermercado", "mercado", "atacadao", "assai", "carrefour", "pao de acucar", "extra ", "hortifruti", "sacolao"], category: "Mercado" },
  { words: ["farmacia", "drogaria", "drogasil", "raia", "pague menos", "hospital", "clinica", "laboratorio", "unimed", "hapvida", "odonto", "medic"], category: "Saúde" },
  { words: ["netflix", "spotify", "amazon prime", "prime video", "disney", "hbo", "max ", "globoplay", "youtube", "deezer", "apple com bill", "google storage", "icloud"], category: "Assinaturas" },
  { words: ["aluguel", "condominio", "iptu"], category: "Moradia" },
  { words: ["energia", "coelba", "enel", "cemig", "light ", "embasa", "sabesp", "agua", "internet", "vivo", "claro", "tim ", "oi "], category: "Contas" },
  { words: ["salao", "cabeleireiro", "manicure", "barbearia", "boticario", "natura", "sephora", "estetica"], category: "Beleza" },
  { words: ["cinema", "ingresso", "show", "teatro", "steam", "playstation", "xbox"], category: "Lazer" },
  { words: ["shopee", "mercadolivre", "mercado livre", "amazon", "magalu", "magazine", "americanas", "shein", "renner", "riachuelo", "c a ", "zara"], category: "Compras" },
  { words: ["faculdade", "escola", "curso", "udemy", "livraria", "unifacs"], category: "Educação" },
];

/**
 * Devolve o id da categoria sugerida (ou null).
 * Juros, IOF e tarifas vão para "Tarifas e juros"; pagamentos ficam sem categoria.
 */
export function suggestCategory(
  description: string,
  amountCents: number,
  kind: TransactionKind,
  rules: Rule[],
  categories: Pick<Category, "id" | "name" | "kind">[],
): string | null {
  if (kind === "payment") return null;
  const byName = (name: string) => categories.find((c) => c.name === name)?.id ?? null;
  if (kind === "interest" || kind === "fee") return byName("Tarifas e juros");
  // Estorno herda a categoria da loja (ex.: "Estorno de Netflix" -> Assinaturas),
  // assim o gasto da categoria fica certo depois do estorno.
  if (kind === "refund") {
    const loja = description.replace(/^\s*(estorno|cr[eé]dito|reembolso|cancelamento)( de compra)?( de| do| da)?\s*/i, "");
    return suggestCategory(loja, -Math.abs(amountCents), "normal", rules, categories);
  }

  // 1) Regras aprendidas: a mais específica (padrão mais longo) vence.
  const key = merchantKey(description);
  const text = ` ${normalizeText(description)} `;
  const matches = rules.filter((r) => r.pattern && (key === r.pattern || text.includes(` ${r.pattern} `)));
  if (matches.length) {
    matches.sort((a, b) => b.pattern.length - a.pattern.length);
    return matches[0].category_id;
  }

  // 2) Palavras-chave comuns (só para despesas).
  if (amountCents < 0) {
    for (const k of BUILTIN_KEYWORDS) {
      if (k.words.some((w) => text.includes(w.endsWith(" ") ? ` ${w}` : w))) {
        const id = byName(k.category);
        if (id) return id;
      }
    }
  }
  return null;
}
