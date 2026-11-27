"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import { saveStatementTotal, type TotalState } from "./actions";

/** Campo onde ela digita o valor total da fatura (do app do banco). */
export function TotalForm({ accountId, month, total }: { accountId: string; month: string; total: number | null }) {
  const [state, action, pending] = useActionState<TotalState, FormData>(saveStatementTotal, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="account_id" value={accountId} />
      <input type="hidden" name="month" value={month} />
      <label htmlFor="total" className="text-sm font-medium">Total da fatura (como aparece no app do banco)</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">R$</span>
          <input id="total" name="total" inputMode="decimal" placeholder="0,00" key={`${month}-${total}`}
            defaultValue={total !== null ? centsToDecimalBR(total) : ""} className="input pl-12 text-xl font-semibold tabular-nums" />
        </div>
        <button type="submit" disabled={pending} className="btn-primary px-5">{pending ? "..." : "Conferir"}</button>
      </div>
      <FormError message={state.error} />
    </form>
  );
}
