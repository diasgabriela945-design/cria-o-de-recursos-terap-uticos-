"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Olhinho: mostra/oculta os valores da tela inicial. A escolha fica guardada
 * num cookie (vale neste aparelho) para continuar oculto ao abrir de novo.
 */
export function EyeToggle({ hidden: initial, targetId }: { hidden: boolean; targetId: string }) {
  const router = useRouter();
  const [hidden, setHidden] = useState(initial);
  function toggle() {
    const next = !hidden;
    setHidden(next);
    document.getElementById(targetId)?.classList.toggle("values-hidden", next);
    document.cookie = `ocultar_valores=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={hidden}
      aria-label={hidden ? "Mostrar valores" : "Ocultar valores"} title={hidden ? "Mostrar valores" : "Ocultar valores"}
      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface text-primary active:scale-95">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {hidden ? (
          <>
            <path d="M3 3l18 18" />
            <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c5 0 9 4.5 10 7a12.6 12.6 0 0 1-3.2 4.3M6.6 6.6A12.4 12.4 0 0 0 2 12c1 2.5 5 7 10 7a10 10 0 0 0 4.3-1" />
            <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
          </>
        ) : (
          <>
            <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </>
        )}
      </svg>
    </button>
  );
}
