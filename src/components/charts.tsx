/**
 * Gráficos simples feitos com HTML (sem bibliotecas), acessíveis e no tema claro/escuro.
 * Cada barra mostra o valor ao passar o mouse/tocar (title) e há uma tabela com os números.
 */
import { formatBRL } from "@/lib/format";
import { capitalize, monthLabel } from "@/lib/month";
import type { BudgetLevel } from "@/lib/dashboard";

/** Gastos por categoria: barras horizontais, uma cor só (o nome identifica a categoria). */
export function CategoryBars({ items, hideValues = false }: { items: { label: string; icon: string; cents: number; href?: string }[]; hideValues?: boolean }) {
  const max = Math.max(1, ...items.map((i) => i.cents));
  const total = items.reduce((s, i) => s + i.cents, 0);
  return (
    <ul className="flex flex-col gap-3" aria-label="Gastos por categoria">
      {items.map((i) => (
        <li key={i.label}>
          <a href={i.href} className="group block" title={hideValues ? i.label : `${i.label}: ${formatBRL(i.cents)} (${Math.round((i.cents / total) * 100)}%)`}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="truncate"><span aria-hidden>{i.icon}</span> {i.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">
                <span className="sensitive">{formatBRL(i.cents)}</span> <span className="font-normal text-muted">· {Math.round((i.cents / total) * 100)}%</span>
              </span>
            </div>
            <div className="mt-1 h-2.5 rounded-full bg-chart-grid">
              <div className="h-full rounded-full bg-chart-expense transition-opacity group-hover:opacity-80"
                style={{ width: `${Math.max(2, (i.cents / max) * 100)}%` }} />
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Evolução dos últimos meses: entradas (azul) e saídas (rosa) lado a lado, com legenda e tabela. */
export function MonthlyChart({ series, hideValues = false }: { series: { month: string; incomeCents: number; expenseCents: number }[]; hideValues?: boolean }) {
  const max = Math.max(1, ...series.flatMap((s) => [s.incomeCents, s.expenseCents]));
  const short = (m: string) => capitalize(monthLabel(m).slice(0, 3));
  return (
    <div>
      <div className="mb-3 flex gap-4 text-sm" aria-hidden>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-chart-income" /> Entradas</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-chart-expense" /> Saídas</span>
      </div>
      <div className="flex h-44 items-end gap-2 border-b border-chart-grid sm:gap-4" role="img"
        aria-label={`Entradas e saídas dos últimos ${series.length} meses`}>
        {series.map((s) => (
          <div key={s.month} className="flex h-full flex-1 items-end justify-center gap-[2px]">
            <div className="w-full max-w-6 rounded-t bg-chart-income hover:opacity-80"
              style={{ height: `${(s.incomeCents / max) * 100}%`, minHeight: s.incomeCents ? 2 : 0 }}
              title={hideValues ? undefined : `${capitalize(monthLabel(s.month))} — entradas: ${formatBRL(s.incomeCents)}`} />
            <div className="w-full max-w-6 rounded-t bg-chart-expense hover:opacity-80"
              style={{ height: `${(s.expenseCents / max) * 100}%`, minHeight: s.expenseCents ? 2 : 0 }}
              title={hideValues ? undefined : `${capitalize(monthLabel(s.month))} — saídas: ${formatBRL(s.expenseCents)}`} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2 text-center text-xs text-muted sm:gap-4">
        {series.map((s) => <span key={s.month} className="flex-1">{short(s.month)}</span>)}
      </div>
      <details className="mt-3 text-sm">
        <summary className="min-h-10 cursor-pointer py-2 text-primary">Ver em tabela</summary>
        <table className="w-full tabular-nums">
          <thead><tr className="text-left text-muted"><th className="py-1 font-medium">Mês</th><th className="text-right font-medium">Entradas</th><th className="text-right font-medium">Saídas</th></tr></thead>
          <tbody>
            {series.map((s) => (
              <tr key={s.month} className="border-t border-border">
                <td className="py-1">{capitalize(monthLabel(s.month))}</td>
                <td className="text-right"><span className="sensitive">{formatBRL(s.incomeCents)}</span></td>
                <td className="text-right"><span className="sensitive">{formatBRL(s.expenseCents)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

const LEVEL = {
  ok: { bar: "bg-primary", label: "" },
  warning: { bar: "bg-warning", label: "⚠️ Passou de 80%" },
  over: { bar: "bg-danger", label: "🚨 Estourou o limite" },
} as const;

/** Barra de orçamento com status por cor + ícone + texto (nunca só cor). */
export function BudgetBar({ spentCents, limitCents, pct, level }: { spentCents: number; limitCents: number; pct: number; level: BudgetLevel }) {
  return (
    <div>
      <div className="h-3 overflow-hidden rounded-full bg-chart-grid" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
        aria-label={`${pct}% do orçamento usado`}>
        <div className={`h-full rounded-full ${LEVEL[level].bar}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-sm">
        <span className={level === "ok" ? "text-muted" : level === "warning" ? "font-medium text-warning" : "font-medium text-danger"}>
          {LEVEL[level].label || `${pct}% usado`}{level !== "ok" && ` (${pct}%)`}
        </span>
        <span className="sensitive tabular-nums text-muted">{formatBRL(spentCents)} de {formatBRL(limitCents)}</span>
      </div>
    </div>
  );
}
