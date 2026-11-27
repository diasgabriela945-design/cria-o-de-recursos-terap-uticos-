"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import type { FixedBillRow } from "@/lib/data";
import type { Account, Category } from "@/lib/types";
import { saveBill, type FormState } from "./actions";

/** Cadastro/edição de uma conta fixa (aluguel, internet...). */
export function BillForm({ initial, categories, accounts }: { initial?: FixedBillRow; categories: Category[]; accounts: Account[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveBill, {});
  return (
    <form action={action} key={state.ok} className="flex flex-col gap-3">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Nome</span>
        <input name="name" required maxLength={60} placeholder="Ex.: Aluguel, Internet, Academia" defaultValue={initial?.name} className="input" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Valor (R$)</span>
          <input name="amount" inputMode="decimal" required placeholder="0,00" defaultValue={initial ? centsToDecimalBR(initial.amount_cents) : ""} className="input" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Vence todo dia</span>
          <input name="due_day" type="number" inputMode="numeric" min={1} max={31} required defaultValue={initial?.due_day ?? ""} className="input" />
        </label>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Categoria</span>
        <select name="category_id" defaultValue={initial?.category_id ?? ""} className="input">
          <option value="">Sem categoria</option>
          {categories.filter((c) => c.kind === "expense").map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Paga com (opcional)</span>
        <select name="account_id" defaultValue={initial?.account_id ?? ""} className="input">
          <option value="">Não informar</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <span className="text-xs text-muted">Se informar, ao marcar como pago você pode criar o lançamento da despesa automaticamente.</span>
      </label>
      {initial && (
        <label className="flex min-h-12 items-center gap-3">
          <input type="checkbox" name="active" defaultChecked={initial.active} className="h-5 w-5 accent-[var(--primary)]" />
          <span>Ativa (aparece todo mês)</span>
        </label>
      )}
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : initial ? "Salvar" : "Adicionar conta fixa"}</button>
    </form>
  );
}
