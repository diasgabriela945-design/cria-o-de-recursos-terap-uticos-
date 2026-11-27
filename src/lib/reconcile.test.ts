import { describe, expect, it } from "vitest";
import { projectStatements } from "./projection";
import { reconcile, type StmtTx } from "./reconcile";

let seq = 0;
const tx = (p: Partial<StmtTx> & { description: string; amount_cents: number }): StmtTx => ({
  id: `t${++seq}`, date: "2026-11-05", kind: "normal", installment_number: null, installment_total: null, source: "import", ...p,
});

describe("reconcile (conferência da fatura)", () => {
  const atual = [
    tx({ description: "Mercado", amount_cents: -25040 }),
    tx({ description: "Uber", amount_cents: -2345 }),
    tx({ description: "Loja X - Parcela 3/10", amount_cents: -10000, kind: "installment", installment_number: 3, installment_total: 10 }),
    tx({ description: "IOF", amount_cents: -120, kind: "interest" }),
    tx({ description: "Estorno Netflix", amount_cents: 3990, kind: "refund" }),
    tx({ description: "Pagamento recebido", amount_cents: 150000, kind: "payment" }),
  ];

  it("separa os grupos e soma (pagamento não entra)", () => {
    const r = reconcile(atual, [], null);
    expect(r.subtotalAvista).toBe(27385);
    expect(r.subtotalParcelas).toBe(10000);
    expect(r.subtotalEncargos).toBe(120 - 3990);
    expect(r.computedTotal).toBe(33515);
    expect(r.pagamentos).toHaveLength(1);
    expect(r.matches).toBeNull();
  });

  it("bate quando o total digitado é igual", () => {
    const r = reconcile(atual, [], 33515);
    expect(r.matches).toBe(true);
    expect(r.difference).toBe(0);
  });

  it("mostra a diferença quando não bate", () => {
    const r = reconcile(atual, [], 35000);
    expect(r.matches).toBe(false);
    expect(r.difference).toBe(1485);
  });

  it("detecta lançamento repetido e explica a diferença", () => {
    const dup = tx({ description: "Uber", amount_cents: -2345 });
    const r = reconcile([...atual, dup], [], 33515);
    expect(r.duplicates.map((d) => d.id)).toEqual([dup.id]);
    expect(r.difference).toBe(-2345);
    expect(r.hints[0]).toMatch(/duplicados/);
  });

  it("não acusa duplicado quando o próprio arquivo do banco lista duas compras iguais", () => {
    const a = tx({ description: "Café", amount_cents: -800, import_id: "imp1" });
    const b = tx({ description: "Café", amount_cents: -800, import_id: "imp1" });
    expect(reconcile([a, b], [], null).duplicates).toEqual([]);
    const c = tx({ description: "Café", amount_cents: -800, import_id: "imp2" });
    expect(reconcile([a, c], [], null).duplicates.map((d) => d.id)).toEqual([c.id]);
  });

  it("detecta lançado à mão e também importado", () => {
    const manual = tx({ description: "mercado do bairro", amount_cents: -25040, date: "2026-11-03", source: "manual" });
    const r = reconcile([...atual, manual], [], null);
    expect(r.duplicates).toEqual([{ id: manual.id, reason: expect.stringMatching(/lançado à mão/) }]);
  });

  it("aponta parcela que estava na fatura anterior e sumiu nesta", () => {
    const anterior = [
      tx({ description: "Loja X - Parcela 2/10", amount_cents: -10000, kind: "installment", installment_number: 2, installment_total: 10 }),
      tx({ description: "Celular - Parcela 5/6", amount_cents: -40000, kind: "installment", installment_number: 5, installment_total: 6 }),
      tx({ description: "Sapato - Parcela 3/3", amount_cents: -9000, kind: "installment", installment_number: 3, installment_total: 3 }),
    ];
    const r = reconcile(atual, anterior, 33515 + 40000);
    expect(r.missing).toEqual([{ description: "Celular", number: 6, total: 6, amountCents: 40000 }]);
    expect(r.hints[0]).toMatch(/parcelas que estão faltando/);
  });
});

describe("projectStatements (próximas faturas)", () => {
  it("projeta as parcelas restantes mês a mês", () => {
    const txs = [
      { description: "Loja X - Parcela 3/5", amount_cents: -10000, kind: "installment" as const, installment_number: 3, installment_total: 5, statement_month: "2026-11-01" },
      { description: "Loja X - Parcela 2/5", amount_cents: -10000, kind: "installment" as const, installment_number: 2, installment_total: 5, statement_month: "2026-10-01" },
      { description: "Celular 1/2", amount_cents: -60000, kind: "installment" as const, installment_number: 1, installment_total: 2, statement_month: "2026-11-01" },
      { description: "Mercado", amount_cents: -5000, kind: "normal" as const, installment_number: null, installment_total: null, statement_month: "2026-11-01" },
    ];
    const p = projectStatements(txs, "2026-11", 3);
    expect(p.map((m) => [m.month, m.totalCents])).toEqual([
      ["2026-12", 70000], // Loja X 4/5 + Celular 2/2
      ["2027-01", 10000], // Loja X 5/5
      ["2027-02", 0],
    ]);
  });
  it("não duplica parcelas que já foram lançadas em faturas futuras", () => {
    const txs = [
      { description: "TV", amount_cents: -20000, kind: "installment" as const, installment_number: 1, installment_total: 3, statement_month: "2026-11-01" },
      { description: "TV", amount_cents: -20000, kind: "installment" as const, installment_number: 2, installment_total: 3, statement_month: "2026-12-01" },
      { description: "TV", amount_cents: -20000, kind: "installment" as const, installment_number: 3, installment_total: 3, statement_month: "2027-01-01" },
    ];
    const p = projectStatements(txs, "2026-11", 3);
    expect(p.map((m) => [m.existingCents, m.projectedCents])).toEqual([[20000, 0], [20000, 0], [0, 0]]);
  });
});
