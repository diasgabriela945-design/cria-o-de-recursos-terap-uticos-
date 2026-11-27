import Link from "next/link";
import { logout } from "@/app/login/actions";
import { PageHeader } from "@/components/PageHeader";

export const metadata = { title: "Mais" };

const items = [
  { href: "/fixos", icon: "📌", title: "Gastos fixos e variáveis", desc: "Contas fixas do mês e planilha de planejamento" },
  { href: "/investimentos", icon: "🌱", title: "Investimentos", desc: "Quanto você aplicou em cada investimento" },
  { href: "/orcamento", icon: "📊", title: "Orçamento do mês", desc: "Limite por categoria, com alertas de 80% e 100%" },
  { href: "/metas", icon: "🎯", title: "Metas de economia", desc: "Junte dinheiro para seus objetivos" },
  { href: "/mais/contas", icon: "🏦", title: "Contas e cartões", desc: "Nubank, Bradesco, dinheiro; fechamento e vencimento" },
  { href: "/mais/categorias", icon: "🏷️", title: "Categorias", desc: "Criar, renomear e mudar cores" },
  { href: "/importar", icon: "⬆️", title: "Importar fatura ou extrato", desc: "Arquivos CSV ou OFX do banco" },
];

export default function MaisPage() {
  return (
    <>
      <PageHeader title="Mais" subtitle="Configurações e outras opções" />
      <ul className="card mb-4 divide-y divide-border p-0">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="flex min-h-16 items-center gap-4 px-5 py-3">
              <span className="text-2xl" aria-hidden>{i.icon}</span>
              <span className="flex-1">
                <span className="block font-semibold">{i.title}</span>
                <span className="block text-sm text-muted">{i.desc}</span>
              </span>
              <span className="text-muted" aria-hidden>›</span>
            </Link>
          </li>
        ))}
        <li>
          <a href="/api/exportar?tudo=1" className="flex min-h-16 items-center gap-4 px-5 py-3">
            <span className="text-2xl" aria-hidden>💾</span>
            <span className="flex-1">
              <span className="block font-semibold">Exportar tudo (backup CSV)</span>
              <span className="block text-sm text-muted">Baixa todos os lançamentos numa planilha</span>
            </span>
          </a>
        </li>
        <li>
          <a href="/api/backup" className="flex min-h-16 items-center gap-4 px-5 py-3">
            <span className="text-2xl" aria-hidden>🗄️</span>
            <span className="flex-1">
              <span className="block font-semibold">Baixar backup completo</span>
              <span className="block text-sm text-muted">Todos os seus dados num arquivo (guarde em lugar seguro)</span>
            </span>
          </a>
        </li>
      </ul>
      <form action={logout}>
        <button type="submit" className="btn-secondary w-full">Sair</button>
      </form>
    </>
  );
}
