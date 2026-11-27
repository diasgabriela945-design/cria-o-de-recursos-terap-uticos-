import { describe, expect, it } from "vitest";
import { groupByDay, totals } from "./summary";

const tx = (date: string, amount_cents: number, kind = "normal" as const) => ({ date, amount_cents, kind });

describe("totals", () => {
  it("separa entradas e saídas", () => {
    expect(totals([tx("2026-11-01", 500000), tx("2026-11-02", -12050), tx("2026-11-03", -950)])).toEqual({
      incomeCents: 500000,
      expenseCents: 13000,
      balanceCents: 487000,
    });
  });
  it("não conta pagamento de fatura como gasto (evita contar duas vezes)", () => {
    const r = totals([tx("2026-11-10", -100000, "payment" as never), tx("2026-11-02", -3000)]);
    expect(r.expenseCents).toBe(3000);
  });
  it("estorno diminui as saídas (não é entrada)", () => {
    const r = totals([tx("2026-11-12", -3990), tx("2026-11-18", 3990, "refund" as never), tx("2026-11-05", 100000)]);
    expect(r).toEqual({ incomeCents: 100000, expenseCents: 0, balanceCents: 100000 });
  });
  it("lista vazia dá zero", () => {
    expect(totals([])).toEqual({ incomeCents: 0, expenseCents: 0, balanceCents: 0 });
  });
});

describe("groupByDay", () => {
  it("agrupa e ordena do dia mais recente para o mais antigo", () => {
    const g = groupByDay([tx("2026-11-01", -100), tx("2026-11-05", -200), tx("2026-11-01", 50)]);
    expect(g.map((d) => d.date)).toEqual(["2026-11-05", "2026-11-01"]);
    expect(g[1].totalCents).toBe(-50);
    expect(g[1].items).toHaveLength(2);
  });
});
