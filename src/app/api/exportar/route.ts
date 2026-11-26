/**
 * Exporta lançamentos em CSV (abre no Excel / Google Planilhas).
 * /api/exportar?mes=2026-11&conta=...  -> um mês, com filtros
 * /api/exportar?tudo=1                  -> todos os lançamentos (backup)
 */
import { centsToDecimalBR, toCSV } from "@/lib/csv";
import { getAccounts, getCategories, getTransactions } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { monthRange, parseMonth, todayISO } from "@/lib/month";
import { createClient } from "@/lib/supabase/server";
import type { TransactionKind } from "@/lib/types";

const KIND_LABEL: Record<TransactionKind, string> = {
  normal: "", installment: "Parcela", fee: "Tarifa", interest: "Juros", refund: "Estorno", payment: "Pagamento de fatura",
};

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Não autorizado", { status: 401 });

  const sp = new URL(request.url).searchParams;
  const all = sp.get("tudo") === "1";
  const month = parseMonth(sp.get("mes"));
  const [from, to] = all ? [undefined, undefined] : monthRange(month);
  const type = sp.get("tipo");

  const [accounts, categories, txs] = await Promise.all([
    getAccounts(),
    getCategories(),
    getTransactions({
      from, to,
      accountId: sp.get("conta") ?? undefined,
      categoryId: sp.get("categoria") ?? undefined,
      type: type === "income" || type === "expense" ? type : undefined,
      search: sp.get("busca") ?? undefined,
    }),
  ]);
  const acc = new Map(accounts.map((a) => [a.id, a.name]));
  const cat = new Map(categories.map((c) => [c.id, c.name]));

  const csv = toCSV(
    ["Data", "Descrição", "Valor (R$)", "Tipo", "Categoria", "Conta/Cartão", "Parcela", "Fatura (mês)", "Observação"],
    txs.map((t) => [
      formatDate(t.date),
      t.description,
      centsToDecimalBR(t.amount_cents),
      KIND_LABEL[t.kind] || (t.amount_cents > 0 ? "Receita" : "Despesa"),
      t.category_id ? cat.get(t.category_id) : "",
      acc.get(t.account_id),
      t.installment_total ? `${t.installment_number}/${t.installment_total}` : "",
      t.statement_month ? `${t.statement_month.slice(5, 7)}/${t.statement_month.slice(0, 4)}` : "",
      t.notes,
    ]),
  );
  const name = all ? `financas-backup-${todayISO()}.csv` : `lancamentos-${month}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
