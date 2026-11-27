"use client";

import { useState, useTransition } from "react";
import { centsToDecimalBR } from "@/lib/csv";
import type { PlannedRow } from "@/lib/data";
import { addPlannedItem, deletePlannedItem, updatePlannedItem } from "./actions";

/**
 * (c) Planilha do mês: descrição, valor previsto e valor gasto.
 * Cada linha salva sozinha quando você sai do campo.
 */
function Row({ item }: { item: PlannedRow }) {
  const [values, setValues] = useState({
    description: item.description,
    planned: item.planned_cents ? centsToDecimalBR(item.planned_cents) : "",
    actual: item.actual_cents !== null ? centsToDecimalBR(item.actual_cents) : "",
  });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string>();
  const [, start] = useTransition();

  function save() {
    setStatus("saving");
    start(async () => {
      const r = await updatePlannedItem(item.id, values);
      setError(r.error);
      setStatus(r.error ? "error" : "saved");
    });
  }
  const field = (k: keyof typeof values, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input value={values[k]} onChange={(e) => { setValues({ ...values, [k]: e.target.value }); setStatus("idle"); }}
      onBlur={save} className="input min-h-11 px-3 text-sm" {...props} />
  );

  return (
    <li className="py-2">
      <div className="grid grid-cols-[1fr_auto] gap-2">
        {field("description", { placeholder: "Descrição (ex.: Luz)", "aria-label": "Descrição", maxLength: 100 })}
        <form action={deletePlannedItem}>
          <input type="hidden" name="id" value={item.id} />
          <button type="submit" aria-label="Apagar linha" className="flex h-11 w-11 items-center justify-center rounded-xl text-muted">✕</button>
        </form>
      </div>
      <div className="mt-1 grid grid-cols-2 gap-2 px-1 text-xs text-muted" aria-hidden>
        <span>Previsto (R$)</span><span>Gasto (R$)</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {field("planned", { placeholder: "Previsto", inputMode: "decimal", "aria-label": "Valor previsto" })}
        {field("actual", { placeholder: "Gasto", inputMode: "decimal", "aria-label": "Valor gasto" })}
      </div>
      <p className="mt-1 h-4 text-xs text-muted" aria-live="polite">
        {status === "saving" ? "Salvando..." : status === "saved" ? "Salvo ✓" : status === "error" ? <span className="text-danger">{error}</span> : ""}
      </p>
    </li>
  );
}

export function PlanningSheet({ items, month, type }: { items: PlannedRow[]; month: string; type: "fixed" | "variable" }) {
  return (
    <>
      {items.length > 0 && <ul className="divide-y divide-border">{items.map((i) => <Row key={i.id} item={i} />)}</ul>}
      <form action={addPlannedItem} className="mt-2">
        <input type="hidden" name="month" value={month} />
        <input type="hidden" name="type" value={type} />
        <button type="submit" className="btn-secondary w-full text-sm">+ Adicionar linha</button>
      </form>
    </>
  );
}
