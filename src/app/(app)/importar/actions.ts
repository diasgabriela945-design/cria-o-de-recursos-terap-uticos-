"use server";

import { revalidatePath } from "next/cache";
import { dedupKey } from "@/lib/import/parse";
import { createClient } from "@/lib/supabase/server";
import type { TransactionKind } from "@/lib/types";

const KINDS: TransactionKind[] = ["normal", "installment", "fee", "interest", "refund", "payment"];

export interface ImportLine {
  date: string;
  description: string;
  amount_cents: number;
  kind: TransactionKind;
  installment_number: number | null;
  installment_total: number | null;
  category_id: string | null;
}

/** Chaves dos lançamentos que já existem (para marcar repetidos na prévia). */
export async function existingKeys(accountId: string, statementMonth: string | null, from: string, to: string): Promise<string[]> {
  const supabase = await createClient();
  let q = supabase.from("transactions").select("date, amount_cents, description").eq("account_id", accountId);
  q = statementMonth ? q.eq("statement_month", `${statementMonth}-01`) : q.gte("date", from).lte("date", to);
  const { data } = await q.limit(5000);
  return (data ?? []).map((t) => dedupKey(t.date, Number(t.amount_cents), t.description));
}

export type ImportResult = { error?: string; ok?: boolean; count?: number };

export async function importLines(payload: {
  accountId: string;
  statementMonth: string | null;
  filename: string;
  fileHash: string;
  lines: ImportLine[];
}): Promise<ImportResult> {
  const { accountId, statementMonth, filename, fileHash, lines } = payload;
  if (!lines.length) return { error: "Nenhum lançamento selecionado." };
  if (lines.length > 3000) return { error: "Arquivo grande demais (máx. 3000 lançamentos)." };
  if (statementMonth && !/^\d{4}-(0[1-9]|1[0-2])$/.test(statementMonth)) return { error: "Mês da fatura inválido." };

  // Validação de cada linha (não confiamos no que vem do navegador)
  for (const l of lines) {
    const okDate = /^\d{4}-\d{2}-\d{2}$/.test(l.date);
    const okAmount = Number.isInteger(l.amount_cents) && l.amount_cents !== 0 && Math.abs(l.amount_cents) < 1e10;
    if (!okDate || !okAmount || !l.description?.trim() || !KINDS.includes(l.kind)) {
      return { error: `Lançamento inválido: ${l.description || l.date}` };
    }
  }

  const supabase = await createClient();
  const { data: account } = await supabase.from("accounts").select("id, type").eq("id", accountId).maybeSingle();
  if (!account) return { error: "Conta não encontrada." };
  const isCard = account.type === "credit_card";
  if (isCard && !statementMonth) return { error: "Escolha o mês da fatura." };

  const { data: imp, error: impErr } = await supabase
    .from("imports").insert({ account_id: accountId, filename: filename.slice(0, 200), file_hash: fileHash })
    .select("id").single();
  if (impErr) {
    return { error: impErr.code === "23505" ? "Este arquivo já foi importado antes. Para importar de novo, desfaça a importação anterior." : "Não foi possível importar." };
  }

  const rows = lines.map((l) => ({
    account_id: accountId,
    import_id: imp.id,
    source: "import",
    date: l.date,
    description: l.description.trim().slice(0, 200),
    amount_cents: l.amount_cents,
    kind: l.kind,
    installment_number: l.installment_number,
    installment_total: l.installment_total,
    category_id: l.category_id,
    statement_month: isCard ? `${statementMonth}-01` : null,
  }));
  const { error } = await supabase.from("transactions").insert(rows);
  if (error) {
    await supabase.from("imports").delete().eq("id", imp.id);
    return { error: "Não foi possível salvar os lançamentos. Nada foi importado." };
  }
  revalidatePath("/", "layout");
  return { ok: true, count: rows.length };
}

/** Desfaz uma importação: apaga o arquivo e todos os lançamentos que vieram dele. */
export async function undoImport(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("imports").delete().eq("id", String(fd.get("id") ?? ""));
  revalidatePath("/", "layout");
}
