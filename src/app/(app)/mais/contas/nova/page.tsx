import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { AccountForm } from "../AccountForm";

export const metadata = { title: "Nova conta" };

export default function NovaContaPage() {
  return (
    <>
      <BackLink href="/mais/contas" />
      <PageHeader title="Nova conta ou cartão" />
      <AccountForm />
    </>
  );
}
