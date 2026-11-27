import { describe, expect, it } from "vitest";
import { billsOfMonth, investmentTotals, planningTotals, splitFixedVariable } from "./fixed";

describe("splitFixedVariable (b)", () => {
  it("separa gastos fixos e variáveis pela categoria", () => {
    const cats = [{ id: "mor", expense_type: "fixed" as const }, { id: "merc", expense_type: "variable" as const }];
    const tx = (amount_cents: number, category_id: string | null, kind = "normal") => ({ date: "2026-11-05", amount_cents, category_id, kind: kind as "normal" });
    expect(splitFixedVariable([tx(-150000, "mor"), tx(-25000, "merc"), tx(-1000, null), tx(450000, "sal"), tx(-90000, null, "payment")], cats))
      .toEqual({ fixedCents: 150000, variableCents: 26000 });
  });
});

describe("billsOfMonth (a)", () => {
  const bills = [
    { id: "alug", name: "Aluguel", amount_cents: 150000, due_day: 10, active: true },
    { id: "net", name: "Internet", amount_cents: 10000, due_day: 31, active: true },
    { id: "acad", name: "Academia", amount_cents: 9000, due_day: 5, active: true },
    { id: "velha", name: "Antiga", amount_cents: 5000, due_day: 1, active: false },
  ];
  it("mostra pagas, a vencer e atrasadas, e quanto falta pagar", () => {
    const r = billsOfMonth(bills, [{ bill_id: "alug", amount_cents: 150000, paid_on: "2026-11-09" }], "2026-11", "2026-11-26");
    expect(r.items.map((i) => [i.bill.name, i.status, i.due])).toEqual([
      ["Academia", "overdue", "2026-11-05"],
      ["Aluguel", "paid", "2026-11-10"],
      ["Internet", "pending", "2026-11-30"], // dia 31 vira 30 em novembro
    ]);
    expect([r.totalCents, r.paidCents, r.remainingCents, r.pendingCount]).toEqual([169000, 150000, 19000, 2]);
  });
  it("usa o valor realmente pago quando foi diferente", () => {
    const r = billsOfMonth(bills, [{ bill_id: "net", amount_cents: 12000, paid_on: "2026-11-30" }], "2026-11", "2026-11-01");
    expect(r.paidCents).toBe(12000);
    expect(r.totalCents).toBe(150000 + 12000 + 9000);
  });
});

describe("planningTotals (c)", () => {
  it("soma previsto, gasto e diferença por tipo", () => {
    const r = planningTotals([
      { expense_type: "fixed", planned_cents: 150000, actual_cents: 150000 },
      { expense_type: "fixed", planned_cents: 10000, actual_cents: null },
      { expense_type: "variable", planned_cents: 60000, actual_cents: 72000 },
    ]);
    expect(r.fixed).toEqual({ plannedCents: 160000, actualCents: 150000, differenceCents: 10000 });
    expect(r.variable.differenceCents).toBe(-12000); // gastou mais que o previsto
    expect(r.total.plannedCents).toBe(220000);
  });
});

describe("investmentTotals", () => {
  it("aplicações menos resgates", () => {
    const r = investmentTotals([
      { investment_id: "cx", amount_cents: 50000 }, { investment_id: "cx", amount_cents: 20000 },
      { investment_id: "cx", amount_cents: -10000 }, { investment_id: "td", amount_cents: 100000 },
    ]);
    expect(r.byInvestment.get("cx")).toBe(60000);
    expect(r.totalCents).toBe(160000);
  });
});
