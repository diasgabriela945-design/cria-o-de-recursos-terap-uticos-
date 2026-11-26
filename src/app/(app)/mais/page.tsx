import { PageHeader } from "@/components/PageHeader";
import { logout } from "@/app/login/actions";

export const metadata = { title: "Mais" };

export default function MaisPage() {
  return (
    <>
      <PageHeader title="Mais" subtitle="Configurações e outras opções" />
      <div className="card mb-4 text-muted">
        Categorias, contas, cartões, orçamento, metas e backup aparecem aqui nas próximas etapas.
      </div>
      <form action={logout}>
        <button type="submit" className="btn-secondary w-full">
          Sair
        </button>
      </form>
    </>
  );
}
