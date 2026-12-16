-- Registration invites name the player they register (accounts plan A1).
-- The admin picks the player when making the invite; Register no longer has a player picker.
-- Null only on invites made before Dec 2026 (one, already used) and on reset codes.

alter table crossguns.invites
  add column if not exists player_id text null;

alter table crossguns.invites
  drop constraint if exists invites_player_fk;

alter table crossguns.invites
  add constraint invites_player_fk
  foreign key (player_id)
  references crossguns.players (player_id)
  on update cascade on delete cascade;

create index if not exists idx_invites_player_pending
  on crossguns.invites (player_id)
  where used_at is null and purpose = 'register';

comment on column crossguns.invites.player_id is
  'For purpose = register: the player this invite registers. Null on reset codes and on invites made before Dec 2026.';
