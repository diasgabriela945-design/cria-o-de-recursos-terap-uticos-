import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { getCategories } from "@/lib/data";
import { deleteCategory } from "../actions";
import { CategoryForm } from "../CategoryForm";

export const metadata = { title: "Editar categoria" };

export default async function EditarCategoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cat = (await getCategories()).find((c) => c.id === id);
  if (!cat) notFound();
  return (
    <>
      <BackLink href="/mais/categorias" />
      <PageHeader title={`${cat.icon} ${cat.name}`} />
      <div className="card"><CategoryForm initial={cat} /></div>
      <form className="mt-4">
        <input type="hidden" name="id" value={cat.id} />
        <ConfirmButton formAction={deleteCategory}
          message={`Excluir a categoria "${cat.name}"? Os lançamentos dela ficarão "Sem categoria".`}>
          Excluir categoria
        </ConfirmButton>
      </form>
    </>
  );
}
