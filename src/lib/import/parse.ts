/**
 * Leitura de extratos e faturas (CSV e OFX).
 * Tudo aqui é "puro" (sem banco de dados) para ser testado e rodar no navegador.
 */
import { normalizeText } from "../classify";

export interface ParsedLine {
  date: string; // "AAAA-MM-DD"
  description: string;
  amount_cents: number; // sinal ORIGINAL do arquivo (ajustado depois, ver adjustSigns)
}

export interface ParseResult {
  format: string; // descrição amigável, ex.: "CSV do Nubank (fatura)"
  lines: ParsedLine[];
  /** true quando o arquivo informa compras como valores positivos (padrão de fatura) */
  purchasesPositive?: boolean;
}

export class ImportError extends Error {}

// ---------------------------------------------------------------- utilidades

/** Lê um valor em dinheiro: "1234.56", "-1.234,56", "R$ 12,30", "(50,00)". */
export function parseAmount(raw: string): number | null {
  let s = raw.trim().replace(/R\$|\s/g, "");
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
  if (s.startsWith("-")) { neg = !neg; s = s.slice(1); }
  if (s.startsWith("+")) s = s.slice(1);
  if (!/^[\d.,]+$/.test(s)) return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > lastDot) s = s.replace(/\./g, "").replace(",", "."); // 1.234,56
  else s = s.replace(/,/g, ""); // 1,234.56 ou 1234.56
  const v = Math.round(parseFloat(s) * 100);
  if (Number.isNaN(v)) return null;
  return neg ? -v : v;
}

/** Lê datas "2026-11-05", "05/11/2026", "05/11/26", "20261105". */
export function parseAnyDate(raw: string): string | null {
  const s = raw.trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) {
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  m = s.match(/^(\d{4})(\d{2})(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return null;
}

/** Divide CSV respeitando aspas. Detecta separador "," ou ";". */
export function parseCSV(text: string): string[][] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  return rows;
}

// ---------------------------------------------------------------- CSV

const DATE_COLS = ["date", "data", "data lancamento", "data da compra", "data de lancamento"];
const DESC_COLS = ["title", "descricao", "description", "historico", "lancamento", "estabelecimento", "memo"];
const AMOUNT_COLS = ["amount", "valor", "valor r", "valor rs", "valor em r", "valor brl"];

function findCol(header: string[], names: string[]): number {
  const h = header.map(normalizeText);
  for (const n of names) {
    const i = h.indexOf(n);
    if (i >= 0) return i;
  }
  return h.findIndex((x) => names.some((n) => x.startsWith(n)));
}

export function parseCSVStatement(text: string): ParseResult {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new ImportError("O arquivo está vazio ou não tem lançamentos.");
  const header = rows[0];
  const iDate = findCol(header, DATE_COLS);
  const iDesc = findCol(header, DESC_COLS);
  const iAmount = findCol(header, AMOUNT_COLS);
  if (iDate < 0 || iDesc < 0 || iAmount < 0) {
    throw new ImportError(
      `Não reconheci as colunas deste CSV (${header.join(", ")}). Preciso de colunas de data, descrição e valor.`,
    );
  }
  const h = header.map(normalizeText).join(",");
  const isNubankCard = h === "date,title,amount";
  const isNubankAccount = h.startsWith("data,valor,identificador,descricao");

  const lines: ParsedLine[] = [];
  rows.slice(1).forEach((r, idx) => {
    const date = parseAnyDate(r[iDate] ?? "");
    const amount = parseAmount(r[iAmount] ?? "");
    const description = (r[iDesc] ?? "").trim();
    if (!date || amount === null || !description) {
      throw new ImportError(`Linha ${idx + 2} do arquivo não pôde ser lida: "${r.join(", ")}".`);
    }
    if (amount !== 0) lines.push({ date, description, amount_cents: amount });
  });

  return {
    format: isNubankCard ? "CSV do Nubank (fatura do cartão)" : isNubankAccount ? "CSV do Nubank (conta)" : "CSV",
    lines,
    purchasesPositive: isNubankCard ? true : undefined,
  };
}

// ---------------------------------------------------------------- OFX

function ofxTag(block: string, tag: string): string | null {
  const m = block.match(new RegExp(`<${tag}>([^<\\r\\n]*)`, "i"));
  return m ? m[1].trim() : null;
}

export function parseOFX(text: string): ParseResult {
  const isCard = /<CREDITCARDMSGSRSV1>|<CCSTMTRS>/i.test(text);
  const blocks = text.split(/<STMTTRN>/i).slice(1);
  if (blocks.length === 0) throw new ImportError("Não encontrei lançamentos neste arquivo OFX.");
  const lines = blocks.map((b, idx) => {
    const date = parseAnyDate(ofxTag(b, "DTPOSTED") ?? "");
    const amount = parseAmount(ofxTag(b, "TRNAMT") ?? "");
    const description = [ofxTag(b, "MEMO"), ofxTag(b, "NAME")].filter(Boolean).sort((a, c) => c!.length - a!.length)[0] ?? "";
    if (!date || amount === null) throw new ImportError(`Lançamento ${idx + 1} do OFX não pôde ser lido.`);
    return { date, description: description || "(sem descrição)", amount_cents: amount };
  }).filter((l) => l.amount_cents !== 0);
  return { format: isCard ? "OFX (cartão de crédito)" : "OFX (conta)", lines };
}

// ---------------------------------------------------------------- geral

/** Decodifica o arquivo: UTF-8, ou Windows-1252 (comum em bancos brasileiros). */
export function decodeFile(bytes: Uint8Array): string {
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 400));
  if (/CHARSET:\s*1252|ENCODING:\s*USASCII/i.test(head) && !/ENCODING:\s*UTF-8/i.test(head)) {
    return new TextDecoder("windows-1252").decode(bytes);
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^﻿/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

export function parseStatementFile(text: string, filename: string): ParseResult {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) {
    throw new ImportError("Arquivos PDF ainda não são aceitos. Use CSV ou OFX (o PDF chega numa próxima versão).");
  }
  if (lower.endsWith(".ofx") || /<OFX>/i.test(text)) return parseOFX(text);
  return parseCSVStatement(text);
}

/**
 * Ajusta os sinais para a convenção do app (despesa negativa).
 * Em CARTÕES, muitos bancos informam compras como positivas: se o arquivo diz
 * isso (ou se a maioria dos lançamentos é positiva), invertemos os sinais.
 */
export function adjustSigns(result: ParseResult, isCard: boolean): ParsedLine[] {
  if (!isCard) return result.lines;
  const positives = result.lines.filter((l) => l.amount_cents > 0).length;
  const flip = result.purchasesPositive ?? positives > result.lines.length / 2;
  return flip ? result.lines.map((l) => ({ ...l, amount_cents: -l.amount_cents })) : result.lines;
}

/** Chave para detectar o mesmo lançamento importado duas vezes. */
export function dedupKey(date: string, amountCents: number, description: string): string {
  return `${date}|${amountCents}|${normalizeText(description)}`;
}
