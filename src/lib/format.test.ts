import { describe, expect, it } from "vitest";
import { formatBRL, formatDate, parseBRL, parseDateBR } from "./format";

describe("formatBRL", () => {
  it("formata centavos em reais", () => {
    expect(formatBRL(1234)).toBe("R$ 12,34");
    expect(formatBRL(123456789)).toBe("R$ 1.234.567,89");
    expect(formatBRL(0)).toBe("R$ 0,00");
  });
  it("formata valores negativos", () => {
    expect(formatBRL(-500)).toBe("-R$ 5,00");
  });
});

describe("parseBRL", () => {
  it("entende formatos digitados", () => {
    expect(parseBRL("1.234,56")).toBe(123456);
    expect(parseBRL("R$ 10")).toBe(1000);
    expect(parseBRL("12,5")).toBe(1250);
    expect(parseBRL("0,10")).toBe(10);
  });
  it("rejeita valores inválidos", () => {
    expect(parseBRL("")).toBeNull();
    expect(parseBRL("abc")).toBeNull();
    expect(parseBRL("1,234")).toBeNull();
  });
});

describe("datas", () => {
  it("formata em dd/mm/aaaa", () => {
    expect(formatDate("2026-03-05")).toBe("05/03/2026");
    expect(formatDate(new Date(2026, 10, 26))).toBe("26/11/2026");
  });
  it("converte dd/mm/aaaa para o banco", () => {
    expect(parseDateBR("5/3/2026")).toBe("2026-03-05");
    expect(parseDateBR("31/02/2026")).toBeNull();
    expect(parseDateBR("2026-03-05")).toBeNull();
  });
});
