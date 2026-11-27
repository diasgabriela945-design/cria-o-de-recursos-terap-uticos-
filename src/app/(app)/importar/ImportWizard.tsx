"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { FormError, Money } from "@/components/ui";
import { suggestCategory, type Rule } from "@/lib/categorize";
import { classifyLine, extractInstallment } from "@/lib/classify";
import { formatDate } from "@/lib/format";
import { adjustSigns, decodeFile, dedupKey, ImportError, parseStatementFile } from "@/lib/import/parse";
import { capitalize, monthLabel, shiftMonth } from "@/lib/month";
import type { Account, Category, TransactionKind } from "@/lib/types";
import { existingKeys, importLines, type ImportLine } from "./actions";

const KIND_LABEL: Record<TransactionKind, string> = {
  normal: "Compra", installment: "Parcela", fee: "Tarifa", interest: "Juros/IOF", refund: "Estorno", payment: "Pagamento",
};

interface Row extends ImportLine {
  key: string;
  selected: boolean;
  duplicate: boolean;
}

interface Props {
  accounts: Account[];
  categories: Category[];
  rules: Rule[];
  defaultAccountId?: string;
  defaultMonth: string;
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function ImportWizard({ accounts, categories, rules, defaultAccountId, defaultMonth }: Props) {
  const router = useRouter();
  const [accountId, setAccountId] = useState(defaultAccountId ?? accounts[0]?.id ?? "");
  const [month, setMonth] = useState(defaultMonth);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [file, setFile] = useState<{ name: string; hash: string; format: string } | null>(null);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const account = accounts.find((a) => a.id === accountId);
  const isCard = account?.type === "credit_card";

  async function onFile(f: File | undefined) {
    setError(undefined);
    setRows(null);
    if (!f || !account) return;
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const parsed = parseStatementFile(decodeFile(bytes), f.name);
      const lines = adjustSigns(parsed, isCard);
      if (!lines.length) throw new ImportError("Não encontrei lançamentos no arquivo.");
      const dates = lines.map((l) => l.date).sort();
      const existing = new Set(await existingKeys(account.id, isCard ? month : null, dates[0], dates[dates.length - 1]));
      // Só marca como repetido o que JÁ EXISTE no app. Duas linhas iguais no mesmo
      // arquivo do banco são compras reais (ex.: dois cafés iguais no mesmo dia).
      setRows(lines.map((l) => {
        const kind = classifyLine(l.description, l.amount_cents, isCard);
        const inst = kind === "installment" ? extractInstallment(l.description) : null;
        const key = dedupKey(l.date, l.amount_cents, l.description);
        const duplicate = existing.has(key);
        return {
          ...l,
          key,
          kind,
          installment_number: inst?.number ?? null,
          installment_total: inst?.total ?? null,
          category_id: suggestCategory(l.description, l.amount_cents, kind, rules, categories),
          duplicate,
          selected: !duplicate,
        };
      }));
      setFile({ name: f.name, hash: await sha256(bytes), format: parsed.format });
    } catch (e) {
      setError(e instanceof ImportError ? e.message : "Não consegui ler este arquivo. Confira se é um CSV ou OFX exportado do banco.");
    }
  }

  const selected = useMemo(() => rows?.filter((r) => r.selected) ?? [], [rows]);
  // Total no formato da fatura: compras somam, estornos subtraem, pagamentos não entram
  const billTotal = -selected.filter((r) => r.kind !== "payment").reduce((s, r) => s + r.amount_cents, 0);

