/**
 * Leitura de dados do banco (roda no servidor). As permissões de cada
 * usuária são garantidas pelo próprio banco (RLS).
 */
import { cache } from "react";
import { DEFAULT_CATEGORIES } from "./categories";
import { currentMonth, shiftMonth } from "./month";
import { createClient } from "./supabase/server";
import type { Account, Category, Transaction } from "./types";

export const getAccounts = cache(async (): Promise<(Account & { balance_cents: number })[]> => {
  const supabase = await createClient();
  const [{ data: accounts, error }, { data: balances }] = await Promise.all([
    supabase.from("accounts").select("*").order("type").order("name"),
    supabase.from("account_balances").select("*"),
  ]);
  if (error) throw new Error(error.message);
  const map = new Map((balances ?? []).map((b) => [b.account_id, Number(b.balance_cents)]));
  return (accounts ?? []).map((a) => ({ ...a, balance_cents: map.get(a.id) ?? 0 }));
});

/** Lista as categorias; no primeiro acesso cria as categorias padrão. */
export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("kind").order("name");
  if (error) throw new Error(error.message);
  if (data && data.length === 0) {
    // Usa as linhas devolvidas pelo próprio insert: uma nova leitura igual à
    // anterior seria reaproveitada pelo Next.js (memorização) e viria vazia.
    const { data: created } = await supabase.from("categories").insert(DEFAULT_CATEGORIES).select("*");
    return (created ?? []).sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name, "pt-BR"));
  }
  return data ?? [];
});

export interface TransactionFilters {
  from?: string; // "AAAA-MM-DD"
  to?: string;
  accountId?: string;
  categoryId?: string; // "none" = sem categoria
  type?: "income" | "expense";
  search?: string;
}

export async function getTransactions(f: TransactionFilters): Promise<Transaction[]> {
  const supabase = await createClient();
  let q = supabase.from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false });
  if (f.from) q = q.gte("date", f.from);
  if (f.to) q = q.lte("date", f.to);
  if (f.accountId) q = q.eq("account_id", f.accountId);
  if (f.categoryId === "none") q = q.is("category_id", null);
  else if (f.categoryId) q = q.eq("category_id", f.categoryId);
  if (f.type === "income") q = q.gt("amount_cents", 0);
  if (f.type === "expense") q = q.lt("amount_cents", 0);
  if (f.search) q = q.ilike("description", `%${f.search.replace(/[%_,()]/g, " ")}%`);
  const { data, error } = await q.limit(5000);
  if (error) throw new Error(error.message);
  return (data ?? []).map((t) => ({ ...t, amount_cents: Number(t.amount_cents) }));
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("transactions").select("*").eq("id", id).maybeSingle();
  return data ? { ...data, amount_cents: Number(data.amount_cents) } : null;
}

// ------------------------------------------------------------- etapa (c)

export async function getRules(): Promise<{ pattern: string; category_id: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("category_rules").select("pattern, category_id");
  return data ?? [];
}

/** Lançamentos de uma fatura (cartão + mês "AAAA-MM"). */
export async function getStatementTransactions(accountId: string, month: string): Promise<Transaction[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions").select("*")
    .eq("account_id", accountId).eq("statement_month", `${month}-01`)
    .order("date").order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []).map((t) => ({ ...t, amount_cents: Number(t.amount_cents) }));
}

/** Lançamentos do cartão a partir de um mês (para a projeção das próximas faturas). */
export async function getCardTransactionsFrom(accountId: string, fromMonth: string): Promise<Transaction[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions").select("*")
    .eq("account_id", accountId).gte("statement_month", `${fromMonth}-01`);
  if (error) throw new Error(error.message);
  return (data ?? []).map((t) => ({ ...t, amount_cents: Number(t.amount_cents) }));
}

export async function getStatementTotal(accountId: string, month: string): Promise<number | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("statements").select("informed_total_cents")
    .eq("account_id", accountId).eq("month", `${month}-01`).maybeSingle();
  return data ? Number(data.informed_total_cents) : null;
}

export async function getRecentImports() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("imports").select("id, filename, created_at, account_id, transactions(count)")
    .order("created_at", { ascending: false }).limit(10);
  return (data ?? []).map((i) => ({
    id: i.id as string,
    filename: i.filename as string,
    created_at: i.created_at as string,
    account_id: i.account_id as string,
    count: (i.transactions as unknown as { count: number }[])?.[0]?.count ?? 0,
  }));
}

