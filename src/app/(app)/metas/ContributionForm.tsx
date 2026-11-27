"use client";

import { useActionState, useState } from "react";
import { DateInput } from "@/components/DateInput";
import { FormError } from "@/components/ui";
import { addContribution, type GoalState } from "./actions";

/** Guardar dinheiro (aporte) ou tirar (retirada) de uma meta. */
export function ContributionForm({ goalId, today }: { goalId: string; today: string }) {
  const [state, action, pending] = useActionState<GoalState, FormData>(addContribution, {});
  const [type, setType] = useState<"in" | "out">("in");
  const seg = (active: boolean) => `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold ${active ? "bg-primary-soft text-primary" : "text-muted"}`;
  return (
    <form action={action} key={state.ok} className="flex flex-col gap-3">
      <input type="hidden" name="goal_id" value={goalId} />
      <input type="hidden" name="type" value={type} />
      <div className="flex gap-1 rounded-2xl border border-border bg-surface p-1" role="radiogroup" aria-label="Tipo">
        <button type="button" role="radio" aria-checked={type === "in"} onClick={() => setType("in")} className={seg(type === "in")}>Guardar</button>
        <button type="button" role="radio" aria-checked={type === "out"} onClick={() => setType("out")} className={seg(type === "out")}>Retirar</button>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Valor (R$)</span>
        <input name="amount" inputMode="decimal" required placeholder="0,00" className="input text-xl font-semibold" />
      </label>
      <DateInput name="date" label="Data" defaultValue={today} today={today} />
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : type === "in" ? "Guardar na meta" : "Retirar da meta"}</button>
    </form>
  );
}
