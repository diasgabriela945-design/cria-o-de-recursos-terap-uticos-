import { cookies } from "next/headers";
import Link from "next/link";
import { EyeToggle } from "@/components/EyeToggle";
import { BudgetBar, CategoryBars, MonthlyChart } from "@/components/charts";
import { MonthNav } from "@/components/MonthNav";
import { Money } from "@/components/ui";
import { currentStatementMonth, statementDates } from "@/lib/billing";
import { budgetStatus, goalProgress, monthlySeries, spendingByCategory } from "@/lib/dashboard";
import {
  getAccounts, getBillPayments, getBudgets, getCategories, getFixedBills, getGoals, getInvestments, getStatementTransactions, getTransactions,
  needsMigration0002,
} from "@/lib/data";
import { MigrationNotice } from "@/components/MigrationNotice";
import { billsOfMonth, investmentTotals, splitFixedVariable } from "@/lib/fixed";
import { formatBRL, formatDate } from "@/lib/format";
import { monthRange, parseMonth, shiftMonth, todayISO } from "@/lib/month";
import { totals } from "@/lib/summary";

type SP = Promise<Record<string, string | undefined>>;

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="card">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default async function PainelPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const month = parseMonth(sp.mes);
  const today = todayISO();
  const [from] = monthRange(shiftMonth(month, -5));
  const [mFrom, mTo] = monthRange(month);

  const hidden = (await cookies()).get("ocultar_valores")?.value === "1";
  const missing0002 = await needsMigration0002();
  const [accounts, categories, txs, budgets, goals, bills, payments, investments] = await Promise.all([
    getAccounts(), getCategories(), getTransactions({ from, to: mTo }), getBudgets(month), getGoals(),
    getFixedBills(), getBillPayments(month), getInvestments(),
  ]);
  const split = splitFixedVariable(txs.filter((t) => t.date >= mFrom && t.date <= mTo), categories);
  const monthBills = billsOfMonth(bills, payments, month, today);
  const invested = investmentTotals(investments.flatMap((i) => i.movements.map((m) => ({ investment_id: i.id, amount_cents: m.amount_cents })))).totalCents;
  const monthTxs = txs.filter((t) => t.date >= mFrom && t.date <= mTo);
  const sum = totals(monthTxs);
  const byCat = spendingByCategory(monthTxs);
  const catById = new Map(categories.map((c) => [c.id, c]));
  const spentByCat = new Map(byCat.map((c) => [c.categoryId, c.cents]));

  // Orçamento: só categorias com alerta (80% ou mais)
  const alerts = budgets
    .map((b) => ({ b, cat: catById.get(b.category_id), ...budgetStatus(spentByCat.get(b.category_id) ?? 0, b.limit_cents) }))
    .filter((x) => x.cat && x.level !== "ok")
    .sort((a, b) => b.pct - a.pct);

  // Contas: saldo; cartões: fatura atual
  const moneyAccounts = accounts.filter((a) => a.type !== "credit_card" && !a.archived);
  const cards = accounts.filter((a) => a.type === "credit_card" && !a.archived);
  const cardBills = await Promise.all(cards.map(async (c) => {
    const days = { closing_day: c.closing_day!, due_day: c.due_day! };
    const sm = currentStatementMonth(today, days);
    const items = await getStatementTransactions(c.id, sm);
    return { card: c, month: sm, due: statementDates(sm, days).due, cents: -items.filter((t) => t.kind !== "payment").reduce((s, t) => s + t.amount_cents, 0) };
  }));
  const totalBalance = moneyAccounts.reduce((s, a) => s + a.balance_cents, 0);

  // Gráfico por categoria: 7 maiores + "Outras"
  const top = byCat.slice(0, 7);
  const rest = byCat.slice(7).reduce((s, c) => s + c.cents, 0);
  const catItems = [
    ...top.map((c) => {
      const cat = c.categoryId ? catById.get(c.categoryId) : undefined;
      return { label: cat?.name ?? "Sem categoria", icon: cat?.icon ?? "❔", cents: c.cents, href: `/lancamentos?mes=${month}&categoria=${c.categoryId ?? "none"}` };
    }),
    ...(rest > 0 ? [{ label: "Outras", icon: "➕", cents: rest, href: `/lancamentos?mes=${month}&tipo=expense` }] : []),
  ];

  return (
    <>
      <div id="painel" className={hidden ? "values-hidden" : ""}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Olá! 👋</h1>
          <p className="mt-1 text-muted">Hoje é {formatDate(today)}</p>
        </div>
        <EyeToggle hidden={hidden} targetId="painel" />
      </header>
      <MonthNav month={month} basePath="/" params={{}} />
      {missing0002 && <MigrationNotice />}

      <div className="flex flex-col gap-4">
        {alerts.length > 0 && (
          <section className="card border-warning" aria-label="Alertas de orçamento">
            <h2 className="mb-3 font-semibold">Alertas de orçamento</h2>
            <ul className="flex flex-col gap-4">
              {alerts.map((a) => (
                <li key={a.b.id}>
                  <p className="mb-1 font-medium">{a.cat!.icon} {a.cat!.name}</p>
                  <BudgetBar spentCents={spentByCat.get(a.b.category_id) ?? 0} limitCents={a.b.limit_cents} pct={a.pct} level={a.level} />
                </li>
              ))}
            </ul>
            <Link href={`/orcamento?mes=${month}`} className="mt-3 inline-flex min-h-12 items-center font-medium text-primary">Ver orçamento ›</Link>
          </section>
        )}

        <section className="grid grid-cols-3 gap-2 text-center">
          <Link href={`/lancamentos?mes=${month}&tipo=income`} className="card px-2 py-3">
            <p className="text-xs text-muted">Entradas</p>
            <Money cents={sum.incomeCents} className="text-sm font-semibold sm:text-base" />
          </Link>
          <Link href={`/lancamentos?mes=${month}&tipo=expense`} className="card px-2 py-3">
            <p className="text-xs text-muted">Saídas</p>
            <Money cents={-sum.expenseCents} colored={false} className="text-sm font-semibold sm:text-base" />
          </Link>
          <div className="card px-2 py-3">
            <p className="text-xs text-muted">Saldo do mês</p>
            <Money cents={sum.balanceCents} className="text-sm font-semibold sm:text-base" />
          </div>
        </section>

        <Section title="Contas e cartões" action={<Link href="/mais/contas" className="text-sm font-medium text-primary">Gerenciar</Link>}>
          {accounts.length === 0 ? (
            <p className="text-sm text-muted">
              Nenhuma conta ainda. <Link href="/mais/contas/nova" className="font-semibold text-primary">Cadastre suas contas e cartões</Link>.
            </p>
          ) : (
            <>
              {moneyAccounts.length > 0 && (
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="text-muted">Saldo total</span>
                  <Money cents={totalBalance} className="text-2xl font-bold" />
                </div>
              )}
              <ul className="divide-y divide-border">
                {moneyAccounts.map((a) => (
                  <li key={a.id} className="flex min-h-12 items-center gap-3">
                    <span className="h-8 w-1.5 rounded-full" style={{ backgroundColor: a.color }} aria-hidden />
                    <span className="flex-1">{a.name}</span>
                    <Money cents={a.balance_cents} className="font-semibold" />
                  </li>
                ))}
                {cardBills.map((b) => (
                  <li key={b.card.id}>
                    <Link href={`/fatura?conta=${b.card.id}&mes=${b.month}`} className="flex min-h-12 items-center gap-3">
                      <span className="h-8 w-1.5 rounded-full" style={{ backgroundColor: b.card.color }} aria-hidden />
                      <span className="flex-1">
                        <span className="block">{b.card.name}</span>
                        <span className="block text-xs text-muted">Fatura atual · vence {formatDate(b.due)}</span>
                      </span>
                      <span className="sensitive font-semibold tabular-nums">{formatBRL(b.cents)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Section>

        <Section title="Gastos por categoria">
          {catItems.length === 0 ? (
            <p className="text-sm text-muted">Nenhum gasto neste mês ainda.</p>
          ) : (
            <CategoryBars items={catItems} hideValues={hidden} />
          )}
        </Section>

        <Section title="Últimos 6 meses">
          <MonthlyChart series={monthlySeries(txs, month, 6)} hideValues={hidden} />
        </Section>

        <section className="grid grid-cols-2 gap-2">
          <Link href={`/fixos?mes=${month}`} className="card px-4 py-3">
            <p className="text-xs text-muted">Gastos fixos</p>
            <Money cents={split.fixedCents} colored={false} className="font-semibold" />
            <p className="mt-2 text-xs text-muted">Gastos variáveis</p>
            <Money cents={split.variableCents} colored={false} className="font-semibold" />
          </Link>
          <Link href={`/fixos?mes=${month}`} className="card px-4 py-3">
            <p className="text-xs text-muted">Contas fixas</p>
            {monthBills.items.length === 0 ? (
              <p className="mt-1 text-sm text-primary">Cadastrar ›</p>
            ) : monthBills.pendingCount === 0 ? (
              <p className="mt-1 font-semibold text-success">✅ Todas pagas</p>
            ) : (
              <>
                <p className="font-semibold">{monthBills.pendingCount} a pagar</p>
                <p className="mt-2 text-xs text-muted">Falta</p>
                <Money cents={monthBills.remainingCents} colored={false} className="font-semibold" />
              </>
            )}
          </Link>
        </section>

        <Link href="/investimentos" className="card flex items-center justify-between gap-3">
          <span>
            <span className="block text-lg font-semibold">🌱 Investimentos</span>
            <span className="block text-sm text-muted">Total aplicado</span>
          </span>
          <Money cents={invested} colored={false} className="text-xl font-bold" />
        </Link>

        <Section title="Metas de economia" action={<Link href="/metas" className="text-sm font-medium text-primary">Ver todas</Link>}>
          {goals.length === 0 ? (
            <p className="text-sm text-muted">
              Nenhuma meta ainda. <Link href="/metas" className="font-semibold text-primary">Crie sua primeira meta</Link>.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {goals.slice(0, 3).map((g) => {
                const p = goalProgress(g.target_cents, g.contributions, g.deadline, today);
                return (
                  <li key={g.id}>
                    <Link href={`/metas/${g.id}`} className="block">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{p.done ? "🎉 " : ""}{g.name}</span>
                        <span className="sensitive tabular-nums text-muted">{formatBRL(p.savedCents)} de {formatBRL(g.target_cents)}</span>
                      </div>
                      <div className="mt-1 h-3 overflow-hidden rounded-full bg-chart-grid" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${g.name}: ${p.pct}%`}>
                        <div className="h-full rounded-full" style={{ width: `${p.pct}%`, backgroundColor: g.color }} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>
      </div>
    </>
  );
}
