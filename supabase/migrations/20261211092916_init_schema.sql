create table transactions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users on delete cascade,
    name text not null,
    avatar text,
    category text not null,
    amount_cents bigint not null,   -- negative = spending
    occurred_at timestamptz not null,
    recurring boolean not null default false
);

create table budgets (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users on delete cascade,
    category text not null,
    maximum_cents bigint not null check (maximum_cents > 0),
    theme text not null,
    unique (user_id, category)
);

create table pots (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users on delete cascade,
    name text not null,
    target_cents bigint not null check (target_cents > 0),
    total_cents bigint not null default 0 check (total_cents >= 0),
    theme text not null,
    unique (user_id, name)
);

-- Each user sees only their own rows
alter table transactions enable row level security;
alter table budgets enable row level security;
alter table pots enable row level security;
create policy own_tx on transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy own_budgets on budgets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy own_pots on pots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);