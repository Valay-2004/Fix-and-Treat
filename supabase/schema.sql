-- Fix & Treat — Supabase Schema, RLS Policies & Realtime Setup
-- Run this in the Supabase SQL Editor if setting up a new project,
-- or apply only the Realtime / policy sections you need.

-- 1. Tables
create table if not exists public.tickets (
  id text primary key,
  device_id text not null,
  secret_token text not null,
  requester_name text not null,
  category text not null,
  title text not null,
  description text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'solved', 'treated')),
  rating int check (rating between 1 and 5),
  treat_choice text,
  treat_redeemed boolean not null default false,
  thank_you_note text,
  created_at timestamptz not null default now(),
  solved_at timestamptz
);

create table if not exists public.ticket_logs (
  id bigint generated always as identity primary key,
  ticket_id text not null references public.tickets(id) on delete cascade,
  event text not null,
  actor text not null check (actor in ('requester', 'admin')),
  created_at timestamptz not null default now()
);

create index if not exists idx_tickets_device_id on public.tickets (device_id);
create index if not exists idx_tickets_created_at on public.tickets (created_at desc);
create index if not exists idx_ticket_logs_ticket_id on public.ticket_logs (ticket_id);

-- 2. Row Level Security
alter table public.tickets enable row level security;
alter table public.ticket_logs enable row level security;

-- Anon policies for tickets
drop policy if exists "anon_insert_tickets" on public.tickets;
create policy "anon_insert_tickets"
  on public.tickets
  for insert
  to anon
  with check (
    status = 'open'
    and rating is null
    and treat_redeemed = false
    and (
      select count(*)
      from public.tickets t
      where t.device_id = device_id
        and t.status in ('open', 'in_progress')
    ) < 3
  );

drop policy if exists "anon_select_tickets" on public.tickets;
create policy "anon_select_tickets"
  on public.tickets
  for select
  to anon
  using (true);

drop policy if exists "anon_rate_solved_ticket" on public.tickets;
create policy "anon_rate_solved_ticket"
  on public.tickets
  for update
  to anon
  using (status = 'solved' and rating is null)
  with check (status in ('solved', 'treated') and treat_redeemed = false);

-- Authenticated (Admin) full access to tickets
drop policy if exists "admin_all_tickets" on public.tickets;
create policy "admin_all_tickets"
  on public.tickets
  for all
  to authenticated
  using (true)
  with check (true);

-- Append-only policies for ticket_logs
drop policy if exists "anon_insert_ticket_logs" on public.ticket_logs;
create policy "anon_insert_ticket_logs"
  on public.ticket_logs
  for insert
  to anon
  with check (actor = 'requester');

drop policy if exists "anon_select_ticket_logs" on public.ticket_logs;
create policy "anon_select_ticket_logs"
  on public.ticket_logs
  for select
  to anon
  using (true);

drop policy if exists "admin_all_ticket_logs" on public.ticket_logs;
create policy "admin_all_ticket_logs"
  on public.ticket_logs
  for all
  to authenticated
  using (true)
  with check (true);

-- 3. Enable Realtime on tickets
alter publication supabase_realtime add table public.tickets;
