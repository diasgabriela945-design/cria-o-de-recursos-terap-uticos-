/**
 * Backup completo: baixa TODOS os seus dados (todas as tabelas) num arquivo JSON.
 * Guarde o arquivo num lugar seguro (ex.: Google Drive pessoal). Ele contém seus
 * dados financeiros, então não compartilhe.
 */
import { todayISO } from "@/lib/month";
import { createClient } from "@/lib/supabase/server";

const TABLES = [
  "accounts", "categories", "category_rules", "imports", "transactions", "statements",
  "budgets", "goals", "goal_contributions",
  "fixed_bills", "fixed_bill_payments", "planned_items", "investments", "investment_movements",
];

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Não autorizado", { status: 401 });

  const backup: Record<string, unknown> = { app: "Minhas Finanças", version: 1, created_at: new Date().toISOString() };
  for (const table of TABLES) {
    // Lê em páginas de 1000 linhas (limite do Supabase por consulta)
    const rows: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from(table).select("*").range(from, from + 999);
      if (error) break; // tabela ainda não criada (ex.: migração 0002 não rodada)
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    backup[table] = rows;
  }
  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="financas-backup-completo-${todayISO()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
