import { describe, expect, it } from "vitest";
import { adjustSigns, decodeFile, parseAmount, parseAnyDate, parseCSV, parseStatementFile } from "./parse";

describe("valores e datas", () => {
  it("lê valores em vários formatos", () => {
    expect(parseAmount("1234.56")).toBe(123456);
    expect(parseAmount("-1.234,56")).toBe(-123456);
    expect(parseAmount("R$ 12,30")).toBe(1230);
    expect(parseAmount("1,234.50")).toBe(123450);
    expect(parseAmount("(50,00)")).toBe(-5000);
    expect(parseAmount("abc")).toBeNull();
  });
  it("lê datas em vários formatos", () => {
    expect(parseAnyDate("2026-11-05")).toBe("2026-11-05");
    expect(parseAnyDate("5/11/2026")).toBe("2026-11-05");
    expect(parseAnyDate("05/11/26")).toBe("2026-11-05");
    expect(parseAnyDate("20261105120000[-3:BRT]")).toBe("2026-11-05");
  });
  it("CSV com aspas e ponto e vírgula", () => {
    expect(parseCSV('a;b\n"x;y";"diz ""oi"""\n')).toEqual([["a", "b"], ["x;y", 'diz "oi"']]);
  });
});

describe("CSV do Nubank", () => {
  const fatura = [
    "date,title,amount",
    "2026-10-28,Uber *Trip,23.45",
    "2026-10-30,Loja X - Parcela 3/10,100.00",
    "2026-11-01,IOF de compra internacional,1.20",
    "2026-11-01,Estorno de Netflix,-39.90",
    "2026-11-02,Pagamento recebido,-1500.00",
  ].join("\n");

  it("lê a fatura do cartão e inverte o sinal (compra vira despesa negativa)", () => {
    const r = parseStatementFile(fatura, "Nubank_2026-11-10.csv");
    expect(r.format).toBe("CSV do Nubank (fatura do cartão)");
    const lines = adjustSigns(r, true);
    expect(lines.map((l) => l.amount_cents)).toEqual([-2345, -10000, -120, 3990, 150000]);
    expect(lines[1]).toMatchObject({ date: "2026-10-30", description: "Loja X - Parcela 3/10" });
  });

  it("lê o extrato da conta (dd/mm/aaaa, valores já com sinal)", () => {
    const conta = "Data,Valor,Identificador,Descrição\n01/11/2026,-50.00,abc,Transferência enviada pelo Pix - Maria\n05/11/2026,5000.00,def,Salário";
    const r = parseStatementFile(conta, "NU_extrato.csv");
    expect(r.format).toBe("CSV do Nubank (conta)");
    expect(adjustSigns(r, false).map((l) => [l.date, l.amount_cents])).toEqual([["2026-11-01", -5000], ["2026-11-05", 500000]]);
  });

  it("explica quando não reconhece as colunas", () => {
    expect(() => parseStatementFile("foo,bar\n1,2", "x.csv")).toThrow(/Não reconheci as colunas/);
  });
  it("recusa PDF com mensagem clara", () => {
    expect(() => parseStatementFile("", "fatura.pdf")).toThrow(/PDF ainda não/);
  });
});

describe("OFX", () => {
  const ofx = `OFXHEADER:100
DATA:OFXSGML
CHARSET:1252

<OFX><CREDITCARDMSGSRSV1><CCSTMTTRNRS><CCSTMTRS><BANKTRANLIST>
<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261105120000[-3:BRT]<TRNAMT>-50.00<FITID>1<MEMO>FARMACIA SAO JOAO
</STMTTRN>
<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261106<TRNAMT>-120,00<FITID>2<MEMO>MAGAZINE PARC 02/06
</STMTTRN>
<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20261110<TRNAMT>800.00<FITID>3<MEMO>PAGTO FATURA
</STMTTRN>
</BANKTRANLIST></CCSTMTRS></CCSTMTTRNRS></CREDITCARDMSGSRSV1></OFX>`;

  it("lê lançamentos de cartão (sem tags de fechamento, vírgula decimal)", () => {
    const r = parseStatementFile(ofx, "bradesco.ofx");
    expect(r.format).toBe("OFX (cartão de crédito)");
    const lines = adjustSigns(r, true); // maioria negativa: mantém os sinais
    expect(lines).toEqual([
      { date: "2026-11-05", description: "FARMACIA SAO JOAO", amount_cents: -5000 },
      { date: "2026-11-06", description: "MAGAZINE PARC 02/06", amount_cents: -12000 },
      { date: "2026-11-10", description: "PAGTO FATURA", amount_cents: 80000 },
    ]);
  });

  it("decodifica acentos de arquivos Windows-1252", () => {
    const bytes = new Uint8Array([...new TextEncoder().encode("CHARSET:1252\n<MEMO>FARM"), 0xc1, ...new TextEncoder().encode("CIA")]);
    expect(decodeFile(bytes)).toContain("FARMÁCIA");
  });
  it("decodifica UTF-8 com BOM", () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("date,title,amount")]);
    expect(decodeFile(bytes)).toBe("date,title,amount");
  });
});
