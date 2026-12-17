-- Player of the Year: the comps (seasons) whose matches count.
-- One row per included comp. Read and written only by the crossguns-api
-- Edge Function (admin only), so RLS is on with no policies.

begin;

create table if not exists crossguns.player_of_year_comps (
  season_id text primary key
    references crossguns.seasons (season_id) on update cascade on delete cascade,
  created_at timestamptz not null default now()
);

alter table crossguns.player_of_year_comps enable row level security;

comment on table crossguns.player_of_year_comps is
  'Comps counted on the admin Player of the Year page: a point per frame won in their recorded matches.';

-- Start with every 2026 comp except the test comps.
insert into crossguns.player_of_year_comps (season_id)
select s.season_id
  from crossguns.seasons s
 where s.season_id not in ('new-season-test', 'new-season-test-ko', 'winter25-knockout')
on conflict (season_id) do nothing;

commit;
