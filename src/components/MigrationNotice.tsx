/** Aviso mostrado quando falta rodar o SQL novo no Supabase. */
export function MigrationNotice() {
  return (
    <section role="alert" className="card mb-4 border-warning bg-warning-soft text-sm">
      <p className="font-semibold text-warning">Falta atualizar o banco de dados</p>
      <p className="mt-1">
        Para usar gastos fixos/variáveis e investimentos, rode o arquivo{" "}
        <code>supabase/migrations/0002_fixos_investimentos.sql</code> no Supabase (SQL Editor → New query → colar → Run).
        Depois recarregue esta página.
      </p>
    </section>
  );
}
