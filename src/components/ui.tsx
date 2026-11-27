/** Pequenos componentes visuais reutilizados em várias telas. */
import Link from "next/link";
import { formatBRL } from "@/lib/format";

/** Valor em R$, verde para entrada e normal para saída. */
export function Money({ cents, className = "", colored = true }: { cents: number; className?: string; colored?: boolean }) {
  const color = colored && cents > 0 ? "text-success" : "";
  return <span className={`sensitive tabular-nums ${color} ${className}`}>{formatBRL(cents)}</span>;
}

export function BackLink({ href, label = "Voltar" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="mb-4 inline-flex min-h-12 items-center gap-1 pr-4 font-medium text-primary">
      <span aria-hidden>‹</span> {label}
    </Link>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

/** Botão redondo "+" fixo no canto, acima do menu. */
export function Fab({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="fixed bottom-24 right-5 z-10 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-4xl font-light text-on-primary shadow-lg shadow-primary/30 active:scale-95 md:bottom-8 md:right-8"
    >
      +
    </Link>
  );
}
