// Player of the Year (admin only): a point for every frame won in the recorded
// matches of the comps listed in crossguns.player_of_year_comps.
// getPlayerOfYear → { comps, players, matches }; setPlayerOfYearComps { seasonIds }.
// A match counts once both scores are recorded (approved or not), as on the
// standings and results pages. Knockout slots stored as "wo:<round>" (winner of
// an earlier round) are resolved to the real player; matches against a bye
// ("Bye#1") are left out, since no frames were played.

// deno-lint-ignore no-explicit-any
type Sql = any;
type Data = Record<string, unknown>;

type CompRow = {
  season_id: string;
  name: string;
  competition_type: string | null;
  is_current: boolean;
  included: boolean;
  first_date: string | null;
  last_date: string | null;
  played: number;
};

type MatchRow = {
  fixture_id: string;
  season_id: string;
  match_date: string | null;
  sort_order: number | null;
  round_label: string | null;
  player_a_id: string;
  player_b_id: string;
  player_a_name: string;
  player_b_name: string;
  score_a: number;
  score_b: number;
};

type Slot = { id: string; name: string };
type Resolved = MatchRow & { a: Slot | null; b: Slot | null };

const WINNER_OF_PREFIX = "wo:";

function isBye(slot: Slot): boolean {
  return /^bye(?![a-z])/i.test(slot.id) || /^bye(?![a-z])/i.test(slot.name);
}

/** Follows "wo:<round>" placeholders through each comp's earlier-round winners. */
function resolveSlots(rows: MatchRow[]): Resolved[] {
  const winners = new Map<string, Slot>();
  const slotOf = (m: MatchRow, side: "a" | "b"): Slot | null => {
    const id = String(side === "a" ? m.player_a_id : m.player_b_id);
    const name = String(side === "a" ? m.player_a_name : m.player_b_name);
    if (!id.startsWith(WINNER_OF_PREFIX)) return { id, name };
    return winners.get(m.season_id + "|" + id.slice(WINNER_OF_PREFIX.length).trim()) ?? null;
  };
  // Rounds only depend on earlier rounds, so repeat until nothing new resolves.
  for (let changed = true; changed;) {
    changed = false;
    for (const m of rows) {
      const a = Number(m.score_a), b = Number(m.score_b);
      if (a === b || !m.round_label) continue;
      const key = m.season_id + "|" + String(m.round_label).trim();
      if (winners.has(key)) continue;
      const w = slotOf(m, a > b ? "a" : "b");
      if (w) {
        winners.set(key, w);
        changed = true;
      }
    }
  }
  return rows.map((m) => ({ ...m, a: slotOf(m, "a"), b: slotOf(m, "b") }));
}

type Standing = { playerId: string; playerName: string; matches: number; frames: number; position?: number };

export async function getPlayerOfYear(sql: Sql) {
  const comps = (await sql`
    select s.season_id,
           s.name,
           s.competition_type,
           s.is_current,
           (c.season_id is not null) as included,
           to_char(min(f.match_date), 'YYYY-MM-DD') as first_date,
           to_char(max(f.match_date), 'YYYY-MM-DD') as last_date,
           count(f.fixture_id) filter (where f.score_a is not null and f.score_b is not null)::int as played
      from crossguns.seasons s
      left join crossguns.player_of_year_comps c on c.season_id = s.season_id
      left join crossguns.fixtures f on f.season_id = s.season_id
     group by s.season_id, c.season_id
  `) as CompRow[];

  const rows = (await sql`
    select f.fixture_id,
           f.season_id,
           to_char(f.match_date, 'YYYY-MM-DD') as match_date,
           f.sort_order,
           f.round_label,
           f.player_a_id,
           f.player_b_id,
           pa.player_name as player_a_name,
           pb.player_name as player_b_name,
           f.score_a,
           f.score_b
      from crossguns.fixtures f
      join crossguns.player_of_year_comps c on c.season_id = f.season_id
      join crossguns.players pa on pa.player_id = f.player_a_id
      join crossguns.players pb on pb.player_id = f.player_b_id
     where f.score_a is not null and f.score_b is not null
  `) as MatchRow[];

  // Count only matches between two real players: both slots resolved, neither a bye.
  const matches = resolveSlots(rows).filter((m) => m.a && m.b && !isBye(m.a) && !isBye(m.b));

  const byPlayer = new Map<string, Standing>();
  const add = (id: string, name: string, frames: number) => {
    const s = byPlayer.get(id) ?? { playerId: id, playerName: name, matches: 0, frames: 0 };
    s.matches += 1;
    s.frames += frames;
    byPlayer.set(id, s);
  };
  for (const m of matches) {
    add(m.a!.id, m.a!.name, Number(m.score_a));
    add(m.b!.id, m.b!.name, Number(m.score_b));
  }

  // Players who won no frames are left out. Most frames, then fewer matches, then
  // name; level on frames and matches share a position.
  const players = [...byPlayer.values()].filter((p) => p.frames > 0).sort((a, b) =>
    b.frames - a.frames || a.matches - b.matches || a.playerName.localeCompare(b.playerName)
  );
  players.forEach((p, i) => {
    const prev = players[i - 1];
    p.position = prev && prev.frames === p.frames && prev.matches === p.matches ? prev.position : i + 1;
  });

  return {
    success: true,
    comps: comps.map((c) => ({
      seasonId: c.season_id,
      name: c.name,
      competitionType: c.competition_type || "league",
      isCurrent: !!c.is_current,
      included: !!c.included,
      firstDate: c.first_date,
      lastDate: c.last_date,
      played: Number(c.played) || 0,
    })),
    players,
    matches: matches.map((m) => ({
      fixtureId: m.fixture_id,
      seasonId: m.season_id,
      matchDate: m.match_date,
      sortOrder: m.sort_order == null ? null : Number(m.sort_order),
      roundLabel: m.round_label || "",
      playerAId: m.a!.id,
      playerBId: m.b!.id,
      playerAName: m.a!.name,
      playerBName: m.b!.name,
      scoreA: Number(m.score_a),
      scoreB: Number(m.score_b),
    })),
  };
}

/** Replaces the included comps with data.seasonIds (unknown ids are ignored). */
export async function setPlayerOfYearComps(sql: Sql, data: Data) {
  const raw = Array.isArray(data.seasonIds) ? data.seasonIds : null;
  if (!raw) return { error: "seasonIds must be a list" };
  const ids = [...new Set(raw.map((v) => String(v ?? "").trim()).filter(Boolean))];
  await sql.begin(async (tx: Sql) => {
    await tx`delete from crossguns.player_of_year_comps`;
    if (ids.length) {
      await tx`
        insert into crossguns.player_of_year_comps (season_id)
        select s.season_id from crossguns.seasons s where s.season_id = any(${ids}::text[])
      `;
    }
  });
  return { success: true };
}
