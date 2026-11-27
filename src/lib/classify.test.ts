import { describe, expect, it } from "vitest";
import { classifyLine, extractInstallment, merchantKey, normalizeText } from "./classify";

describe("extractInstallment", () => {
  it("reconhece os formatos comuns de parcela", () => {
    expect(extractInstallment("Loja X - Parcela 3/10")).toEqual({ number: 3, total: 10, base: "Loja X" });
    expect(extractInstallment("MAGAZINE PARC 02/06")).toEqual({ number: 2, total: 6, base: "MAGAZINE" });
    expect(extractInstallment("Celular parc. 1 de 12")).toEqual({ number: 1, total: 12, base: "Celular" });
    expect(extractInstallment("Netshoes 4/5")).toEqual({ number: 4, total: 5, base: "Netshoes" });
  });
  it("não confunde datas ou números soltos com parcela", () => {
    expect(extractInstallment("Uber *Trip")).toBeNull();
    expect(extractInstallment("Loja 15/03")).toBeNull(); // 15 > 3 não é parcela
    expect(extractInstallment("Padaria 1/1")).toBeNull();
  });
});

describe("classifyLine", () => {
  it("identifica pagamento, estorno, juros, tarifa e parcela", () => {
    expect(classifyLine("Pagamento recebido", 150000, true)).toBe("payment");
    expect(classifyLine("Estorno de Loja Y", 5000, true)).toBe("refund");
    expect(classifyLine("IOF de compra internacional", -350, true)).toBe("interest");
    expect(classifyLine("Juros de atraso", -1200, true)).toBe("interest");
    expect(classifyLine("Anuidade 3/12", -1500, true)).toBe("fee");
    expect(classifyLine("Loja X - Parcela 3/10", -10000, true)).toBe("installment");
    expect(classifyLine("Mercado", -5000, true)).toBe("normal");
  });
  it("crédito no cartão sem palavra-chave é estorno; na conta é receita normal", () => {
    expect(classifyLine("Ajuste a crédito", 1000, true)).toBe("refund");
    expect(classifyLine("Salário", 500000, false)).toBe("normal");
  });
});

describe("merchantKey", () => {
  it("gera a mesma chave para o mesmo lugar", () => {
    expect(merchantKey("UBER *TRIP 1234 SAO PAULO BR")).toBe("uber trip");
    expect(merchantKey("Uber *Trip")).toBe("uber trip");
    expect(merchantKey("Loja X - Parcela 3/10")).toBe(merchantKey("LOJA X PARC 04/10"));
    expect(merchantKey("Transferência enviada pelo Pix - Maria Silva")).toBe("maria silva");
  });
  it("normaliza acentos", () => {
    expect(normalizeText("Farmácia São João!")).toBe("farmacia sao joao");
  });
});
