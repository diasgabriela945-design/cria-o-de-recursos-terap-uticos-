import { BudgetBar } from "@/components/charts";
import { MonthNav } from "@/components/MonthNav";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { centsToDecimalBR } from "@/lib/csv";
import { budgetStatus, spendingByCategory } from "@/lib/dashboard";
import { getBudgets, getCategories, getTransactions } from "@/lib/data";
import { formatBRL } from "@/lib/format";
import { capitalize, monthLabel, monthRange, parseMonth, shiftMonth } from "@/lib/month";
import { copyPreviousBudgets, saveBudget } from "./actions";

export const metadata = { title: "Orçamento" };

export default async function OrcamentoPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const { mes } = await searchParams;
  const month = parseMonth(mes);
  const [from, to] = monthRange(month);
  const [categories, budgets, txs] = await Promise.all([getCategories(), getBudgets(month), getTransactions({ from, to })]);
  const spent = new Map(spendingByCategory(txs).map((c) => [c.categoryId, c.cents]));
  const limitByCat = new Map(budgets.map((b) => [b.category_id, b.limit_cents]));
  const expenseCats = categories.filter((c) => c.kind === "expense");
  const withBudget = expenseCats.filter((c) => limitByCat.has(c.id))
    .map((c) => ({ c, ...budgetStatus(spent.get(c.id) ?? 0, limitByCat.get(c.id)!) }))
    .sort((a, b) => b.pct - a.pct);
  const without = expenseCats.filter((c) => !limitByCat.has(c.id));
  const totalLimit = budgets.reduce((s, b) => s + b.limit_cents, 0);
  const totalSpent = withBudget.reduce((s, x) => s + (spent.get(x.c.id) ?? 0), 0);

  const LimitForm = ({ categoryId, value }: { categoryId: string; value?: number }) => (
    <form action={saveBudget} className="mt-2 flex gap-2">
      <input type="hidden" name="category_id" value={categoryId} />
      <input type="hidden" name="month" value={month} />
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted">R$</span>
        <input name="limit" inputMode="decimal" placeholder="Limite do mês" aria-label="Limite do mês"
          defaultValue={value ? centsToDecimalBR(value) : ""} className="input pl-11" />
      </div>
      <button type="submit" className="btn-secondary px-4">Salvar</button>
    </form>
  );

  return (
    <>
      <BackLink href="/mais" />
      <PageHeader title="Orçamento do mês" subtitle="Defina um limite por categoria. Avisamos ao passar de 80% e de 100%." />
      <MonthNav month={month} basePath="/orcamento" params={{}} />

      {budgets.length > 0 ? (
        <section className="card mb-4">
          <p className="text-sm text-muted">Total orçado</p>
          <BudgetBar spentCents={totalSpent} limitCents={totalLimit} {...budgetStatus(totalSpent, totalLimit)} />
        </section>
      ) : (
        <section className="card mb-4 text-sm text-muted">
          <p>Nenhum limite definido em {monthLabel(month)}. Escolha uma categoria abaixo e digite o limite.</p>
          <form action={copyPreviousBudgets} className="mt-3">
            <input type="hidden" name="month" value={month} />
            <button type="submit" className="btn-secondary w-full">Copiar limites de {monthLabel(shiftMonth(month, -1))}</button>
          </form>
        </section>
      )}

      {withBudget.length > 0 && (
        <ul className="mb-6 flex flex-col gap-3">
          {withBudget.map(({ c, pct, level }) => (
            <li key={c.id} className={`card ${level === "over" ? "border-danger" : level === "warning" ? "border-warning" : ""}`}>
              <p className="mb-2 font-semibold">{c.icon} {c.name}</p>
              <BudgetBar spentCents={spent.get(c.id) ?? 0} limitCents={limitByCat.get(c.id)!} pct={pct} level={level} />
              <details className="mt-1">
                <summary className="min-h-10 cursor-pointer py-2 text-sm text-primary">Alterar limite</summary>
                <LimitForm categoryId={c.id} value={limitByCat.get(c.id)} />
                <p className="mt-1 text-xs text-muted">Deixe vazio e salve para remover o limite.</p>
              </details>
            </li>
          ))}
        </ul>
      )}

      {without.length > 0 && (
        <section>
          <h2 className="mb-2 px-2 text-sm font-semibold uppercase tracking-wide text-muted">Sem limite</h2>
          <ul className="card divide-y divide-border p-0">
            {without.map((c) => (
              <li key={c.id} className="px-4 py-3">
                <details>
                  <summary className="flex min-h-10 cursor-pointer items-center justify-between gap-2">
                    <span>{c.icon} {c.name}</span>
                    <span className="text-sm text-muted">gasto: {formatBRL(spent.get(c.id) ?? 0)} · <span className="text-primary">definir</span></span>
                  </summary>
                  <LimitForm categoryId={c.id} />
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-4 px-2 text-xs text-muted">
        {capitalize(monthLabel(month))}: o limite vale para o mês. No mês atual, se você ainda não definiu nada, os limites do mês anterior são copiados automaticamente.
      </p>
    </>
  );
}
