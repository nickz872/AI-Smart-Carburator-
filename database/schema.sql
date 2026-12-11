-- Staged schema, not applied. Dedicated Carburetor database only.
begin;
create table public.tenants(id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 100), created_at timestamptz not null default now());
create table public.tenant_memberships(tenant_id uuid not null references public.tenants(id) on delete cascade,user_id uuid not null references auth.users(id) on delete cascade,role text not null check(role in ('owner','member')),primary key(tenant_id,user_id));
create index tenant_memberships_user_idx on public.tenant_memberships(user_id,tenant_id);
create table public.applications(id uuid primary key default gen_random_uuid(),tenant_id uuid not null references public.tenants(id) on delete cascade,repository_id text not null,repository_full_name text not null,deployment_origin text,manifest jsonb,manifest_commit text,created_at timestamptz not null default now(),unique(tenant_id,repository_id),unique(tenant_id,id));
create table public.diagnostic_runs(id uuid primary key default gen_random_uuid(),tenant_id uuid not null,application_id uuid not null,mode text not null default 'sandbox' check(mode='sandbox'),status text not null default 'pending' check(status in ('pending','blocked','running','failed')),checks jsonb not null default '{}'::jsonb,created_at timestamptz not null default now(),foreign key(tenant_id,application_id) references public.applications(tenant_id,id) on delete cascade);
alter table public.tenants enable row level security;
alter table public.tenant_memberships enable row level security;
alter table public.applications enable row level security;
alter table public.diagnostic_runs enable row level security;
revoke all on public.tenants,public.tenant_memberships,public.applications,public.diagnostic_runs from anon,authenticated;
grant select on public.tenants,public.tenant_memberships,public.applications,public.diagnostic_runs to authenticated;
grant select,insert,update,delete on public.tenants,public.tenant_memberships,public.applications,public.diagnostic_runs to service_role;
create policy membership_self_read on public.tenant_memberships for select to authenticated using(user_id=(select auth.uid()));
create policy tenant_member_read on public.tenants for select to authenticated using(exists(select 1 from public.tenant_memberships m where m.tenant_id=tenants.id and m.user_id=(select auth.uid())));
create policy app_member_read on public.applications for select to authenticated using(exists(select 1 from public.tenant_memberships m where m.tenant_id=applications.tenant_id and m.user_id=(select auth.uid())));
create policy diagnostic_member_read on public.diagnostic_runs for select to authenticated using(exists(select 1 from public.tenant_memberships m where m.tenant_id=diagnostic_runs.tenant_id and m.user_id=(select auth.uid())));
commit;
