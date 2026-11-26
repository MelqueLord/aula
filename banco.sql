begin;

create table public.ordens_servico_aula (
  id uuid primary key default gen_random_uuid(),

  number integer generated always as identity unique,

  customer text not null
    check (char_length(trim(customer)) between 1 and 70),

  phone text not null default ''
    check (char_length(phone) <= 24),

  device text not null
    check (char_length(trim(device)) between 1 and 70),

  issue text not null
    check (char_length(trim(issue)) between 1 and 240),

  notes text not null default ''
    check (char_length(notes) <= 240),

  status text not null default 'Recebido'
    check (
      status in ('Recebido', 'Em andamento', 'Pronto', 'Entregue')
    ),

  created_at timestamptz not null default now()
);

alter table public.ordens_servico_aula
enable row level security;

revoke all on table public.ordens_servico_aula
from public, anon, authenticated;

grant select, delete
on table public.ordens_servico_aula
to anon;

grant insert (customer, phone, device, issue, notes, status)
on table public.ordens_servico_aula
to anon;

grant update (customer, phone, device, issue, notes, status)
on table public.ordens_servico_aula
to anon;

create policy aula_compartilhada
on public.ordens_servico_aula
for all
to anon
using (true)
with check (true);

commit;