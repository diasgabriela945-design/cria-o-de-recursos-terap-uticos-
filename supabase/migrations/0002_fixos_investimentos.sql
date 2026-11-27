-- =====================================================================
-- Minhas Finanças — gastos fixos/variáveis e investimentos
--
-- Como usar: Supabase > SQL Editor > New query > cole TODO este arquivo
-- > Run. Rode uma única vez (depois do 0001_estrutura.sql).
-- =====================================================================

-- (b) Cada categoria de despesa é "fixa" ou "variável"
alter table public.categories
  add column expense_type text not null default 'variable'
  check (expense_type in ('fixed', 'variable'));
update public.categories set expense_type = 'fixed'
  where kind = 'expense' and name in ('Moradia', 'Contas', 'Assinaturas', 'Educação');

-- (a) Contas fixas que se repetem todo mês
create table public.fixed_bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  amount_cents bigint not null check (amount_cents > 0),
  due_day smallint not null check (due_day between 1 and 31),
  category_id uuid references public.categories (id) on delete set null,
  account_id uuid references public.accounts (id) on delete set null, -- conta usada para pagar
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- (a) Marcação de "pago" de cada conta fixa em cada mês
create table public.fixed_bill_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bill_id uuid not null references public.fixed_bills (id) on delete cascade,
  month date not null,                         -- 1º dia do mês
  amount_cents bigint not null check (amount_cents > 0),
  paid_on date not null,
  transaction_id uuid references public.transactions (id) on delete set null,
  unique (bill_id, month)
);

-- (c) Planilha de planejamento do mês
create table public.planned_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month date not null,
  expense_type text not null check (expense_type in ('fixed', 'variable')),
  description text not null default '',
  planned_cents bigint not null default 0 check (planned_cents >= 0),
  actual_cents bigint check (actual_cents >= 0),
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index planned_items_month on public.planned_items (user_id, month);

-- Investimentos (simples: só o que foi aplicado/resgatado)
create table public.investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  type text not null default 'outro',
  color text not null default '#db2777',
  created_at timestamptz not null default now()
);
create table public.investment_movements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  investment_id uuid not null references public.investments (id) on delete cascade,
  date date not null,
  amount_cents bigint not null check (amount_cents <> 0), -- aplicação > 0, resgate < 0
  note text
);

-- Segurança: cada usuária só vê os próprios dados
do $$
declare t text;
begin
  foreach t in array array['fixed_bills','fixed_bill_payments','planned_items','investments','investment_movements']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "dona_pode_tudo" on public.%I for all to authenticated
                    using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
