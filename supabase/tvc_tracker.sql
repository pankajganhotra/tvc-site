-- Owner project tracker snapshot (TVC-58). Written by scripts/paperclip-snapshot.py on the VM,
-- read by /admin/projects with the service role. RLS on and no policies: anon/authenticated see nothing.
create table if not exists public.tvc_tracker_issue (
  identifier text primary key,
  title text not null,
  status text not null,
  priority text,
  assignee text,            -- agent name, or null
  blocked_on text,          -- 'OWNER' | agent name | null
  blocked_action text,      -- the one action needed
  last_comment text,        -- short, scrubbed summary
  parent_identifier text,
  issue_updated_at timestamptz not null,
  synced_at timestamptz not null default now()
);
alter table public.tvc_tracker_issue enable row level security;
create table if not exists public.tvc_tracker_meta (id int primary key default 1, synced_at timestamptz not null, issue_count int not null);
alter table public.tvc_tracker_meta enable row level security;
