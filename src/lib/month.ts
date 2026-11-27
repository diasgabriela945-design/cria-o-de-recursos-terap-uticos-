/**
 * Utilidades de mês. Um "mês" é representado como texto "AAAA-MM" (ex.: "2026-11"),
 * que é o formato usado nos filtros e no endereço da página (?mes=2026-11).
 */

const NOMES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
  "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** Data de hoje no fuso de São Paulo, "AAAA-MM-DD" (o servidor pode estar em outro fuso). */
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}

export function currentMonth(now: Date = new Date()): string {
  return todayISO(now).slice(0, 7);
}

/** Aceita só "AAAA-MM" válido; senão devolve o mês atual. */
export function parseMonth(value: string | undefined | null, now?: Date): string {
  if (value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value;
  return currentMonth(now);
}

/** Soma (ou subtrai) meses: shiftMonth("2026-01", -1) === "2025-12". */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

/** Primeiro e último dia do mês: monthRange("2026-02") => ["2026-02-01", "2026-02-28"]. */
export function monthRange(month: string): [string, string] {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [`${month}-01`, `${month}-${String(last).padStart(2, "0")}`];
}

/** "2026-11" => "novembro de 2026" */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${NOMES[m - 1]} de ${y}`;
}

/** "novembro de 2026" -> "Novembro de 2026" */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
