-- Backfill missing team_members rows for coaches who have already accepted
-- their invitation but whose team_members rows were never created.
--
-- Background: has_app_access() and all RLS helpers (is_club_staff,
-- can_read_team, can_edit_team) key off team_members, not coaches/team_coaches.
-- The invite/assignment flow never created these rows, so any coach who
-- accepted an invite before this fix was deployed lands on /no-access.
--
-- Safe to re-run: ON CONFLICT DO NOTHING skips rows that already exist.

insert into public.team_members (team_id, user_id, role)
select
  tc.team_id,
  p.auth_user_id,
  'coach'::public.team_role
from public.team_coaches tc
join public.coaches     c  on c.id        = tc.coach_id
join public.people      p  on p.id        = c.person_id
where
  c.active_role = true
  and p.auth_user_id is not null
  and p.account_status is distinct from 'disabled'
  and not exists (
    select 1
    from public.team_members tm
    where tm.team_id  = tc.team_id
      and tm.user_id  = p.auth_user_id
      and tm.role     = 'coach'
  );
