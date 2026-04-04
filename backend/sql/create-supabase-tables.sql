-- SkillBridge AI Supabase schema

create table if not exists users (
  id text primary key,
  name text,
  level int default 1,
  xp int default 0,
  xp_to_next_level int default 200,
  streak int default 0,
  skills jsonb default '{}'::jsonb,
  badges jsonb default '[]'::jsonb,
  completed_tasks int default 0,
  total_tasks int default 0,
  recent_activity jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists applications (
  id text primary key,
  user_id text references users(id),
  gig_id int,
  title text,
  date date,
  status text default 'Pending',
  status_updated timestamptz default now(),
  recruiter jsonb,
  has_new_message boolean default false,
  unread_count int default 0
);

create table if not exists user_gigs (
  user_id text references users(id),
  gig_id int,
  status text default 'not-started',
  progress int default 0,
  updated_at timestamptz default now(),
  primary key (user_id, gig_id)
);
