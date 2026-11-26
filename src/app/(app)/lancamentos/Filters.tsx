"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Account, Category } from "@/lib/types";

/** Filtros por conta/cartão, categoria, tipo e busca. Atualizam o endereço da página. */
export function Filters({ accounts, categories }: { accounts: Account[]; categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(Boolean(params.get("conta") || params.get("categoria") || params.get("tipo") || params.get("busca")));

  function set(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    router.replace(`${pathname}?${p}`);
  }

  const active = ["conta", "categoria", "tipo", "busca"].filter((k) => params.get(k)).length;

  return (
    <div className="mb-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="btn-secondary w-full justify-between">
        <span>Filtros {active > 0 && <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-on-primary">{active}</span>}</span>
        <span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div className="card mt-2 grid gap-3 sm:grid-cols-2">
          <select aria-label="Conta ou cartão" value={params.get("conta") ?? ""} onChange={(e) => set("conta", e.target.value)} className="input">
            <option value="">Todas as contas e cartões</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select aria-label="Categoria" value={params.get("categoria") ?? ""} onChange={(e) => set("categoria", e.target.value)} className="input">
            <option value="">Todas as categorias</option>
            <option value="none">Sem categoria</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
          <select aria-label="Tipo" value={params.get("tipo") ?? ""} onChange={(e) => set("tipo", e.target.value)} className="input">
            <option value="">Receitas e despesas</option>
            <option value="expense">Só despesas</option>
            <option value="income">Só receitas</option>
          </select>
          <input type="search" aria-label="Buscar" placeholder="Buscar descrição..." defaultValue={params.get("busca") ?? ""}
            onKeyDown={(e) => { if (e.key === "Enter") set("busca", e.currentTarget.value.trim()); }}
            onBlur={(e) => { if (e.target.value.trim() !== (params.get("busca") ?? "")) set("busca", e.target.value.trim()); }}
            className="input" />
          {active > 0 && (
            <button type="button" onClick={() => router.replace(`${pathname}?mes=${params.get("mes") ?? ""}`)}
              className="min-h-12 font-medium text-primary sm:col-span-2">Limpar filtros</button>
          )}
        </div>
      )}
    </div>
  );
}