// ------------------------------------------------------------- etapa (e)

export interface Budget { id: string; category_id: string; month: string; limit_cents: number }

/**
 * Orçamentos do mês ("AAAA-MM"). No mês atual, se ainda não houver nenhum,
 * copia automaticamente os limites do mês anterior (assim o orçamento "continua").
 */
export async function getBudgets(month: string): Promise<Budget[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("budgets").select("*").eq("month", `${month}-01`);
  const rows = (data ?? []).map((b) => ({ ...b, limit_cents: Number(b.limit_cents) }));
  if (rows.length > 0 || month !== currentMonth()) return rows;
  const { data: prev } = await supabase.from("budgets").select("category_id, limit_cents").eq("month", `${shiftMonth(month, -1)}-01`);
  if (!prev?.length) return [];
  const { data: copied } = await supabase
    .from("budgets").insert(prev.map((p) => ({ category_id: p.category_id, limit_cents: p.limit_cents, month: `${month}-01` }))).select("*");
  return (copied ?? []).map((b) => ({ ...b, limit_cents: Number(b.limit_cents) }));
}

export interface Goal {
  id: string; name: string; target_cents: number; deadline: string | null; color: string;
  contributions: { id: string; date: string; amount_cents: number }[];
}

export async function getGoals(): Promise<Goal[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("goals").select("id, name, target_cents, deadline, color, goal_contributions(id, date, amount_cents)")
    .order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []).map((g) => ({
    id: g.id, name: g.name, target_cents: Number(g.target_cents), deadline: g.deadline, color: g.color,
    contributions: ((g.goal_contributions ?? []) as { id: string; date: string; amount_cents: number }[])
      .map((c) => ({ ...c, amount_cents: Number(c.amount_cents) }))
      .sort((a, b) => (a.date < b.date ? 1 : -1)),
  }));
}

// ------------------------------------------------------- fixos e investimentos

export interface FixedBillRow {
  id: string; name: string; amount_cents: number; due_day: number;
  category_id: string | null; account_id: string | null; active: boolean;
}

export async function getFixedBills(): Promise<FixedBillRow[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("fixed_bills").select("*").order("due_day").order("name");
  return (data ?? []).map((b) => ({ ...b, amount_cents: Number(b.amount_cents) }));
}

export async function getBillPayments(month: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("fixed_bill_payments").select("*").eq("month", `${month}-01`);
  return (data ?? []).map((p) => ({ ...p, amount_cents: Number(p.amount_cents) })) as
    { id: string; bill_id: string; amount_cents: number; paid_on: string; transaction_id: string | null }[];
}

export interface PlannedRow {
  id: string; expense_type: "fixed" | "variable"; description: string;
  planned_cents: number; actual_cents: number | null; position: number;
}

export async function getPlannedItems(month: string): Promise<PlannedRow[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("planned_items").select("*").eq("month", `${month}-01`).order("position").order("created_at");
  return (data ?? []).map((i) => ({
    ...i, planned_cents: Number(i.planned_cents), actual_cents: i.actual_cents === null ? null : Number(i.actual_cents),
  }));
}

export interface Investment {
  id: string; name: string; type: string; color: string;
  movements: { id: string; date: string; amount_cents: number; note: string | null }[];
}

export async function getInvestments(): Promise<Investment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("investments").select("id, name, type, color, investment_movements(id, date, amount_cents, note)").order("created_at");
  if (error) return []; // tabela ainda não criada (ver needsMigration)
  return (data ?? []).map((i) => ({
    id: i.id, name: i.name, type: i.type, color: i.color,
    movements: ((i.investment_movements ?? []) as { id: string; date: string; amount_cents: number; note: string | null }[])
      .map((m) => ({ ...m, amount_cents: Number(m.amount_cents) }))
      .sort((a, b) => (a.date < b.date ? 1 : -1)),
  }));
}

/** true se o arquivo 0002_fixos_investimentos.sql ainda não foi rodado no Supabase. */
export const needsMigration0002 = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { error } = await supabase.from("investments").select("id").limit(1);
  return !!error && (error.code === "PGRST205" || error.code === "42P01" || /does not exist|schema cache/i.test(error.message));
});
