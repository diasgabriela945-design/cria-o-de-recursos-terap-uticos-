import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink, EmptyState } from "@/components/ui";
import { currentStatementMonth } from "@/lib/billing";
import { getAccounts, getCategories, getRecentImports, getRules } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { parseMonth, todayISO } from "@/lib/month";
import { undoImport } from "./actions";
import { ImportWizard } from "./ImportWizard";

export const metadata = { title: "Importar arquivo" };

type SP = Promise<Record<string, string | undefined>>;

export default async function ImportarPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [accounts, categories, rules, imports] = await Promise.all([getAccounts(), getCategories(), getRules(), getRecentImports()]);
  const active = accounts.filter((a) => !a.archived);
  const chosen = active.find((a) => a.id === sp.conta) ?? active.find((a) => a.type === "credit_card") ?? active[0];
  const defaultMonth = sp.mes
    ? parseMonth(sp.mes)
    : chosen?.type === "credit_card"
      ? currentStatementMonth(todayISO(), { closing_day: chosen.closing_day!, due_day: chosen.due_day! })
      : parseMonth(undefined);
  const accName = new Map(accounts.map((a) => [a.id, a.name]));

  return (
    <>
      <BackLink href={sp.conta ? `/fatura?conta=${sp.conta}${sp.mes ? `&mes=${sp.mes}` : ""}` : "/mais"} />
      <PageHeader title="Importar fatura ou extrato" subtitle="Arquivos CSV ou OFX baixados do banco" />
      {active.length === 0 ? (
        <EmptyState title="Cadastre uma conta ou cartão primeiro">
          <Link href="/mais/contas/nova" className="btn-primary mt-4">Cadastrar</Link>
        </EmptyState>
      ) : (
        <ImportWizard accounts={active} categories={categories} rules={rules} defaultAccountId={chosen?.id} defaultMonth={defaultMonth} />
      )}

      {imports.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 px-2 text-sm font-semibold uppercase tracking-wide text-muted">Importações recentes</h2>
          <ul className="card divide-y divide-border p-0">
            {imports.map((i) => (
              <li key={i.id} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{i.filename}</span>
                  <span className="block text-sm text-muted">{accName.get(i.account_id)} · {formatDate(i.created_at)} · {i.count} lançamentos</span>
                </span>
                <form>
                  <input type="hidden" name="id" value={i.id} />
                  <ConfirmButton formAction={undoImport} className="min-h-12 px-3 font-medium text-danger"
                    message={`Desfazer a importação de "${i.filename}"? Os ${i.count} lançamentos dela serão apagados.`}>
                    Desfazer
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
