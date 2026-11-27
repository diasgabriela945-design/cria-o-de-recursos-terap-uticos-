import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { MonthNav } from "@/components/MonthNav";
import { PageHeader } from "@/components/PageHeader";
import { MigrationNotice } from "@/components/MigrationNotice";
import { BackLink, Money } from "@/components/ui";
import { getAccounts, getBillPayments, getCategories, getFixedBills, getPlannedItems, getTransactions, needsMigration0002 } from "@/lib/data";
import { billsOfMonth, planningTotals, splitFixedVariable } from "@/lib/fixed";
import { formatBRL, formatDate } from "@/lib/format";
import { monthLabel, monthRange, parseMonth, shiftMonth, todayISO } from "@/lib/month";
import { copyPlannedFromPrevious, unmarkBillPaid } from "./actions";
import { BillForm } from "./BillForm";
import { PayBillForm } from "./PayBillForm";
import { PlanningSheet } from "./PlanningSheet";

export const metadata = { title: "Gastos fixos e variáveis" };

type SP = Promise<Record<string, string | undefined>>;

const STATUS = {
  paid: { label: "✅ Paga", cls: "bg-success-soft text-success" },
  pending: { label: "⏳ A vencer", cls: "bg-primary-soft text-primary" },
  overdue: { label: "⚠️ Atrasada", cls: "bg-warning-soft text-warning" },
} as const;

