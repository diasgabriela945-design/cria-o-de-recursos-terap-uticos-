"use client";

import { useActionState } from "react";
import { DateInput } from "@/components/DateInput";
import { FormError } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import { markBillPaid, type FormState } from "./actions";

/** "Marcar como pago": confirma valor e data e, se quiser, cria o lançamento. */
export function PayBillForm({ billId, month, amountCents, today, accountName }: {
  billId: string; month: string; amountCents: number; today: string; accountName: string | null;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(markBillPaid, {});
  return (
    <form action={action} className="mt-3 flex flex-col gap-3">
      <input type="hidden" name="bill_id" value={billId} />
      <input type="hidden" name="month" value={month} />
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Valor pago (R$)</span>
        <input name="amount" inputMode="decimal" required defaultValue={centsToDecimalBR(amountCents)} className="input" />
      </label>
      <DateInput name="paid_on" label="Pago em" defaultValue={today} today={today} />
      {accountName && (
        <label className="flex min-h-12 items-center gap-3">
          <input type="checkbox" name="launch" defaultChecked className="h-5 w-5 accent-[var(--primary)]" />
          <span className="text-sm">Também criar a despesa em <strong>{accountName}</strong> nos lançamentos</span>
        </label>
      )}
      <FormError message={state.error} />
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Salvando..." : "✓ Confirmar pagamento"}</button>
    </form>
  );
}
