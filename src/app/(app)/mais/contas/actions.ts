"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { statementMonthFor } from "@/lib/billing";
import { createClient } from "@/lib/supabase/server";
import { parseAccountForm } from "@/lib/validation";

export type FormState = { error?: string };

export async function saveAccount(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = parseAccountForm(fd);
  if (!parsed.ok) return { error: parsed.error };
  const a = parsed.data;
  const id = String(fd.get("id") ?? "");
  const supabase = await createClient();

  if (id) {
    const { data: old } = await supabase.from("accounts").select("type, closing_day, due_day").eq("id", id).maybeSingle();
    if (!old) return { error: "Conta não encontrada." };
    if (old.type !== a.type) return { error: "Não é possível mudar o tipo de uma conta já criada." };
    const { error } = await supabase.from("accounts").update(a).eq("id", id);
    if (error) return { error: "Não foi possível salvar." };
    // Se mudou o fechamento/vencimento, recalcula a fatura das compras à vista.
    if (a.type === "credit_card" && (old.closing_day !== a.closing_day || old.due_day !== a.due_day)) {
      const { data: txs } = await supabase.from("transactions").select("id, date").eq("account_id", id).neq("kind", "installment");
      const card = { closing_day: a.closing_day!, due_day: a.due_day! };
      for (const t of txs ?? []) {
        await supabase.from("transactions").update({ statement_month: `${statementMonthFor(t.date, card)}-01` }).eq("id", t.id);
      }
    }
  } else {
    const { error } = await supabase.from("accounts").insert(a);
    if (error) return { error: "Não foi possível salvar." };
  }
  revalidatePath("/", "layout");
  redirect("/mais/contas");
}

export async function deleteAccount(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("accounts").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
  redirect("/mais/contas");
}