export default async function FixosPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  if (await needsMigration0002()) {
    return (<><BackLink href="/mais" /><PageHeader title="Gastos fixos e variáveis" /><MigrationNotice /></>);
  }
  const month = parseMonth(sp.mes);
  const tab = sp.aba === "planejamento" ? "planejamento" : "contas";
  const today = todayISO();
  const [from, to] = monthRange(month);
  const [categories, accounts, txs, bills, payments, planned] = await Promise.all([
    getCategories(), getAccounts(), getTransactions({ from, to }), getFixedBills(), getBillPayments(month), getPlannedItems(month),
  ]);
  const split = splitFixedVariable(txs, categories);
  const totalSpent = split.fixedCents + split.variableCents;
  const accName = new Map(accounts.map((a) => [a.id, a.name]));
  const catById = new Map(categories.map((c) => [c.id, c]));
  const monthBills = billsOfMonth(bills, payments, month, today);
  const paymentByBill = new Map(payments.map((p) => [p.bill_id, p]));
  const plan = planningTotals(planned);

  const tabCls = (active: boolean) =>
    `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold ${active ? "bg-primary-soft text-primary" : "text-muted"}`;

  return (
    <>
      <BackLink href="/mais" />
      <PageHeader title="Gastos fixos e variáveis" />
      <MonthNav month={month} basePath="/fixos" params={{ aba: tab }} />

      {/* (b) Resumo: fixos x variáveis pelos lançamentos do mês */}
      <section className="card mb-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-sm text-muted">Fixos</p>
            <Money cents={split.fixedCents} colored={false} className="text-xl font-bold" />
          </div>
          <div className="text-right">
            <p className="text-sm text-muted">Variáveis</p>
            <Money cents={split.variableCents} colored={false} className="text-xl font-bold" />
          </div>
        </div>
        {totalSpent > 0 && (
          <div className="mt-3 flex h-3 gap-[2px] overflow-hidden rounded-full" role="img"
            aria-label={`Fixos ${Math.round((split.fixedCents / totalSpent) * 100)}%, variáveis ${Math.round((split.variableCents / totalSpent) * 100)}%`}>
            <div className="bg-chart-income" style={{ width: `${(split.fixedCents / totalSpent) * 100}%` }} />
            <div className="bg-chart-expense" style={{ width: `${(split.variableCents / totalSpent) * 100}%` }} />
          </div>
        )}
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-chart-income" aria-hidden /> Fixos {totalSpent ? `${Math.round((split.fixedCents / totalSpent) * 100)}%` : ""}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-chart-expense" aria-hidden /> Variáveis {totalSpent ? `${Math.round((split.variableCents / totalSpent) * 100)}%` : ""}</span>
        </div>
        <p className="mt-2 text-xs text-muted">
          Calculado pelos lançamentos do mês. Mude o tipo de cada categoria em{" "}
          <Link href="/mais/categorias" className="text-primary">Mais → Categorias</Link>.
        </p>
      </section>

      <div className="mb-4 flex gap-1 rounded-2xl border border-border bg-surface p-1" role="tablist">
        <Link href={`/fixos?mes=${month}`} role="tab" aria-selected={tab === "contas"} className={tabCls(tab === "contas")}>Contas fixas</Link>
        <Link href={`/fixos?mes=${month}&aba=planejamento`} role="tab" aria-selected={tab === "planejamento"} className={tabCls(tab === "planejamento")}>Planejamento</Link>
      </div>

      {tab === "contas" ? (
        <>
          {monthBills.items.length > 0 && (
            <section className="card mb-4">
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div><p className="text-muted">Total</p><p className="font-semibold tabular-nums">{formatBRL(monthBills.totalCents)}</p></div>
                <div><p className="text-muted">Pago</p><p className="font-semibold tabular-nums text-success">{formatBRL(monthBills.paidCents)}</p></div>
                <div><p className="text-muted">Falta pagar</p><p className="font-semibold tabular-nums">{formatBRL(monthBills.remainingCents)}</p></div>
              </div>
            </section>
          )}
          <ul className="mb-4 flex flex-col gap-3">
            {monthBills.items.map(({ bill, due, status, payment }) => {
              const full = bills.find((b) => b.id === bill.id)!;
              const cat = full.category_id ? catById.get(full.category_id) : undefined;
              const pay = paymentByBill.get(bill.id);
              return (
                <li key={bill.id} className="card">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl" aria-hidden>{cat?.icon ?? "🧾"}</span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/fixos/conta/${bill.id}`} className="block font-semibold">{bill.name}</Link>
                      <p className="text-sm text-muted">Vence {formatDate(due)}{full.account_id ? ` · ${accName.get(full.account_id)}` : ""}</p>
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS[status].cls}`}>
                        {STATUS[status].label}{payment ? ` em ${formatDate(payment.paid_on)}` : ""}
                      </span>
                    </div>
                    <span className="font-semibold tabular-nums">{formatBRL(payment?.amount_cents ?? bill.amount_cents)}</span>
                  </div>
                  {pay ? (
                    <form className="mt-2">
                      <input type="hidden" name="id" value={pay.id} />
                      <ConfirmButton formAction={unmarkBillPaid} className="min-h-12 text-sm font-medium text-muted"
                        message={pay.transaction_id ? "Desmarcar? O lançamento criado junto também será apagado." : "Desmarcar como paga?"}>
                        Desmarcar pagamento
                      </ConfirmButton>
                    </form>
                  ) : (
                    <details className="mt-2">
                      <summary className="btn-secondary cursor-pointer list-none text-sm">Marcar como paga</summary>
                      <PayBillForm billId={bill.id} month={month} amountCents={bill.amount_cents} today={today}
                        accountName={full.account_id ? accName.get(full.account_id) ?? null : null} />
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
          {monthBills.items.length === 0 && (
            <p className="card mb-4 text-sm text-muted">Nenhuma conta fixa ainda. Cadastre abaixo as contas que se repetem todo mês (aluguel, internet, academia...).</p>
          )}
          <details className="card" open={bills.length === 0}>
            <summary className="min-h-10 cursor-pointer font-semibold">+ Nova conta fixa</summary>
            <div className="mt-3"><BillForm categories={categories} accounts={accounts.filter((a) => !a.archived)} /></div>
          </details>
        </>
      ) : (
        <>
          <section className="card mb-4">
            <table className="w-full text-sm tabular-nums">
              <thead><tr className="text-left text-muted"><th className="font-medium" /><th className="text-right font-medium">Previsto</th><th className="text-right font-medium">Gasto</th><th className="text-right font-medium">Sobra</th></tr></thead>
              <tbody>
                {([["Fixos", plan.fixed], ["Variáveis", plan.variable], ["Total", plan.total]] as const).map(([label, v]) => (
                  <tr key={label} className={`border-t border-border ${label === "Total" ? "font-semibold" : ""}`}>
                    <td className="py-2">{label}</td>
                    <td className="text-right">{formatBRL(v.plannedCents)}</td>
                    <td className="text-right">{formatBRL(v.actualCents)}</td>
                    <td className={`text-right ${v.differenceCents < 0 ? "text-danger" : ""}`}>{formatBRL(v.differenceCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted">Sobra negativa (em vermelho) = gastou mais do que o previsto.</p>
          </section>

          {(["fixed", "variable"] as const).map((type) => (
            <section key={type} className="card mb-4">
              <h2 className="mb-1 font-semibold">{type === "fixed" ? "Gastos fixos" : "Gastos variáveis"}</h2>
              <p className="mb-2 text-xs text-muted">
                {type === "fixed" ? "Ex.: aluguel, luz, internet, faculdade" : "Ex.: mercado, lazer, roupas, delivery"} — salva sozinho ao sair do campo.
              </p>
              <PlanningSheet items={planned.filter((p) => p.expense_type === type)} month={month} type={type} />
            </section>
          ))}

          {planned.length === 0 && (
            <form action={copyPlannedFromPrevious}>
              <input type="hidden" name="month" value={month} />
              <button type="submit" className="btn-secondary w-full">Copiar planilha de {monthLabel(shiftMonth(month, -1))}</button>
            </form>
          )}
        </>
      )}
    </>
  );
}
