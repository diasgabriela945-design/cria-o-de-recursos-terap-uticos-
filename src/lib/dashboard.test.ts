import { describe, expect, it } from "vitest";
import { budgetStatus, goalProgress, monthlySeries, spendingByCategory } from "./dashboard";

const t = (date: string, amount_cents: number, category_id: string | null, kind = "normal") =>
  ({ date, amount_cents, category_id, kind: kind as "normal" });

describe("spendingByCategory", () => {
  it("soma gastos por categoria, desconta estornos e ignora receitas e pagamentos", () => {
    const r = spendingByCategory([
      t("2026-11-01", -5000, "merc"),
      t("2026-11-02", -3000, "merc"),
      t("2026-11-03", -4000, "assin"),
      t("2026-11-04", 4000, "assin", "refund"), // estorno zera Assinaturas
      t("2026-11-05", 500000, "sal"), // receita
      t("2026-11-06", -100000, null, "payment"), // pagamento de fatura
      t("2026-11-07", -1000, null),
    ]);
    expect(r).toEqual([{ categoryId: "merc", cents: 8000 }, { categoryId: null, cents: 1000 }]);
  });
});

describe("monthlySeries", () => {
  it("gera os 6 meses, inclusive os vazios", () => {
    const s = monthlySeries([t("2026-11-10", -2000, null), t("2026-11-05", 10000, null), t("2026-07-01", -500, null)], "2026-11", 6);
    expect(s.map((m) => m.month)).toEqual(["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]);
    expect(s[5]).toEqual({ month: "2026-11", incomeCents: 10000, expenseCents: 2000 });
    expect(s[1].expenseCents).toBe(500);
    expect(s[0]).toEqual({ month: "2026-06", incomeCents: 0, expenseCents: 0 });
  });
});

describe("budgetStatus (alertas de 80% e 100%)", () => {
  it("abaixo de 80% está ok", () => expect(budgetStatus(7999, 10000)).toEqual({ pct: 80, level: "warning", remainingCents: 2001 }));
  it("níveis", () => {
    expect(budgetStatus(5000, 10000).level).toBe("ok");
    expect(budgetStatus(7900, 10000).level).toBe("ok");
    expect(budgetStatus(8000, 10000).level).toBe("warning");
    expect(budgetStatus(10000, 10000).level).toBe("over");
    expect(budgetStatus(15000, 10000)).toEqual({ pct: 150, level: "over", remainingCents: -5000 });
  });
});

describe("goalProgress (metas)", () => {
  it("calcula quanto falta e quanto guardar por mês", () => {
    const g = goalProgress(1200000, [{ amount_cents: 200000 }, { amount_cents: 100000 }], "2027-11-30", "2026-11-27");
    expect(g).toMatchObject({ savedCents: 300000, remainingCents: 900000, pct: 25, done: false, monthsLeft: 12, perMonthCents: 75000 });
  });
  it("retiradas diminuem o valor guardado e a meta concluída fica em 100%", () => {
    expect(goalProgress(10000, [{ amount_cents: 15000 }, { amount_cents: -2000 }], null, "2026-11-27")).toMatchObject({ savedCents: 13000, pct: 100, done: true, perMonthCents: null });
  });
  it("prazo no mês atual ou vencido pede o restante de uma vez", () => {
    expect(goalProgress(10000, [], "2026-11-30", "2026-11-27").perMonthCents).toBe(10000);
  });
});
