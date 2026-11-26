import { describe, expect, it } from "vitest";
import { monthLabel, monthRange, parseMonth, shiftMonth, todayISO } from "./month";

describe("mês", () => {
  it("avança e volta meses atravessando o ano", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-05", 12)).toBe("2027-05");
    expect(shiftMonth("2026-05", -17)).toBe("2024-12");
  });
  it("calcula o primeiro e o último dia (inclusive fevereiro bissexto)", () => {
    expect(monthRange("2026-02")).toEqual(["2026-02-01", "2026-02-28"]);
    expect(monthRange("2028-02")).toEqual(["2028-02-01", "2028-02-29"]);
    expect(monthRange("2026-12")).toEqual(["2026-12-01", "2026-12-31"]);
  });
  it("valida o mês do endereço", () => {
    const now = new Date("2026-11-26T12:00:00Z");
    expect(parseMonth("2026-03", now)).toBe("2026-03");
    expect(parseMonth("2026-13", now)).toBe("2026-11");
    expect(parseMonth(undefined, now)).toBe("2026-11");
  });
  it("usa o fuso de São Paulo para 'hoje'", () => {
    // 01:00 UTC do dia 1º ainda é dia 31 à noite no Brasil
    expect(todayISO(new Date("2027-01-01T01:00:00Z"))).toBe("2026-12-31");
  });
  it("escreve o mês por extenso", () => {
    expect(monthLabel("2026-03")).toBe("março de 2026");
  });
});
