-- =====================================================================
-- Minhas Finanças — estrutura do banco de dados (etapa b)
--
-- Como usar: Supabase > SQL Editor > New query > cole TODO este arquivo
-- > clique em "Run". Pode rodar só uma vez (rodar de novo dá erro de
-- "already exists", o que é inofensivo).
--
-- Convenções:
--  * Valores em CENTAVOS (bigint). R$ 12,34 = 1234.
--  * Sinal do valor: receita = positivo, despesa = negativo.
--  * Toda tabela tem user_id e "Row Level Security" (RLS): cada registro
--    só pode ser lido/alterado pela usuária dona dele.
-- =====================================================================

-- ---------- Contas e cartões ----------
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  -- checking = conta corrente | credit_card = cartão de crédito | cash = dinheiro
  type text not null check (type in ('checking', 'credit_card', 'cash')),
  institution text,                       -- ex.: Nubank, Bradesco
  initial_balance_cents bigint not null default 0,
  closing_day smallint check (closing_day between 1 and 31), -- só cartões
  due_day smallint check (due_day between 1 and 31),         -- só cartões
  color text not null default '#db2777',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  constraint card_days check (
    type <> 'credit_card' or (closing_day is not null and due_day is not null)
  )
);

-- ---------- Categorias ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 40),
  kind text not null check (kind in ('expense', 'income')),
  color text not null default '#db2777',
  icon text not null default '🏷️',
  created_at timestamptz not null default now()
);
create unique index categories_unique_name on public.categories (user_id, kind, lower(name));

-- ---------- Importações de arquivo (etapa c) ----------
create table public.imports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  filename text not null,
  file_hash text not null,               -- evita importar o mesmo arquivo 2x
  created_at timestamptz not null default now(),
  unique (user_id, file_hash)
);

-- ---------- Lançamentos ----------
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  date date not null,
  description text not null check (length(trim(description)) between 1 and 200),
  amount_cents bigint not null check (amount_cents <> 0),
  -- normal | installment (parcela) | fee (tarifa) | interest (juros/IOF)
  -- refund (estorno) | payment (pagamento de fatura)
  kind text not null default 'normal'
    check (kind in ('normal', 'installment', 'fee', 'interest', 'refund', 'payment')),
  installment_number smallint check (installment_number >= 1),
  installment_total smallint check (installment_total >= 1),
  statement_month date,                  -- 1º dia do mês da fatura (só cartões)
  source text not null default 'manual' check (source in ('manual', 'import')),
  import_id uuid references public.imports (id) on delete cascade,
  notes text,
  created_at timestamptz not null default now()
);
create index transactions_user_date on public.transactions (user_id, date desc);
create index transactions_account on public.transactions (account_id, date);
create index transactions_statement on public.transactions (account_id, statement_month);

-- ---------- Regras de categorização automática (etapa c) ----------
create table public.category_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  pattern text not null,                 -- texto que aparece na descrição
  category_id uuid not null references public.categories (id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index category_rules_unique on public.category_rules (user_id, lower(pattern));

-- ---------- Faturas: total digitado por cartão/mês (etapa c) ----------
create table public.statements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  month date not null,                   -- 1º dia do mês de vencimento
  informed_total_cents bigint not null,
  created_at timestamptz not null default now(),
  unique (account_id, month)
);

-- ---------- Orçamentos (etapa e) ----------
create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  month date not null,
  limit_cents bigint not null check (limit_cents > 0),
  unique (category_id, month)
);

-- ---------- Metas de economia (etapa e) ----------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  target_cents bigint not null check (target_cents > 0),
  deadline date,
  color text not null default '#db2777',
  created_at timestamptz not null default now()
);
create table public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  date date not null,
  amount_cents bigint not null
);

-- ---------- Saldo de cada conta (saldo inicial + lançamentos) ----------
create view public.account_balances with (security_invoker = true) as
select a.id as account_id,
       a.initial_balance_cents + coalesce(sum(t.amount_cents), 0) as balance_cents
from public.accounts a
left join public.transactions t on t.account_id = a.id
group by a.id;

-- ---------- Segurança: cada usuária só vê os próprios dados ----------
do $$
declare t text;
begin
  foreach t in array array['accounts','categories','imports','transactions',
    'category_rules','statements','budgets','goals','goal_contributions']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "dona_pode_tudo" on public.%I for all to authenticated
                    using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
revoke all on public.account_balances from anon;
grant select on public.account_balances to authenticated;
