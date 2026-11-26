/**
 * Funções de formatação para o padrão brasileiro.
 *
 * IMPORTANTE: em todo o app, valores em dinheiro são guardados em CENTAVOS
 * (número inteiro). Ex.: R$ 12,34 => 1234. Isso evita erros de arredondamento
 * que acontecem com números "quebrados" (ponto flutuante).
 */

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** 1234 -> "R$ 12,34" ; -500 -> "-R$ 5,00" */
export function formatBRL(cents: number): string {
  // Intl usa espaço especial (NBSP) entre "R$" e o número; trocamos por espaço comum.
  return brl.format(cents / 100).replace(/ /g, " ");
}

/**
 * Converte o que a pessoa digitou ("1.234,56", "12,5", "R$ 10") em centavos.
 * Retorna null se não for um valor válido.
 */
export function parseBRL(input: string): number | null {
  const limpo = input.replace(/R\$|\s/g, "").replace(/\./g, "").replace(",", ".");
  if (limpo === "" || !/^-?\d+(\.\d{0,2})?$/.test(limpo)) return null;
  return Math.round(parseFloat(limpo) * 100);
}

/** Date ou "2026-11-26" -> "26/11/2026" */
export function formatDate(value: Date | string): string {
  if (typeof value === "string") {
    // Datas "AAAA-MM-DD" são tratadas como data pura, sem fuso horário.
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    value = new Date(value);
  }
  const d = String(value.getDate()).padStart(2, "0");
  const mo = String(value.getMonth() + 1).padStart(2, "0");
  return `${d}/${mo}/${value.getFullYear()}`;
}

/** "26/11/2026" -> "2026-11-26" (formato do banco de dados). null se inválida. */
export function parseDateBR(input: string): string | null {
  const m = input.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(ano, mes - 1, dia));
  if (dt.getUTCMonth() !== mes - 1 || dt.getUTCDate() !== dia) return null;
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}
