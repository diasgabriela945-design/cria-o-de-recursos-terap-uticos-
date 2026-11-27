"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui";
import type { Category } from "@/lib/types";
import { saveCategory, type FormState } from "./actions";

export function CategoryForm({ initial }: { initial?: Category }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCategory, {});
  const [kind, setKind] = useState(initial?.kind ?? "expense");
  return (
    // "key" recria o formulário vazio depois de salvar uma categoria nova
    <form action={action} key={state.ok} className="flex flex-col gap-3">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div className="flex gap-2">
        <input name="icon" aria-label="Ícone (emoji)" defaultValue={initial?.icon ?? "🏷️"} maxLength={4}
          className="input w-16 text-center text-xl" />
        <input name="name" aria-label="Nome da categoria" required maxLength={40} placeholder="Nome da categoria"
          defaultValue={initial?.name} className="input flex-1" />
      </div>
      <div className="flex gap-2">
        <select name="kind" aria-label="Tipo" value={kind} onChange={(e) => setKind(e.target.value as "expense" | "income")} className="input flex-1">
          <option value="expense">Despesa</option>
          <option value="income">Receita</option>
        </select>
        <input name="color" type="color" aria-label="Cor" defaultValue={initial?.color ?? "#db2777"}
          className="h-12 w-20 rounded-xl border border-border bg-surface" />
      </div>
      {kind === "expense" && (
        <select name="expense_type" aria-label="Gasto fixo ou variável" defaultValue={initial?.expense_type ?? "variable"} className="input">
          <option value="variable">Gasto variável (muda todo mês)</option>
          <option value="fixed">Gasto fixo (se repete todo mês)</option>
        </select>
      )}
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Salvando..." : initial ? "Salvar" : "Adicionar categoria"}
      </button>
    </form>
  );
}
