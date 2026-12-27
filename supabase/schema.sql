-- StudyFlow: run once in Supabase > SQL Editor. Safe to run again.
create table if not exists public.user_data (
    user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
    key        text not null check (key in (
                   'studyflow_timetable_v2',
                   'studyflow_assignments_v1',
                   'studyflow_assignment_subjects_v1',
                   'studyflow_attendance_v1',
                   'studyflow_goals_v1',
                   'studyflow_study_hours_v1')),
    value      jsonb not null,
    updated_at timestamptz not null default now(),
    primary key (user_id, key)
);

-- Row Level Security: every student can only touch their own rows.
alter table public.user_data enable row level security;

revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;

drop policy if exists "read own data" on public.user_data;
create policy "read own data" on public.user_data for select to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists "add own data" on public.user_data;
create policy "add own data" on public.user_data for insert to authenticated
    with check ((select auth.uid()) = user_id);

drop policy if exists "change own data" on public.user_data;
create policy "change own data" on public.user_data for update to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

drop policy if exists "delete own data" on public.user_data;
create policy "delete own data" on public.user_data for delete to authenticated
    using ((select auth.uid()) = user_id);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
    new.updated_at = now();
    return new;
end $$;

drop trigger if exists user_data_touch on public.user_data;
create trigger user_data_touch before update on public.user_data
    for each row execute function public.touch_updated_at();
