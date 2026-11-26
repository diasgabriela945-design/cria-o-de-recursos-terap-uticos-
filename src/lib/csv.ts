/**
 * Geração de CSV compatível com o Excel em português:
 * separador ";" , vírgula decimal e marcador UTF-8 (para acentos aparecerem certos).
 */

export function csvEscape(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(header: string[], rows: (string | number | null | undefined)[][]): string {
  const lines = [header, ...rows].map((r) => r.map(csvEscape).join(";"));
  return "﻿" + lines.join("\r\n") + "\r\n";
}

/** 123456 -> "1234,56" ; -500 -> "-5,00" (sem "R$", para planilhas somarem) */
export function centsToDecimalBR(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, "0")}`;
}