  function update(i: number, patch: Partial<Row>) {
    setRows((rs) => rs!.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function confirm() {
    if (!file || !account) return;
    start(async () => {
      const res = await importLines({
        accountId: account.id,
        statementMonth: isCard ? month : null,
        filename: file.name,
        fileHash: file.hash,
        lines: selected.map(({ date, description, amount_cents, kind, installment_number, installment_total, category_id }) =>
          ({ date, description, amount_cents, kind, installment_number, installment_total, category_id })),
      });
      if (res.error) return setError(res.error);
      router.push(isCard ? `/fatura?conta=${account.id}&mes=${month}` : `/lancamentos?mes=${selected[0].date.slice(0, 7)}`);
    });
  }

  const monthOptions = Array.from({ length: 9 }, (_, i) => shiftMonth(defaultMonth, i - 6));

  return (
    <div className="flex flex-col gap-4">
      <div className="card flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Conta ou cartão</span>
          <select value={accountId} onChange={(e) => { setAccountId(e.target.value); setRows(null); }} className="input">
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        {isCard && (
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Fatura de (mês do vencimento)</span>
            <select value={month} onChange={(e) => { setMonth(e.target.value); setRows(null); }} className="input">
              {monthOptions.map((m) => <option key={m} value={m}>{capitalize(monthLabel(m))}</option>)}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Arquivo (CSV ou OFX)</span>
          <input type="file" accept=".csv,.ofx,.txt,text/csv" onChange={(e) => onFile(e.target.files?.[0])}
            className="input py-3 file:mr-3 file:rounded-xl file:border-0 file:bg-primary-soft file:px-3 file:py-1 file:font-semibold file:text-primary" />
        </label>
        <p className="text-sm text-muted">
          {isCard
            ? "Nubank: no app, abra a fatura do mês → “Exportar fatura” (CSV). Todos os lançamentos do arquivo entram na fatura escolhida acima."
            : "Use o extrato em CSV ou OFX exportado pelo banco."}
        </p>
        <FormError message={error} />
      </div>

      {rows && file && (
        <>
          <div className="card">
            <p className="font-semibold">{file.format} · {rows.length} lançamentos</p>
            <p className="mt-1 text-sm text-muted">
              Confira as categorias e desmarque o que não quiser importar.
              {rows.some((r) => r.duplicate) && " Lançamentos que já existem foram desmarcados."}
            </p>
            {isCard && (
              <p className="mt-2">Soma das compras selecionadas: <Money cents={billTotal} colored={false} className="font-semibold" /></p>
            )}
          </div>
          <ul className="card divide-y divide-border p-0">
            {rows.map((r, i) => (
              <li key={i} className={`flex flex-col gap-2 px-4 py-3 ${r.selected ? "" : "opacity-50"}`}>
                <label className="flex min-h-10 items-start gap-3">
                  <input type="checkbox" checked={r.selected} onChange={(e) => update(i, { selected: e.target.checked })}
                    className="mt-1 h-5 w-5 accent-[var(--primary)]" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{r.description}</span>
                    <span className="block text-sm text-muted">
                      {formatDate(r.date)} · {!isCard && r.kind === "normal" ? (r.amount_cents > 0 ? "Entrada" : "Saída") : KIND_LABEL[r.kind]}
                      {r.installment_total && ` ${r.installment_number}/${r.installment_total}`}
                      {r.duplicate && <span className="ml-2 rounded-full bg-warning-soft px-2 py-0.5 text-xs text-warning">já existe</span>}
                    </span>
                  </span>
                  <Money cents={r.amount_cents} className="font-semibold" />
                </label>
                {r.kind !== "payment" && (
                  <select aria-label={`Categoria de ${r.description}`} value={r.category_id ?? ""}
                    onChange={(e) => update(i, { category_id: e.target.value || null })} className="input min-h-10 text-sm">
                    <option value="">Sem categoria</option>
                    {categories.filter((c) => c.kind === (r.amount_cents > 0 && !isCard ? "income" : "expense"))
                      .map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                )}
              </li>
            ))}
          </ul>
          <button type="button" onClick={confirm} disabled={pending || selected.length === 0} className="btn-primary sticky bottom-24 md:bottom-4">
            {pending ? "Importando..." : `Importar ${selected.length} lançamento${selected.length === 1 ? "" : "s"}`}
          </button>
        </>
      )}
    </div>
  );
}
