"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import { ACCOUNT_TYPE_LABEL, type Account, type AccountType } from "@/lib/types";
import { saveAccount, type FormState } from "./actions";

export function AccountForm({ initial }: { initial?: Account }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveAccount, {});
  const [type, setType] = useState<AccountType>(initial?.type ?? "checking");

  return (
    <form action={action} className="flex flex-col gap-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-sm font-medium">Tipo</legend>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(ACCOUNT_TYPE_LABEL) as AccountType[]).map((t) => (
            <label key={t} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-2xl border px-2 text-center text-sm font-semibold ${
              type === t ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-muted"
            } ${initial && initial.type !== t ? "opacity-40" : ""}`}>
              <input type="radio" name="type" value={t} checked={type === t} disabled={!!initial && initial.type !== t}
                onChange={() => setType(t)} className="sr-only" />
              {ACCOUNT_TYPE_LABEL[t]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Nome</span>
        <input name="name" required maxLength={60} defaultValue={initial?.name}
          placeholder={type === "credit_card" ? "Ex.: Cartão Nubank" : "Ex.: Conta Bradesco"} className="input" />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Banco (opcional)</span>
        <input name="institution" list="bancos" defaultValue={initial?.institution ?? ""} className="input" />
        <datalist id="bancos"><option value="Nubank" /><option value="Bradesco" /></datalist>
      </label>

      {type === "credit_card" ? (
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Dia do fechamento</span>
            <input name="closing_day" type="number" inputMode="numeric" min={1} max={31} required defaultValue={initial?.closing_day ?? ""} className="input" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Dia do vencimento</span>
            <input name="due_day" type="number" inputMode="numeric" min={1} max={31} required defaultValue={initial?.due_day ?? ""} className="input" />
          </label>
          <p className="col-span-2 text-sm text-muted">
            Você encontra esses dias no app do banco, na tela da fatura. Compras feitas no dia do
            fechamento ou depois entram na fatura seguinte.
          </p>
        </div>
      ) : (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Saldo atual / inicial (R$)</span>
          <input name="initial_balance" inputMode="decimal" placeholder="0,00"
            defaultValue={initial ? centsToDecimalBR(initial.initial_balance_cents) : ""} className="input" />
          <span className="text-sm text-muted">O saldo mostrado no app = este valor + entradas − saídas lançadas.</span>
        </label>
      )}

      <label className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Cor</span>
        <input name="color" type="color" defaultValue={initial?.color ?? "#db2777"} className="h-12 w-20 rounded-xl border border-border bg-surface" />
      </label>

      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : "Salvar"}</button>
    </form>
  );
}
