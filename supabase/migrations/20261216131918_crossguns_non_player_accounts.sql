-- Non-player accounts: an account need not belong to a player. It may be an approver or an admin.
-- A register invite with no player_id now means a non-player invite; grant_role is the role the
-- new account gets when it registers. (Checked 16 Dec 2026: no unused register invite lacks a player.)

alter table crossguns.accounts alter column player_id drop not null;
-- accounts_player_unique stays: a unique constraint allows many nulls.

alter table crossguns.invites add column if not exists grant_role text;
alter table crossguns.invites drop constraint if exists invites_grant_role_check;
alter table crossguns.invites add constraint invites_grant_role_check
  check (grant_role is null or grant_role in ('approver', 'admin'));
