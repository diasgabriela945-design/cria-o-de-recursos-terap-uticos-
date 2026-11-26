"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Ícones simples desenhados em SVG (sem bibliotecas extras). */
const icons = {
  home: "M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  card: "M2.5 7.5A2.5 2.5 0 0 1 5 5h14a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 19 19H5a2.5 2.5 0 0 1-2.5-2.5zM2.5 10h19M6 15h4",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

const items = [
  { href: "/", label: "Início", icon: icons.home },
  { href: "/lancamentos", label: "Lançamentos", icon: icons.list },
  { href: "/fatura", label: "Fatura", icon: icons.card },
  { href: "/mais", label: "Mais", icon: icons.more },
] as const;

/**
 * Menu de navegação: fica embaixo no celular e na lateral em telas grandes
 * (tablet deitado / computador).
 */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-56 md:border-r md:border-t-0 md:pb-0 md:pt-6"
    >
      <p className="hidden px-6 pb-6 text-lg font-bold text-primary md:block">Minhas Finanças</p>
      <ul className="mx-auto flex max-w-lg justify-around md:max-w-none md:flex-col md:gap-1 md:px-3">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1 md:flex-none">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-2xl md:px-4 md:text-base ${
                  active ? "text-primary md:bg-primary-soft" : "text-muted"
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={item.icon} />
                </svg>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
