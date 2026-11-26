import Link from "next/link";
import { monthLabel, shiftMonth } from "@/lib/month";

/** Seletor de mês: ‹ novembro de 2026 › (mantém os outros filtros no endereço). */
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function MonthNav({ month, basePath, params }: { month: string; basePath: string; params: Record<string, string> }) {
  const href = (m: string) => `${basePath}?${new URLSearchParams({ ...params, mes: m })}`;
  const btn = "flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface text-2xl text-primary active:scale-95";
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <Link href={href(shiftMonth(month, -1))} className={btn} aria-label="Mês anterior">‹</Link>
      <p className="text-lg font-semibold">{capitalize(monthLabel(month))}</p>
      <Link href={href(shiftMonth(month, 1))} className={btn} aria-label="Próximo mês">›</Link>
    </div>
  );
}
