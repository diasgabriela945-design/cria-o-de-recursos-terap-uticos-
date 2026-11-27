import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { MigrationNotice } from "@/components/MigrationNotice";
import { BackLink, Money } from "@/components/ui";
import { getInvestments, needsMigration0002 } from "@/lib/data";
import { investmentTotals } from "@/lib/fixed";
import { formatBRL } from "@/lib/format";
import { investmentType } from "@/lib/investments";
import { todayISO } from "@/lib/month";
import { InvestmentForm } from "./InvestmentForm";

export const metadata = { title: "Investimentos" };

export default async function InvestimentosPage() {
  if (await needsMigration0002()) {
    return (<><BackLink href="/mais" /><PageHeader title="Investimentos" /><MigrationNotice /></>);
  }
  const list = await getInvestments();
  const totals = investmentTotals(list.flatMap((i) => i.movements.map((m) => ({ investment_id: i.id, amount_cents: m.amount_cents }))));
  return (
    <>
      <BackLink href="/mais" />
      <PageHeader title="Investimentos" subtitle="Quanto você já colocou em cada investimento" />
      <section className="card mb-4">
        <p className="text-sm text-muted">Total aplicado</p>
        <Money cents={totals.totalCents} colored={false} className="text-3xl font-bold" />
        <p className="mt-1 text-xs text-muted">Soma das aplicações menos os resgates (sem rendimentos).</p>
      </section>
      {list.length > 0 && (
        <ul className="card mb-6 divide-y divide-border p-0">
          {list.map((i) => {
            const t = investmentType(i.type);
            return (
              <li key={i.id}>
                <Link href={`/investimentos/${i.id}`} className="flex min-h-16 items-center gap-3 px-5 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full text-lg" style={{ backgroundColor: i.color + "26" }} aria-hidden>{t.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{i.name}</span>
                    <span className="block text-sm text-muted">{t.label} · {i.movements.length} movimentações</span>
                  </span>
                  <span className="font-semibold tabular-nums">{formatBRL(totals.byInvestment.get(i.id) ?? 0)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <section className="card">
        <h2 className="mb-3 font-semibold">{list.length ? "Novo investimento" : "Comece pelo seu primeiro investimento 🌱"}</h2>
        <InvestmentForm today={todayISO()} />
      </section>
    </>
  );
}
