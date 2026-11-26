import { describe, expect, it } from "vitest";
import { centsToDecimalBR, csvEscape, toCSV } from "./csv";

describe("CSV", () => {
  it("protege textos com ; aspas e quebra de linha", () => {
    expect(csvEscape("simples")).toBe("simples");
    expect(csvEscape("a;b")).toBe('"a;b"');
    expect(csvEscape('diz "oi"')).toBe('"diz ""oi"""');
    expect(csvEscape(null)).toBe("");
  });
  it("monta o arquivo com BOM e separador ;", () => {
    expect(toCSV(["A", "B"], [["1", 2]])).toBe("﻿A;B\r\n1;2\r\n");
  });
  it("formata valores com vírgula decimal", () => {
    expect(centsToDecimalBR(123456)).toBe("1234,56");
    expect(centsToDecimalBR(-5)).toBe("-0,05");
    expect(centsToDecimalBR(0)).toBe("0,00");
  });
});
