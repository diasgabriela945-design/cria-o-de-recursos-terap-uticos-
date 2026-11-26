import Link from "next/link";
import { MonthNav } from "@/components/MonthNav";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, Fab, Money } from "@/components/ui";
import { getAccounts, getCategories, getTransactions } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { monthRange, parseMonth } from "@/lib/month";
import { groupByDay, totals } from "@/lib/summary";
import { Filters } from "./Filters";

export const metadata = { title: "Lançamentos" };

type SP = Promise<Record<string, string | undefined>>;

export default async function LancamentosPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const month = parseMonth(sp.mes);
  const [from, to] = monthRange(month);
  const type = sp.tipo === "income" || sp.tipo === "expense" ? sp.tipo : undefined;

  const [accounts, categories, txs] = await Promise.all([
    getAccounts(),
    getCategories(),
    getTransactions({ from, to, accountId: sp.conta, categoryId: sp.categoria, type, search: sp.busca }),
  ]);
  const catById = new Map(categories.map((c) => [c.id, c]));
  const accById = new Map(accounts.map((a) => [a.id, a]));
  const sum = totals(txs);

  // Mantém os filtros atuais ao trocar de mês e no link de exportação.
  const keep: Record<string, string> = {};
  for (const k of ["conta", "categoria", "tipo", "busca"]) if (sp[k]) keep[k] = sp[k]!;
  const exportHref = `/api/exportar?${new URLSearchParams({ ...keep, mes: month })}`;

  return (
    <>
      <PageHeader title="Lançamentos" />
      <MonthNav month={month} basePath="/lancamentos" params={keep} />

      <section className="mb-4 grid grid-cols-3 gap-2 text-center">
        <div className="card px-2 py-3">
          <p className="text-xs text-muted">Entradas</p>
          <Money cents={sum.incomeCents} className="text-sm font-semibold sm:text-base" />
        </div>
        <div className="card px-2 py-3">
          <p className="text-xs text-muted">Saídas</p>
          <Money cents={-sum.expenseCents} colored={false} className="text-sm font-semibold sm:text-base" />
        </div>
        <div className="card px-2 py-3">
          <p className="text-xs text-muted">Saldo</p>
          <Money cents={sum.balanceCents} className="text-sm font-semibold sm:text-base" />
        </div>
      </section>

      <Filters accounts={accounts} categories={categories} />

      {txs.length === 0 ? (
        <EmptyState title="Nenhum lançamento neste mês">
          {accounts.length === 0 ? (
            <>Comece cadastrando suas contas e cartões em <Link href="/mais/contas" className="font-semibold text-primary">Mais → Contas e cartões</Link>.</>
          ) : (
            <>Toque no botão <strong>+</strong> para adicionar.</>
          )}
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          {groupByDay(txs).map((day) => (
            <section key={day.date}>
              <div className="mb-1 flex justify-between px-2 text-sm text-muted">
                <span>{formatDate(day.date)}</span>
                <Money cents={day.totalCents} colored={false} />
              </div>
              <ul className="card divide-y divide-border p-0">
                {day.items.map((t) => {
                  const cat = t.category_id ? catById.get(t.category_id) : undefined;
                  return (
                    <li key={t.id}>
                      <Link href={`/lancamentos/${t.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
                          style={{ backgroundColor: (cat?.color ?? "#a8a29e") + "26" }} aria-hidden>
                          {cat?.icon ?? "❔"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">
                            {t.description}
                            {t.installment_total && (
                              <span className="ml-2 rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary">
                                {t.installment_number}/{t.installment_total}
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {cat?.name ?? "Sem categoria"} · {accById.get(t.account_id)?.name}
                          </span>
                        </span>
                        <Money cents={t.amount_cents} className="font-semibold" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <a href={exportHref} className="btn-secondary">Exportar este mês (CSV)</a>
        </div>
      )}
      <Fab href="/lancamentos/novo" label="Novo lançamento" />
    </>
  );
}
