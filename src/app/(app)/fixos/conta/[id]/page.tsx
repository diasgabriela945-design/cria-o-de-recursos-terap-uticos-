import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { getAccounts, getCategories, getFixedBills } from "@/lib/data";
import { deleteBill } from "../../actions";
import { BillForm } from "../../BillForm";

export const metadata = { title: "Conta fixa" };

export default async function ContaFixaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [bills, categories, accounts] = await Promise.all([getFixedBills(), getCategories(), getAccounts()]);
  const bill = bills.find((b) => b.id === id);
  if (!bill) notFound();
  return (
    <>
      <BackLink href="/fixos" />
      <PageHeader title={bill.name} subtitle="Conta fixa" />
      <div className="card"><BillForm initial={bill} categories={categories} accounts={accounts} /></div>
      <p className="mt-3 px-2 text-sm text-muted">Dica: se a conta acabou (ex.: cancelou a academia), desmarque “Ativa” em vez de excluir, para manter o histórico.</p>
      <form className="mt-4">
        <input type="hidden" name="id" value={bill.id} />
        <ConfirmButton formAction={deleteBill} message={`Excluir "${bill.name}" e o histórico de pagamentos?`}>Excluir conta fixa</ConfirmButton>
      </form>
    </>
  );
}
