"use client";

import { useActionState, useState } from "react";
import { DateInput } from "@/components/DateInput";
import { FormError } from "@/components/ui";
import { addMovement, type FormState } from "./actions";

/** Aplicar (colocar dinheiro) ou resgatar (tirar) de um investimento. */
export function MovementForm({ investmentId, today }: { investmentId: string; today: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addMovement, {});
  const [type, setType] = useState<"in" | "out">("in");
  const seg = (active: boolean) => `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold ${active ? "bg-primary-soft text-primary" : "text-muted"}`;
  return (
    <form action={action} key={state.ok} className="flex flex-col gap-3">
      <input type="hidden" name="investment_id" value={investmentId} />
      <input type="hidden" name="type" value={type} />
      <div className="flex gap-1 rounded-2xl border border-border bg-surface p-1" role="radiogroup" aria-label="Tipo">
        <button type="button" role="radio" aria-checked={type === "in"} onClick={() => setType("in")} className={seg(type === "in")}>Aplicar</button>
        <button type="button" role="radio" aria-checked={type === "out"} onClick={() => setType("out")} className={seg(type === "out")}>Resgatar</button>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Valor (R$)</span>
        <input name="amount" inputMode="decimal" required placeholder="0,00" className="input text-xl font-semibold" />
      </label>
      <DateInput name="date" label="Data" defaultValue={today} today={today} />
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Observação (opcional)</span>
        <input name="note" maxLength={120} className="input" />
      </label>
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : type === "in" ? "Registrar aplicação" : "Registrar resgate"}</button>
    </form>
  );
}
