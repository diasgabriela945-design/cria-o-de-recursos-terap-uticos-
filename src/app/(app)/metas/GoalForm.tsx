"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import { capitalize, currentMonth, monthLabel, shiftMonth } from "@/lib/month";
import { saveGoal, type GoalState } from "./actions";

/** Próximos 5 anos (mês a mês), mais o prazo atual se já tiver passado. */
function deadlineOptions(current?: string): string[] {
  const start = currentMonth();
  const list = Array.from({ length: 60 }, (_, i) => shiftMonth(start, i + 1));
  return current && !list.includes(current) ? [current, ...list] : list;
}

export function GoalForm({ initial }: { initial?: { id: string; name: string; target_cents: number; deadline: string | null; color: string } }) {
  const [state, action, pending] = useActionState<GoalState, FormData>(saveGoal, {});
  return (
    <form action={action} key={state.ok} className="flex flex-col gap-3">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Nome da meta</span>
        <input name="name" required maxLength={60} placeholder="Ex.: Viagem, Reserva de emergência" defaultValue={initial?.name} className="input" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Quanto quer juntar (R$)</span>
          <input name="target" inputMode="decimal" required placeholder="5.000,00"
            defaultValue={initial ? centsToDecimalBR(initial.target_cents) : ""} className="input" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Prazo (opcional)</span>
          <select name="deadline" defaultValue={initial?.deadline?.slice(0, 7) ?? ""} className="input">
            <option value="">Sem prazo</option>
            {deadlineOptions(initial?.deadline?.slice(0, 7)).map((m) => <option key={m} value={m}>{capitalize(monthLabel(m))}</option>)}
          </select>
        </label>
      </div>
      <label className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Cor</span>
        <input name="color" type="color" defaultValue={initial?.color ?? "#db2777"} className="h-12 w-20 rounded-xl border border-border bg-surface" />
      </label>
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : initial ? "Salvar" : "Criar meta"}</button>
    </form>
  );
}
