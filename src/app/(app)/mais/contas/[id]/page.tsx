import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { getAccounts } from "@/lib/data";
import { deleteAccount } from "../actions";
import { AccountForm } from "../AccountForm";

export const metadata = { title: "Editar conta" };

export default async function EditarContaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = (await getAccounts()).find((a) => a.id === id);
  if (!account) notFound();
  return (
    <>
      <BackLink href="/mais/contas" />
      <PageHeader title={account.name} />
      <AccountForm initial={account} />
      <form className="mt-4">
        <input type="hidden" name="id" value={account.id} />
        <ConfirmButton formAction={deleteAccount}
          message={`Excluir "${account.name}"? TODOS os lançamentos desta conta também serão apagados. Isso não pode ser desfeito.`}>
          Excluir conta
        </ConfirmButton>
      </form>
    </>
  );
}
