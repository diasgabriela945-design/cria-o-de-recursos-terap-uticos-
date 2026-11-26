"use client";

import { useState } from "react";
import { formatDate, parseDateBR } from "@/lib/format";

/**
 * Campo de data sempre no formato dd/mm/aaaa (independe do idioma do aparelho).
 * Mostra o texto digitado e envia ao servidor a data no formato do banco
 * (AAAA-MM-DD) num campo escondido. Inclui atalhos "Hoje" e "Ontem".
 */
export function DateInput({ name, defaultValue, today, label }: { name: string; defaultValue: string; today: string; label: string }) {
  const [text, setText] = useState(formatDate(defaultValue));
  const iso = parseDateBR(text);
  const yesterday = (() => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  })();

  // Coloca as barras automaticamente enquanto digita: 26112026 -> 26/11/2026
  function mask(v: string) {
    const digits = v.replace(/\D/g, "").slice(0, 8);
    return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
  }

  const chip = (value: string, txt: string) => (
    <button type="button" onClick={() => setText(formatDate(value))}
      className={`min-h-12 rounded-2xl border px-4 text-sm font-semibold ${iso === value ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-muted"}`}>
      {txt}
    </button>
  );

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${name}-text`} className="text-sm font-medium">{label}</label>
      <div className="flex gap-2">
        <input id={`${name}-text`} inputMode="numeric" placeholder="dd/mm/aaaa" value={text} required
          onChange={(e) => setText(mask(e.target.value))} aria-invalid={text.length === 10 && !iso}
          className="input min-w-0 flex-1 tabular-nums" />
        {chip(today, "Hoje")}
        {chip(yesterday, "Ontem")}
      </div>
      {text.length === 10 && !iso && <span className="text-sm text-danger">Data inválida</span>}
      <input type="hidden" name={name} value={iso ?? ""} />
    </div>
  );
}
