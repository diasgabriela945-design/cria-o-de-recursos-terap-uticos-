"use client";

import { useActionState } from "react";
import { DateInput } from "@/components/DateInput";
import { FormError } from "@/components/ui";
import { INVESTMENT_TYPES } from "@/lib/investments";
import { saveInvestment, type FormState } from "./actions";

export function InvestmentForm({ initial, today }: { initial?: { id: string; name: string; type: string; color: string }; today: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveInvestment, {});
  return (
    <form action={action} key={state.ok} className="flex flex-col gap-3">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Nome</span>
        <input name="name" required maxLength={60} placeholder="Ex.: Caixinha Nubank, Tesouro Selic" defaultValue={initial?.name} className="input" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Tipo</span>
        <select name="type" defaultValue={initial?.type ?? "caixinha"} className="input">
          {INVESTMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
        </select>
      </label>
      {!initial && (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Primeiro valor aplicado (opcional)</span>
            <input name="amount" inputMode="decimal" placeholder="0,00" className="input" />
          </label>
          <DateInput name="date" label="Data da aplicação" defaultValue={today} today={today} />
        </>
      )}
      <label className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Cor</span>
        <input name="color" type="color" defaultValue={initial?.color ?? "#db2777"} className="h-12 w-20 rounded-xl border border-border bg-surface" />
      </label>
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : initial ? "Salvar" : "Adicionar investimento"}</button>
    </form>
  );
}
