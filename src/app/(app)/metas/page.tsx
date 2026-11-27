import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { goalProgress } from "@/lib/dashboard";
import { getGoals } from "@/lib/data";
import { formatBRL } from "@/lib/format";
import { capitalize, monthLabel, todayISO } from "@/lib/month";
import { GoalForm } from "./GoalForm";

export const metadata = { title: "Metas" };

export default async function MetasPage() {
  const goals = await getGoals();
  const today = todayISO();
  return (
    <>
      <BackLink href="/mais" />
      <PageHeader title="Metas de economia" subtitle="Junte dinheiro para seus objetivos" />
      {goals.length > 0 && (
        <ul className="mb-6 flex flex-col gap-3">
          {goals.map((g) => {
            const p = goalProgress(g.target_cents, g.contributions, g.deadline, today);
            return (
              <li key={g.id}>
                <Link href={`/metas/${g.id}`} className="card block">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-semibold">{p.done ? "🎉 " : ""}{g.name}</span>
                    <span className="font-semibold tabular-nums">{p.pct}%</span>
                  </div>
                  <div className="my-2 h-4 overflow-hidden rounded-full bg-chart-grid" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${g.name}: ${p.pct}%`}>
                    <div className="h-full rounded-full" style={{ width: `${p.pct}%`, backgroundColor: g.color }} />
                  </div>
                  <p className="text-sm text-muted">
                    {formatBRL(p.savedCents)} de {formatBRL(g.target_cents)}
                    {p.done ? " · meta alcançada!" : ` · faltam ${formatBRL(p.remainingCents)}`}
                  </p>
                  {!p.done && g.deadline && p.perMonthCents !== null && (
                    <p className="mt-1 text-sm text-muted">
                      Guardando {formatBRL(p.perMonthCents)} por mês, você chega lá em {capitalize(monthLabel(g.deadline.slice(0, 7)))}.
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <section className="card">
        <h2 className="mb-3 font-semibold">{goals.length ? "Nova meta" : "Crie sua primeira meta"}</h2>
        <GoalForm />
      </section>
    </>
  );
}
