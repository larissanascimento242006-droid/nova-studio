-- NOVA STUDIO — configuração do banco de pedidos
-- Cole TODO este bloco no Supabase → SQL Editor → Run

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  created_at timestamptz not null default now(),
  data text,
  nome text,
  email text,
  whatsapp text,
  canal text,
  status text not null default 'Novo',
  observacoes text default '',
  campos jsonb not null default '{}'::jsonb
);

alter table public.pedidos enable row level security;

-- Qualquer visitante pode ENVIAR um pedido (só inserir — nunca ler)
create policy "pedidos_inserir_publico"
  on public.pedidos for insert
  to anon, authenticated
  with check (true);

-- Só quem estiver LOGADO com conta da equipe pode ler
create policy "pedidos_ler_equipe"
  on public.pedidos for select
  to authenticated
  using (true);

-- Só quem estiver logado pode atualizar (status, observações)
create policy "pedidos_atualizar_equipe"
  on public.pedidos for update
  to authenticated
  using (true)
  with check (true);
