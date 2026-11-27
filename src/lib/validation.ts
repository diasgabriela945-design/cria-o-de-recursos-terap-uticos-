/**
 * Validação dos formulários. Funções "puras" (sem banco de dados), para
 * poderem ser testadas automaticamente. Mensagens em português.
 */
import { parseBRL } from "./format";
import type { AccountType, CategoryKind, TransactionKind } from "./types";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const isISODate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export interface TransactionInput {
  type: CategoryKind; // despesa ou receita
  amount_cents: number; // já com sinal (despesa negativa)
  description: string;
  date: string;
  account_id: string;
  category_id: string | null;
  notes: string | null;
  installments: number; // 1 = à vista
  statement_month: string | null; // "AAAA-MM" escolhido na edição (cartões)
  kind: TransactionKind | null; // tipo escolhido na edição (cartões)
}

export function parseTransactionForm(fd: FormData): Result<TransactionInput> {
  const type = str(fd, "type") === "income" ? "income" : "expense";
  const value = parseBRL(str(fd, "amount"));
  if (value === null || value === 0) return { ok: false, error: "Digite um valor válido (ex.: 25,90)." };
  if (Math.abs(value) > 100_000_000_00) return { ok: false, error: "Valor muito alto." };
  const description = str(fd, "description");
  if (!description) return { ok: false, error: "Escreva uma descrição." };
  if (description.length > 200) return { ok: false, error: "Descrição muito longa (máx. 200 letras)." };
  const date = str(fd, "date");
  if (!isISODate(date)) return { ok: false, error: "Escolha uma data válida." };
  const account_id = str(fd, "account_id");
  if (!account_id) return { ok: false, error: "Escolha a conta ou o cartão." };
  const installments = Number(str(fd, "installments") || "1");
  if (!Number.isInteger(installments) || installments < 1 || installments > 48)
    return { ok: false, error: "Número de parcelas deve ser entre 1 e 48." };
  const sm = str(fd, "statement_month");
  if (sm && !/^\d{4}-(0[1-9]|1[0-2])$/.test(sm)) return { ok: false, error: "Mês da fatura inválido." };
  const kindRaw = str(fd, "kind");
  const kinds = ["normal", "installment", "fee", "interest", "refund", "payment"];
  if (kindRaw && !kinds.includes(kindRaw)) return { ok: false, error: "Tipo inválido." };
  const abs = Math.abs(value);
  return {
    ok: true,
    data: {
      type,
      amount_cents: type === "income" ? abs : -abs,
      description,
      date,
      account_id,
      category_id: str(fd, "category_id") || null,
      notes: str(fd, "notes") || null,
      installments,
      statement_month: sm || null,
      kind: (kindRaw || null) as TransactionKind | null,
    },
  };
}

export interface AccountInput {
  name: string;
  type: AccountType;
  institution: string | null;
  initial_balance_cents: number;
  closing_day: number | null;
  due_day: number | null;
  color: string;
}

export function parseAccountForm(fd: FormData): Result<AccountInput> {
  const name = str(fd, "name");
  if (!name) return { ok: false, error: "Dê um nome (ex.: Cartão Nubank)." };
  if (name.length > 60) return { ok: false, error: "Nome muito longo." };
  const typeRaw = str(fd, "type");
  if (!["checking", "credit_card", "cash"].includes(typeRaw)) return { ok: false, error: "Escolha o tipo." };
  const type = typeRaw as AccountType;
  const color = /^#[0-9a-fA-F]{6}$/.test(str(fd, "color")) ? str(fd, "color") : "#db2777";

  if (type === "credit_card") {
    const closing = Number(str(fd, "closing_day"));
    const due = Number(str(fd, "due_day"));
    const okDay = (n: number) => Number.isInteger(n) && n >= 1 && n <= 31;
    if (!okDay(closing)) return { ok: false, error: "Dia de fechamento deve ser entre 1 e 31." };
    if (!okDay(due)) return { ok: false, error: "Dia de vencimento deve ser entre 1 e 31." };
    if (closing === due) return { ok: false, error: "Fechamento e vencimento não podem ser no mesmo dia." };
    return {
      ok: true,
      data: { name, type, institution: str(fd, "institution") || null, initial_balance_cents: 0, closing_day: closing, due_day: due, color },
    };
  }

  const balRaw = str(fd, "initial_balance");
  const bal = balRaw === "" ? 0 : parseBRL(balRaw);
  if (bal === null) return { ok: false, error: "Saldo inicial inválido (ex.: 1.500,00)." };
  return {
    ok: true,
    data: { name, type, institution: str(fd, "institution") || null, initial_balance_cents: bal, closing_day: null, due_day: null, color },
  };
}

export interface CategoryInput {
  name: string;
  kind: CategoryKind;
  icon: string;
  color: string;
  expense_type: "fixed" | "variable";
}

export function parseCategoryForm(fd: FormData): Result<CategoryInput> {
  const name = str(fd, "name");
  if (!name) return { ok: false, error: "Dê um nome para a categoria." };
  if (name.length > 40) return { ok: false, error: "Nome muito longo (máx. 40 letras)." };
  const kind = str(fd, "kind") === "income" ? "income" : "expense";
  const icon = [...str(fd, "icon")].slice(0, 2).join("") || "🏷️";
  const color = /^#[0-9a-fA-F]{6}$/.test(str(fd, "color")) ? str(fd, "color") : "#db2777";
  const expense_type = kind === "expense" && str(fd, "expense_type") === "fixed" ? "fixed" : "variable";
  return { ok: true, data: { name, kind, icon, color, expense_type } };
}
