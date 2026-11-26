import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { BackLink, EmptyState, Money } from "@/components/ui";
import { getAccounts } from "@/lib/data";
import { ACCOUNT_TYPE_LABEL } from "@/lib/types";

export const metadata = { title: "Contas e cartões" };

export default async function ContasPage() {
  const accounts = await getAccounts();
  return (
    <>
      <BackLink href="/mais" />
      <PageHeader title="Contas e cartões" />
      {accounts.length === 0 ? (
        <EmptyState title="Nenhuma conta cadastrada">
          Sugestão: cadastre “Conta Nubank”, “Cartão Nubank”, “Conta Bradesco”, “Cartão Bradesco” e “Dinheiro”.
        </EmptyState>
      ) : (
        <ul className="card divide-y divide-border p-0">
          {accounts.map((a) => (
            <li key={a.id}>
              <Link href={`/mais/contas/${a.id}`} className="flex min-h-16 items-center gap-3 px-5 py-3">
                <span className="h-10 w-2 shrink-0 rounded-full" style={{ backgroundColor: a.color }} aria-hidden />
                <span className="flex-1">
                  <span className="block font-semibold">{a.name}</span>
                  <span className="block text-sm text-muted">
                    {ACCOUNT_TYPE_LABEL[a.type]}
                    {a.type === "credit_card" && ` · fecha dia ${a.closing_day}, vence dia ${a.due_day}`}
                  </span>
                </span>
                {a.type !== "credit_card" && <Money cents={a.balance_cents} className="font-semibold" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/mais/contas/nova" className="btn-primary mt-4">+ Nova conta ou cartão</Link>
    </>
  );
}
