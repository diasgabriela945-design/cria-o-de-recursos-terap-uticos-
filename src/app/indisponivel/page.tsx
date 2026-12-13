import Link from "next/link";

export const metadata = { title: "Banco de dados indisponível" };

/**
 * Mostrada quando o Supabase não responde a tempo. O motivo mais comum é o
 * plano grátis pausar o projeto depois de 7 dias sem uso.
 */
export default function IndisponivelPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-warning-soft text-3xl" aria-hidden>😴</div>
        <h1 className="text-2xl font-bold">O banco de dados não respondeu</h1>
        <p className="mt-2 text-muted">Seus dados estão guardados. Provavelmente o Supabase pausou o projeto por falta de uso.</p>
      </div>
      <section className="card text-sm leading-relaxed">
        <p className="font-semibold">Como resolver:</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Entre em <strong>supabase.com</strong> e faça login.</li>
          <li>Abra o projeto <strong>Finanças</strong>.</li>
          <li>Se aparecer <strong>“Paused”</strong>, clique em <strong>Restore project</strong> e espere alguns minutos.</li>
          <li>Volte aqui e toque em <strong>Tentar de novo</strong>.</li>
        </ol>
        <p className="mt-3 text-muted">Se o projeto não estiver pausado, pode ser só uma lentidão passageira: tente de novo em 1 minuto.</p>
      </section>
      <Link href="/" prefetch={false} className="btn-primary mt-6">Tentar de novo</Link>
    </main>
  );
}
