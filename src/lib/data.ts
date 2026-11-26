/**
 * Leitura de dados do banco (roda no servidor). As permissões de cada
 * usuária são garantidas pelo próprio banco (RLS).
 */
import { cache } from "react";
import { DEFAULT_CATEGORIES } from "./categories";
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
