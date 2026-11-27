import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { BackLink } from "@/components/ui";
import { getCategories } from "@/lib/data";
import type { Category } from "@/lib/types";
import { CategoryForm } from "./CategoryForm";

export const metadata = { title: "Categorias" };

function List({ title, items }: { title: string; items: Category[] }) {
  return (
    <section className="mb-6">
      <h2 className="mb-2 px-2 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      <ul className="card divide-y divide-border p-0">
        {items.map((c) => (
          <li key={c.id}>
            <Link href={`/mais/categorias/${c.id}`} className="flex min-h-14 items-center gap-3 px-5 py-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: c.color + "26" }} aria-hidden>{c.icon}</span>
              <span className="flex-1 font-medium">{c.name}</span>
              {c.kind === "expense" && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${c.expense_type === "fixed" ? "bg-primary-soft text-primary" : "text-muted"}`}>
                  {c.expense_type === "fixed" ? "Fixo" : "Variável"}
                </span>
              )}
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
              <span className="text-muted" aria-hidden>›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function CategoriasPage() {
  const cats = await getCategories();
  return (
    <>
      <BackLink href="/mais" />
      <PageHeader title="Categorias" subtitle="Toque numa categoria para editar" />
      <section className="card mb-6">
        <h2 className="mb-3 font-semibold">Nova categoria</h2>
        <CategoryForm />
      </section>
      <List title="Despesas" items={cats.filter((c) => c.kind === "expense")} />
      <List title="Receitas" items={cats.filter((c) => c.kind === "income")} />
    </>
  );
}
