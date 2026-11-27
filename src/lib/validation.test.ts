import { describe, expect, it } from "vitest";
import { parseAccountForm, parseCategoryForm, parseTransactionForm } from "./validation";

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  Object.entries(o).forEach(([k, v]) => f.set(k, v));
  return f;
};

describe("parseTransactionForm", () => {
  const base = { type: "expense", amount: "25,90", description: "Padaria", date: "2026-11-26", account_id: "a1" };
  it("despesa fica com valor negativo", () => {
    const r = parseTransactionForm(fd(base));
    expect(r.ok && r.data.amount_cents).toBe(-2590);
    expect(r.ok && r.data.installments).toBe(1);
    expect(r.ok && r.data.statement_month).toBeNull();
  });
  it("aceita mês da fatura e tipo na edição", () => {
    const r = parseTransactionForm(fd({ ...base, statement_month: "2026-12", kind: "refund" }));
    expect(r.ok && [r.data.statement_month, r.data.kind]).toEqual(["2026-12", "refund"]);
  });
  it("receita fica positiva mesmo se digitar com sinal", () => {
    const r = parseTransactionForm(fd({ ...base, type: "income", amount: "-1.000,00" }));
    expect(r.ok && r.data.amount_cents).toBe(100000);
  });
  it("aponta erros de preenchimento", () => {
    expect(parseTransactionForm(fd({ ...base, amount: "0" })).ok).toBe(false);
    expect(parseTransactionForm(fd({ ...base, description: " " })).ok).toBe(false);
    expect(parseTransactionForm(fd({ ...base, date: "26/11/2026" })).ok).toBe(false);
    expect(parseTransactionForm(fd({ ...base, account_id: "" })).ok).toBe(false);
    expect(parseTransactionForm(fd({ ...base, installments: "0" })).ok).toBe(false);
    expect(parseTransactionForm(fd({ ...base, statement_month: "2026-13" })).ok).toBe(false);
    expect(parseTransactionForm(fd({ ...base, kind: "hack" })).ok).toBe(false);
  });
});

describe("parseAccountForm", () => {
  it("cartão exige fechamento e vencimento", () => {
    expect(parseAccountForm(fd({ name: "Cartão Nubank", type: "credit_card" })).ok).toBe(false);
    const r = parseAccountForm(fd({ name: "Cartão Nubank", type: "credit_card", closing_day: "3", due_day: "10" }));
    expect(r.ok && r.data).toMatchObject({ closing_day: 3, due_day: 10, initial_balance_cents: 0 });
  });
  it("conta corrente aceita saldo inicial (inclusive negativo)", () => {
    const r = parseAccountForm(fd({ name: "Conta Bradesco", type: "checking", initial_balance: "-150,00" }));
    expect(r.ok && r.data).toMatchObject({ initial_balance_cents: -15000, closing_day: null });
  });
  it("rejeita tipo desconhecido", () => {
    expect(parseAccountForm(fd({ name: "X", type: "poupanca" })).ok).toBe(false);
  });
});

describe("parseCategoryForm", () => {
  it("usa padrões quando ícone/cor faltam", () => {
    const r = parseCategoryForm(fd({ name: "Pets", kind: "expense", color: "rosa" }));
    expect(r.ok && r.data).toEqual({ name: "Pets", kind: "expense", icon: "🏷️", color: "#db2777", expense_type: "variable" });
    const f = parseCategoryForm(fd({ name: "Escola", kind: "expense", expense_type: "fixed" }));
    expect(f.ok && f.data.expense_type).toBe("fixed");
  });
});
