import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { getAccounts, getCategories, getTransaction } from "@/lib/data";
import { todayISO } from "@/lib/month";
import { deleteTransaction } from "../actions";
import { TransactionForm } from "../TransactionForm";

export const metadata = { title: "Editar lançamento" };

export default async function EditarLancamentoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [tx, accounts, categories] = await Promise.all([getTransaction(id), getAccounts(), getCategories()]);
  if (!tx) notFound();
  const mes = tx.date.slice(0, 7);
  return (
    <>
      <BackLink href={`/lancamentos?mes=${mes}`} />
      <PageHeader
        title="Editar lançamento"
        subtitle={tx.installment_total ? `Parcela ${tx.installment_number}/${tx.installment_total} — a edição vale só para esta parcela` : undefined}
      />
      <TransactionForm accounts={accounts} categories={categories} today={todayISO()} initial={tx} />
      <p className="mt-3 text-sm text-muted">
        💡 Ao trocar a categoria, o app aprende: os próximos lançamentos deste estabelecimento já virão com a categoria certa.
      </p>
      <form className="mt-4">
        <input type="hidden" name="id" value={tx.id} />
        <input type="hidden" name="mes" value={mes} />
        <ConfirmButton message="Excluir este lançamento?" formAction={deleteTransaction}>Excluir lançamento</ConfirmButton>
      </form>
    </>
  );
}
