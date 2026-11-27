import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink, Money } from "@/components/ui";
import { getInvestments } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { investmentType } from "@/lib/investments";
import { todayISO } from "@/lib/month";
import { deleteInvestment, deleteMovement } from "../actions";
import { InvestmentForm } from "../InvestmentForm";
import { MovementForm } from "../MovementForm";

export const metadata = { title: "Investimento" };

export default async function InvestimentoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = (await getInvestments()).find((i) => i.id === id);
  if (!inv) notFound();
  const total = inv.movements.reduce((s, m) => s + m.amount_cents, 0);
  const t = investmentType(inv.type);
  return (
    <>
      <BackLink href="/investimentos" />
      <PageHeader title={`${t.icon} ${inv.name}`} subtitle={t.label} />
      <section className="card mb-4">
        <p className="text-sm text-muted">Total aplicado</p>
        <Money cents={total} colored={false} className="text-3xl font-bold" />
      </section>
      <section className="card mb-4">
        <h2 className="mb-3 font-semibold">Nova movimentação</h2>
        <MovementForm investmentId={inv.id} today={todayISO()} />
      </section>
      {inv.movements.length > 0 && (
        <section className="mb-4">
          <h2 className="mb-2 px-2 text-sm font-semibold uppercase tracking-wide text-muted">Histórico</h2>
          <ul className="card divide-y divide-border p-0">
            {inv.movements.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-4 py-2">
                <span className="min-w-0 flex-1 text-sm">
                  {formatDate(m.date)} · {m.amount_cents > 0 ? "Aplicação" : "Resgate"}
                  {m.note && <span className="block truncate text-muted">{m.note}</span>}
                </span>
                <Money cents={m.amount_cents} className="font-semibold" />
                <form>
                  <input type="hidden" name="id" value={m.id} />
                  <ConfirmButton formAction={deleteMovement} message="Apagar esta movimentação?" className="min-h-12 px-2 text-muted">
                    <span aria-label="Apagar">✕</span>
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
      <details className="card mb-4">
        <summary className="min-h-10 cursor-pointer font-semibold">Editar investimento</summary>
        <div className="mt-3"><InvestmentForm initial={inv} today={todayISO()} /></div>
      </details>
      <form>
        <input type="hidden" name="id" value={inv.id} />
        <ConfirmButton formAction={deleteInvestment} message={`Excluir "${inv.name}" e todo o histórico?`}>Excluir investimento</ConfirmButton>
      </form>
    </>
  );
}
