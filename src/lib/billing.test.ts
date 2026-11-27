import { describe, expect, it } from "vitest";
import { addMonthsToDate, buildInstallments, currentStatementMonth, splitInstallments, statementDates, statementMonthFor } from "./billing";

const nubank = { closing_day: 3, due_day: 10 }; // fecha dia 3, vence dia 10
const virada = { closing_day: 28, due_day: 5 }; // fecha 28, vence dia 5 do mês seguinte

describe("statementMonthFor (em qual fatura a compra cai)", () => {
  it("compra antes do fechamento entra na fatura do mês", () => {
    expect(statementMonthFor("2026-11-02", nubank)).toBe("2026-11");
  });
  it("compra no dia do fechamento vai para a próxima fatura", () => {
    expect(statementMonthFor("2026-11-03", nubank)).toBe("2026-12");
  });
  it("compra depois do fechamento vai para a próxima", () => {
    expect(statementMonthFor("2026-11-20", nubank)).toBe("2026-12");
  });
  it("vira o ano corretamente", () => {
    expect(statementMonthFor("2026-12-15", nubank)).toBe("2027-01");
  });
  it("cartão com vencimento no mês seguinte ao fechamento", () => {
    expect(statementMonthFor("2026-11-20", virada)).toBe("2026-12"); // fecha 28/11, vence 05/12
    expect(statementMonthFor("2026-11-28", virada)).toBe("2027-01"); // fecha 28/12, vence 05/01
  });
  it("fechamento dia 31 em fevereiro vira dia 28", () => {
    const c = { closing_day: 31, due_day: 10 };
    expect(statementMonthFor("2026-02-27", c)).toBe("2026-03");
    expect(statementMonthFor("2026-02-28", c)).toBe("2026-04");
  });
});

describe("statementDates", () => {
  it("datas de fechamento e vencimento", () => {
    expect(statementDates("2026-11", nubank)).toEqual({ closing: "2026-11-03", due: "2026-11-10" });
    expect(statementDates("2026-12", virada)).toEqual({ closing: "2026-11-28", due: "2026-12-05" });
    expect(statementDates("2026-03", { closing_day: 30, due_day: 31 })).toEqual({ closing: "2026-03-30", due: "2026-03-31" });
  });
});

describe("parcelas", () => {
  it("divide com os centavos que sobram na 1ª parcela", () => {
    expect(splitInstallments(10000, 3)).toEqual([3334, 3333, 3333]);
    expect(splitInstallments(-10000, 3)).toEqual([-3334, -3333, -3333]);
    expect(splitInstallments(500, 1)).toEqual([500]);
    expect(splitInstallments(-99999, 10).reduce((a, b) => a + b, 0)).toBe(-99999);
  });
  it("rejeita número de parcelas inválido", () => {
    expect(() => splitInstallments(100, 0)).toThrow();
  });
  it("soma meses a datas ajustando fim de mês", () => {
    expect(addMonthsToDate("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonthsToDate("2026-11-15", 3)).toBe("2027-02-15");
  });
  it("cada parcela cai numa fatura seguida", () => {
    const p = buildInstallments("2026-11-20", -30000, 3, nubank);
    expect(p.map((x) => x.statement_month)).toEqual(["2026-12-01", "2027-01-01", "2027-02-01"]);
    expect(p.map((x) => `${x.number}/${x.total}`)).toEqual(["1/3", "2/3", "3/3"]);
    expect(p.map((x) => x.date)).toEqual(["2026-11-20", "2026-12-20", "2027-01-20"]);
    expect(p.every((x) => x.amount_cents === -10000)).toBe(true);
  });
});

describe("currentStatementMonth (qual fatura mostrar hoje)", () => {
  it("antes do vencimento mostra a fatura fechada (hora de pagar)", () => {
    expect(currentStatementMonth("2026-12-05", nubank)).toBe("2026-12"); // fechou 03/12, vence 10/12
  });
  it("depois do vencimento mostra a fatura aberta", () => {
    expect(currentStatementMonth("2026-11-26", nubank)).toBe("2026-12");
    expect(currentStatementMonth("2026-12-11", nubank)).toBe("2027-01");
  });
});
