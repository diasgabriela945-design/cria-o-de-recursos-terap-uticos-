import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink, Money } from "@/components/ui";
import { goalProgress } from "@/lib/dashboard";
import { getGoals } from "@/lib/data";
import { formatBRL, formatDate } from "@/lib/format";
import { capitalize, monthLabel, todayISO } from "@/lib/month";
import { deleteContribution, deleteGoal } from "../actions";
import { ContributionForm } from "../ContributionForm";
import { GoalForm } from "../GoalForm";

export const metadata = { title: "Meta" };

export default async function MetaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const goal = (await getGoals()).find((g) => g.id === id);
  if (!goal) notFound();
  const today = todayISO();
  const p = goalProgress(goal.target_cents, goal.contributions, goal.deadline, today);

  return (
    <>
      <BackLink href="/metas" />
      <PageHeader title={`${p.done ? "🎉 " : ""}${goal.name}`} />

      <section className="card mb-4">
        <div className="flex items-baseline justify-between">
          <Money cents={p.savedCents} colored={false} className="text-3xl font-bold" />
          <span className="text-lg font-semibold">{p.pct}%</span>
        </div>
        <p className="text-sm text-muted">guardados de {formatBRL(goal.target_cents)}</p>
        <div className="my-3 h-5 overflow-hidden rounded-full bg-chart-grid" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.pct}% da meta`}>
          <div className="h-full rounded-full" style={{ width: `${p.pct}%`, backgroundColor: goal.color }} />
        </div>
        {p.done ? (
          <p className="font-semibold text-success">Parabéns, meta alcançada! 🎉</p>
        ) : (
          <p className="text-sm">
            Faltam <strong>{formatBRL(p.remainingCents)}</strong>
            {goal.deadline && p.perMonthCents !== null && (
              <> · prazo: {capitalize(monthLabel(goal.deadline.slice(0, 7)))} · guarde <strong>{formatBRL(p.perMonthCents)}</strong> por mês</>
            )}
          </p>
        )}
      </section>

      <section className="card mb-4">
        <h2 className="mb-3 font-semibold">Movimentar</h2>
        <ContributionForm goalId={goal.id} today={today} />
      </section>

      {goal.contributions.length > 0 && (
        <section className="mb-4">
          <h2 className="mb-2 px-2 text-sm font-semibold uppercase tracking-wide text-muted">Histórico</h2>
          <ul className="card divide-y divide-border p-0">
            {goal.contributions.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-2">
                <span className="flex-1 text-sm">{formatDate(c.date)} · {c.amount_cents > 0 ? "Guardado" : "Retirado"}</span>
                <Money cents={c.amount_cents} className="font-semibold" />
                <form>
                  <input type="hidden" name="id" value={c.id} />
                  <ConfirmButton formAction={deleteContribution} message="Apagar este registro?" className="min-h-12 px-2 text-muted" >
                    <span aria-label="Apagar">✕</span>
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="card mb-4">
        <summary className="min-h-10 cursor-pointer font-semibold">Editar meta</summary>
        <div className="mt-3"><GoalForm initial={goal} /></div>
      </details>
      <form>
        <input type="hidden" name="id" value={goal.id} />
        <ConfirmButton formAction={deleteGoal} message={`Excluir a meta "${goal.name}" e todo o histórico dela?`}>Excluir meta</ConfirmButton>
      </form>
    </>
  );
}
