"use client";

import { useActionState, useState } from "react";
import { DateInput } from "@/components/DateInput";
import { FormError } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import { capitalize, monthLabel, shiftMonth } from "@/lib/month";
import type { Account, Category, Transaction, TransactionKind } from "@/lib/types";
import { saveTransaction, type FormState } from "./actions";

interface Props {
  accounts: Account[];
  categories: Category[];
  today: string;
  initial?: Transaction;
  defaultAccountId?: string;
}

const KIND_OPTIONS: [TransactionKind, string][] = [
  ["normal", "Compra à vista"], ["installment", "Parcela"], ["fee", "Tarifa"],
  ["interest", "Juros / IOF"], ["refund", "Estorno / crédito"], ["payment", "Pagamento de fatura"],
];

/** Formulário de lançamento manual (novo ou edição). */
export function TransactionForm({ accounts, categories, today, initial, defaultAccountId }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveTransaction, {});
  const [type, setType] = useState<"expense" | "income">(initial && initial.amount_cents > 0 ? "income" : "expense");
  const [accountId, setAccountId] = useState(initial?.account_id ?? (accounts.some((a) => a.id === defaultAccountId) ? defaultAccountId! : accounts[0]?.id ?? ""));
  const isCard = accounts.find((a) => a.id === accountId)?.type === "credit_card";
  const cats = categories.filter((c) => c.kind === type);

  const seg = (active: boolean, tone: string) =>
    `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold transition ${active ? tone : "text-muted"}`;

  return (
    <form action={action} className="flex flex-col gap-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="type" value={type} />

      <div className="flex gap-1 rounded-2xl border border-border bg-surface p-1" role="radiogroup" aria-label="Tipo">
        <button type="button" role="radio" aria-checked={type === "expense"} onClick={() => setType("expense")}
          className={seg(type === "expense", "bg-danger-soft text-danger")}>Despesa</button>
        <button type="button" role="radio" aria-checked={type === "income"} onClick={() => setType("income")}
          className={seg(type === "income", "bg-success-soft text-success")}>Receita</button>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Valor (R$)</span>
        <input name="amount" inputMode="decimal" placeholder="0,00" required autoFocus={!initial}
          defaultValue={initial ? centsToDecimalBR(Math.abs(initial.amount_cents)) : ""}
          className="input text-2xl font-semibold tabular-nums" />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Descrição</span>
        <input name="description" required maxLength={200} placeholder="Ex.: Padaria" defaultValue={initial?.description} className="input" />
      </label>

      <DateInput name="date" label={isCard && !initial ? "Data da compra" : "Data"} defaultValue={initial?.date ?? today} today={today} />

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Conta ou cartão</span>
        <select name="account_id" required value={accountId} onChange={(e) => setAccountId(e.target.value)} className="input">
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>

      {isCard && !initial && type === "expense" && (
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Parcelas</span>
          <select name="installments" defaultValue="1" className="input">
            <option value="1">À vista</option>
            {Array.from({ length: 23 }, (_, i) => i + 2).map((n) => <option key={n} value={n}>{n}x (valor total dividido)</option>)}
          </select>
        </label>
      )}

      {isCard && initial && (
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Fatura de</span>
            <select name="statement_month" defaultValue={initial.statement_month?.slice(0, 7) ?? ""} className="input">
              <option value="">Automático</option>
              {Array.from({ length: 7 }, (_, i) => shiftMonth((initial.statement_month ?? initial.date).slice(0, 7), i - 3)).map((m) => (
                <option key={m} value={m}>{capitalize(monthLabel(m))}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Tipo</span>
            <select name="kind" defaultValue={initial.kind} className="input">
              {KIND_OPTIONS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Categoria</span>
        <select name="category_id" defaultValue={initial?.category_id ?? ""} key={type} className="input">
          <option value="">Sem categoria</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Observação (opcional)</span>
        <textarea name="notes" rows={2} defaultValue={initial?.notes ?? ""} className="input py-3" />
      </label>

      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : "Salvar"}</button>
    </form>
  );
}
