import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { BackLink, EmptyState } from "@/components/ui";
import { getAccounts, getCategories } from "@/lib/data";
import { todayISO } from "@/lib/month";
import { TransactionForm } from "../TransactionForm";

export const metadata = { title: "Novo lançamento" };

export default async function NovoLancamentoPage({ searchParams }: { searchParams: Promise<{ conta?: string }> }) {
  const { conta } = await searchParams;
  const [accounts, categories] = await Promise.all([getAccounts(), getCategories()]);
  return (
    <>
      <BackLink href={conta ? `/fatura?conta=${conta}` : "/lancamentos"} />
      <PageHeader title="Novo lançamento" />
      {accounts.length === 0 ? (
        <EmptyState title="Cadastre uma conta primeiro">
          <Link href="/mais/contas/nova" className="btn-primary mt-4">Cadastrar conta ou cartão</Link>
        </EmptyState>
      ) : (
        <TransactionForm accounts={accounts.filter((a) => !a.archived)} categories={categories} today={todayISO()} defaultAccountId={conta} />
      )}
    </>
  );
}
