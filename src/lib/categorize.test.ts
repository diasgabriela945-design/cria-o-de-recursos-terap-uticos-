import { describe, expect, it } from "vitest";
import { suggestCategory } from "./categorize";

const cats = [
  { id: "transp", name: "Transporte", kind: "expense" as const },
  { id: "alim", name: "Alimentação", kind: "expense" as const },
  { id: "merc", name: "Mercado", kind: "expense" as const },
  { id: "taxas", name: "Tarifas e juros", kind: "expense" as const },
  { id: "lazer", name: "Lazer", kind: "expense" as const },
];

describe("suggestCategory", () => {
  it("usa palavras-chave comuns", () => {
    expect(suggestCategory("UBER *TRIP 1234", -2300, "normal", [], cats)).toBe("transp");
    expect(suggestCategory("iFood *Restaurante", -4500, "normal", [], cats)).toBe("alim");
    expect(suggestCategory("Supermercado Bom Preço", -15000, "normal", [], cats)).toBe("merc");
  });
  it("juros/IOF/tarifas vão para Tarifas e juros; pagamento fica sem categoria", () => {
    expect(suggestCategory("IOF compra internacional", -300, "interest", [], cats)).toBe("taxas");
    expect(suggestCategory("Pagamento recebido", 100000, "payment", [], cats)).toBeNull();
  });
  it("regra aprendida tem prioridade sobre a palavra-chave", () => {
    // Ela corrigiu "Uber Eats" para Alimentação: o app deve aprender
    const rules = [{ pattern: "uber eats", category_id: "alim" }];
    expect(suggestCategory("UBER EATS *PEDIDO 99", -3000, "normal", rules, cats)).toBe("alim");
    expect(suggestCategory("UBER *TRIP", -3000, "normal", rules, cats)).toBe("transp");
  });
  it("vale para parcelas da mesma loja", () => {
    const rules = [{ pattern: "loja x", category_id: "lazer" }];
    expect(suggestCategory("LOJA X PARC 04/10", -5000, "installment", rules, cats)).toBe("lazer");
  });
  it("estorno herda a categoria da loja", () => {
    expect(suggestCategory("Estorno de Uber *Trip", 2300, "refund", [], cats)).toBe("transp");
    expect(suggestCategory("Estorno de Loja X", 5000, "refund", [{ pattern: "loja x", category_id: "lazer" }], cats)).toBe("lazer");
  });
  it("sem pista, não sugere nada", () => {
    expect(suggestCategory("XPTO LTDA", -1000, "normal", [], cats)).toBeNull();
  });
});
