/** Tipos das tabelas do banco (ver supabase/migrations/0001_estrutura.sql). */

export type AccountType = "checking" | "credit_card" | "cash";
export type CategoryKind = "expense" | "income";
export type TransactionKind = "normal" | "installment" | "fee" | "interest" | "refund" | "payment";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  institution: string | null;
  initial_balance_cents: number;
  closing_day: number | null;
  due_day: number | null;
  color: string;
  archived: boolean;
}

export type ExpenseType = "fixed" | "variable";

export interface Category {
  id: string;
  name: string;
  kind: CategoryKind;
  color: string;
  icon: string;
  expense_type?: ExpenseType; // só despesas: fixa ou variável
}

export interface Transaction {
  id: string;
  account_id: string;
  category_id: string | null;
  date: string; // "AAAA-MM-DD"
  description: string;
  amount_cents: number; // receita > 0, despesa < 0
  kind: TransactionKind;
  installment_number: number | null;
  installment_total: number | null;
  statement_month: string | null;
  source: "manual" | "import";
  notes: string | null;
}

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  checking: "Conta corrente",
  credit_card: "Cartão de crédito",
  cash: "Dinheiro",
};
