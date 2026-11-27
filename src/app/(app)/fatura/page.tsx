import Link from "next/link";
import { MonthNav } from "@/components/MonthNav";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, Money } from "@/components/ui";
import { currentStatementMonth, statementDates } from "@/lib/billing";
import { getAccounts, getCardTransactionsFrom, getCategories, getStatementTotal, getStatementTransactions } from "@/lib/data";
import { formatBRL, formatDate } from "@/lib/format";
import { capitalize, monthLabel, parseMonth, shiftMonth, todayISO } from "@/lib/month";
import { projectStatements } from "@/lib/projection";
import { reconcile, type StmtTx } from "@/lib/reconcile";
import type { Category } from "@/lib/types";
import { TotalForm } from "./TotalForm";

export const metadata = { title: "Fatura do cartão" };

type SP = Promise<Record<string, string | undefined>>;

function TxList({ title, items, subtotal, dupReasons, catById }: {
  title: string; items: StmtTx[]; subtotal: number; dupReasons: Map<string, string>; catById: Map<string, Category>;
}) {
  if (!items.length) return null;
  return (
    <section className="mb-4">
      <div className="mb-1 flex justify-between px-2 text-sm font-semibold text-muted">
        <span>{title} ({items.length})</span>
        <span className="tabular-nums">{formatBRL(subtotal)}</span>
      </div>
      <ul className="card divide-y divide-border p-0">
        {items.map((t) => {
          const dup = dupReasons.get(t.id);
          const c = t.category_id ? catById.get(t.category_id) : undefined;
          return (
            <li key={t.id} className={dup ? "bg-warning-soft" : ""}>
              <Link href={`/lancamentos/${t.id}`} className="flex min-h-14 items-center gap-3 px-4 py-2">
                <span className="text-lg" aria-hidden>{c?.icon ?? "❔"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{t.description}</span>
                  <span className="block text-sm text-muted">
                    {formatDate(t.date)}{t.source === "manual" ? " · lançado à mão" : ""}
                  </span>
                  {dup && <span className="mt-1 block text-sm font-medium text-warning">⚠️ {dup}</span>}
                </span>
                <Money cents={t.amount_cents} className="font-semibold" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function FaturaPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [accounts, categories] = await Promise.all([getAccounts(), getCategories()]);
  const cards = accounts.filter((a) => a.type === "credit_card" && !a.archived);

  if (cards.length === 0) {
    return (
      <>
        <PageHeader title="Fatura do cartão" />
        <EmptyState title="Nenhum cartão cadastrado">
          Cadastre seus cartões com o dia de fechamento e de vencimento.
          <Link href="/mais/contas/nova" className="btn-primary mt-4">Cadastrar cartão</Link>
        </EmptyState>
      </>
    );
  }

  const card = cards.find((c) => c.id === sp.conta) ?? cards[0];
  const days = { closing_day: card.closing_day!, due_day: card.due_day! };
  const month = sp.mes ? parseMonth(sp.mes) : currentStatementMonth(todayISO(), days);
  const { closing, due } = statementDates(month, days);

  const [current, previous, total, future] = await Promise.all([
    getStatementTransactions(card.id, month),
    getStatementTransactions(card.id, shiftMonth(month, -1)),
    getStatementTotal(card.id, month),
    getCardTransactionsFrom(card.id, shiftMonth(month, -12)),
  ]);
  const r = reconcile(current, previous, total);
  const dupReasons = new Map(r.duplicates.map((d) => [d.id, d.reason]));
  const catById = new Map(categories.map((c) => [c.id, c]));
  const projection = projectStatements(future, month, 6);
  const maxProj = Math.max(1, ...projection.map((p) => p.totalCents));
  const closed = todayISO() >= closing;

  return (
    <>
      <PageHeader title="Fatura do cartão" />

      {cards.length > 1 && (
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {cards.map((c) => (
            <Link key={c.id} href={`/fatura?conta=${c.id}`}
              className={`flex min-h-12 shrink-0 items-center rounded-2xl border px-4 font-semibold ${
                c.id === card.id ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-muted"}`}>
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <MonthNav month={month} basePath="/fatura" params={{ conta: card.id }} />
      <p className="mb-4 text-center text-sm text-muted">
        {closed ? "Fechou" : "Fecha"} em {formatDate(closing)} · vence em {formatDate(due)}
      </p>

      <section className="card mb-4">
        <TotalForm accountId={card.id} month={month} total={total} />

        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <span className="text-muted">Soma dos lançamentos</span>
          <Money cents={r.computedTotal} colored={false} className="text-right font-semibold" />
          {r.informedTotal !== null && (
            <>
              <span className="text-muted">Total digitado</span>
              <Money cents={r.informedTotal} colored={false} className="text-right font-semibold" />
            </>
          )}
        </div>

        {r.matches === true && (
          <p role="status" className="mt-4 rounded-2xl bg-success-soft px-4 py-3 font-semibold text-success">✅ A fatura bate! Tudo conferido.</p>
        )}
        {r.matches === false && r.difference !== null && (
          <div role="status" className="mt-4 rounded-2xl bg-warning-soft px-4 py-3 text-warning">
            <p className="font-semibold">
              {r.difference > 0
                ? `Faltam ${formatBRL(r.difference)} em lançamentos`
                : `Há ${formatBRL(-r.difference)} a mais nos lançamentos`}
            </p>
            {r.hints.map((h) => <p key={h} className="mt-1 text-sm">{h}</p>)}
          </div>
        )}
        {r.informedTotal === null && current.length > 0 && (
          <p className="mt-3 text-sm text-muted">Digite o total da fatura para conferir se bate.</p>
        )}
      </section>

      <div className="mb-6 grid grid-cols-2 gap-2">
        <Link href={`/importar?conta=${card.id}&mes=${month}`} className="btn-primary text-sm">⬆️ Importar fatura</Link>
        <Link href={`/lancamentos/novo?conta=${card.id}`} className="btn-secondary text-sm">+ Lançar à mão</Link>
      </div>

      {r.missing.length > 0 && (
        <section className="card mb-4 border-warning">
          <p className="font-semibold text-warning">Parcelas que deveriam estar nesta fatura</p>
          <p className="mb-2 text-sm text-muted">Estavam na fatura anterior e a próxima parcela não apareceu:</p>
          <ul className="flex flex-col gap-1">
            {r.missing.map((m) => (
              <li key={`${m.description}${m.number}`} className="flex justify-between gap-2">
                <span>{m.description} — parcela {m.number}/{m.total}</span>
                <span className="font-semibold tabular-nums">{formatBRL(m.amountCents)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {current.length === 0 ? (
        <EmptyState title={`Nenhum lançamento na fatura de ${monthLabel(month)}`}>
          Importe o arquivo da fatura (CSV) ou lance as compras à mão.
        </EmptyState>
      ) : (
        <>
          <TxList title="Compras à vista" items={r.avista} subtotal={r.subtotalAvista} dupReasons={dupReasons} catById={catById} />
          <TxList title="Parcelas" items={r.parcelas} subtotal={r.subtotalParcelas} dupReasons={dupReasons} catById={catById} />
          <TxList title="Tarifas, juros e estornos" items={r.encargos} subtotal={r.subtotalEncargos} dupReasons={dupReasons} catById={catById} />
          {r.pagamentos.length > 0 && (
            <details className="mb-4 px-2 text-sm text-muted">
              <summary className="min-h-12 cursor-pointer py-3">Pagamentos da fatura anterior ({r.pagamentos.length}) — não entram na soma</summary>
              <ul>
                {r.pagamentos.map((p) => (
                  <li key={p.id} className="flex justify-between py-1">
                    <span>{formatDate(p.date)} · {p.description}</span><Money cents={p.amount_cents} />
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}

      <section className="mt-6">
        <h2 className="mb-1 px-2 text-lg font-semibold">Próximas faturas</h2>
        <p className="mb-3 px-2 text-sm text-muted">Parcelas que ainda vão vencer neste cartão (sem contar compras novas).</p>
        <ul className="card flex flex-col gap-3">
          {projection.map((p) => (
            <li key={p.month}>
              <Link href={`/fatura?conta=${card.id}&mes=${p.month}`} className="block">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{capitalize(monthLabel(p.month))}</span>
                  <span className="font-semibold tabular-nums">{formatBRL(p.totalCents)}</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-primary-soft">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(p.totalCents / maxProj) * 100}%` }} />
                </div>
                {p.items.length > 0 && (
                  <p className="mt-1 truncate text-xs text-muted">
                    {p.items.map((i) => `${i.description.replace(/\s*-?\s*parc(ela)?\.?\s*\d+\s*(\/|de)\s*\d+\s*$/i, "")} ${i.number}/${i.total}`).join(" · ")}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
