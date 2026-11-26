import { PageHeader } from "@/components/PageHeader";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <PageHeader title="Olá! 👋" subtitle={`Hoje é ${formatDate(new Date())}`} />
      <section className="card">
        <p className="font-semibold">Login funcionando ✅</p>
        <p className="mt-2 text-sm text-muted">
          Você entrou como <strong className="text-text">{user?.email}</strong>. Comece por <strong className="text-text">Mais → Contas e
          cartões</strong> e depois adicione lançamentos. O painel com gráficos e orçamento chega na etapa (e).
        </p>
      </section>
    </>
  );
}
