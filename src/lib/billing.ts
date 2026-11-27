/**
 * Regras da fatura do cartão de crédito.
 *
 * Convenção usada (a mais comum no Brasil, inclusive no Nubank):
 *  - A fatura "fecha" no dia de fechamento. Compras feitas ANTES do dia de
 *    fechamento entram na fatura que fecha naquele mês; compras feitas NO dia
 *    do fechamento ou depois vão para a fatura seguinte ("melhor dia de compra").
 *  - A fatura é identificada pelo MÊS DO VENCIMENTO. Ex.: fecha 03/11 e vence
 *    10/11 => "fatura de novembro". Se o vencimento é num dia menor que o
 *    fechamento (fecha 28/11, vence 05/12), a fatura é de dezembro.
 *  - Em meses mais curtos, um dia 31 vira o último dia do mês (ex.: 28/02).
 */
import { shiftMonth } from "./month";

export interface CardDays {
  closing_day: number;
  due_day: number;
}

function lastDay(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Dia efetivo naquele mês (31 em fevereiro => 28/29). */
export function clampDay(month: string, day: number): number {
  return Math.min(day, lastDay(month));
}

/** Mês ("AAAA-MM") da fatura em que uma compra feita em `dateISO` vai cair. */
export function statementMonthFor(dateISO: string, card: CardDays): string {
  const month = dateISO.slice(0, 7);
  const day = Number(dateISO.slice(8, 10));
  const closingMonth = day < clampDay(month, card.closing_day) ? month : shiftMonth(month, 1);
  return card.due_day > card.closing_day ? closingMonth : shiftMonth(closingMonth, 1);
}

/** Datas de fechamento e vencimento da fatura de um mês ("AAAA-MM", mês do vencimento). */
export function statementDates(statementMonth: string, card: CardDays): { closing: string; due: string } {
  const closingMonth = card.due_day > card.closing_day ? statementMonth : shiftMonth(statementMonth, -1);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    closing: `${closingMonth}-${pad(clampDay(closingMonth, card.closing_day))}`,
    due: `${statementMonth}-${pad(clampDay(statementMonth, card.due_day))}`,
  };
}

/** Soma meses a uma data, ajustando o dia em meses curtos: 31/01 + 1 => 28/02. */
export function addMonthsToDate(dateISO: string, months: number): string {
  const month = shiftMonth(dateISO.slice(0, 7), months);
  const day = clampDay(month, Number(dateISO.slice(8, 10)));
  return `${month}-${String(day).padStart(2, "0")}`;
}

/**
 * Divide uma compra parcelada. O valor total é dividido igualmente; os centavos
 * que sobram vão na 1ª parcela (como os bancos fazem). Ex.: R$ 100,00 em 3x =>
 * 33,34 + 33,33 + 33,33.
 */
export function splitInstallments(totalCents: number, count: number): number[] {
  if (!Number.isInteger(count) || count < 1) throw new Error("Número de parcelas inválido");
  const sign = totalCents < 0 ? -1 : 1;
  const abs = Math.abs(totalCents);
  const base = Math.floor(abs / count);
  const rest = abs - base * count;
  return Array.from({ length: count }, (_, i) => sign * (i === 0 ? base + rest : base));
}

export interface InstallmentRow {
  number: number;
  total: number;
  amount_cents: number;
  date: string; // data em que a parcela é cobrada (mês a mês)
  statement_month: string; // "AAAA-MM-01"
}

/** Gera as parcelas de uma compra no cartão, cada uma na sua fatura. */
export function buildInstallments(
  purchaseDate: string,
  totalCents: number,
  count: number,
  card: CardDays,
): InstallmentRow[] {
  const first = statementMonthFor(purchaseDate, card);
  return splitInstallments(totalCents, count).map((amount, i) => ({
    number: i + 1,
    total: count,
    amount_cents: amount,
    date: addMonthsToDate(purchaseDate, i),
    statement_month: `${shiftMonth(first, i)}-01`,
  }));
}

/**
 * Fatura mais relevante "hoje": a que ainda vai vencer. Se a fatura que fechou
 * por último ainda não venceu, é ela (hora de pagar); senão, a fatura aberta.
 */
export function currentStatementMonth(todayISO: string, card: CardDays): string {
  const open = statementMonthFor(todayISO, card);
  const prev = shiftMonth(open, -1);
  return todayISO <= statementDates(prev, card).due ? prev : open;
}
