# Menu tidy-up, "Add several" for players and fixtures, and non-player accounts

Status: **A and B built** (PR #10, not yet merged). **C built** (PR #11, stacked on #10); `crossguns-api` deployed with `addPlayers` and `addFixtures`. **D built** on branch `non-player-accounts`, stacked on #11; migration applied and `crossguns-api` deployed (all 16 Dec 2026). Still to do: the `USER_ACCOUNT.md` note in cursor-sites-shared.

Four pieces of work, each one PR:

- **A.** Menu: a divider above the admin items, the account entry last above it, and no Sign out item.
- **B.** Remove Bulk Load Players and Bulk Load Fixtures: the pages, their code and their menu items.
- **C.** Add several players on Manage Players, and Add several fixtures on Manage Fixtures, modelled on the Alex App (`../Alex`).
- **D.** Non-player accounts: an invite with no player, which may make an Approver or Admin account.

Order: A and B touch every page's nav, so do them together first. C needs B's removals only to avoid confusion. D is separate.

Decided with John on 16 Dec 2026:

- **Knockout rounds are picked by the number of players in the round**, not the number of matches: 7 players → Quarter Final, 9 players → Last 16. A line can therefore name a **bye** (`2, Joe Davis, Bye`), which counts as one player.
- **League fixtures take their group from the players.** Both players must be in the same group of that comp.
- **Unknown names are rejected.** If any line is wrong, nothing is added and the problems are listed (as in Alex). Players are added on Manage Players first.
- **Add several players makes players and starting handicaps only.** It doesn't put them in a comp or group.

## A. Menu

Order in `components/nav.html` and every page (no runtime includes, so the same markup goes into all pages with a nav):

| Before | After |
|---|---|
| Home … Rules | Home … Rules |
| Connect / *nickname* | Connect / *nickname* (last item above the divider) |
| Sign out | *(removed)* |
| Unlock Admin Mode | **divider**, then Unlock Admin Mode |
| Manage Comps, Manage Players, Manage Fixtures, Accounts | same |
| Reports (admin accounts) | same |
| Bulk Load Players, Bulk Load Fixtures | *(removed, see B)* |

- **A1. Divider.** As built: its own `<li class="nav-divider" aria-hidden="true">` before Unlock Admin Mode, not a border on that item, because `admin-mode.js` hides the Unlock `<li>` when an admin account is signed in. In `style.css` it is a short vertical rule in the desktop bar and a horizontal line in the phone menu (`.navbar_mobile_overlay` / `.navbar_mobile_sidebar`).
- **A2. Account entry last.** It is already directly above Unlock Admin Mode, so removing Sign out (A3) puts it last.
- **A3. Remove Sign out.** Remove the `<li>` with `.nav-account-signout`, its click branch in `player-session.js` (around line 640), its selectors in `style.css` (lines 27, 45, 49–50, 56, 59, 71–72, 75–76) and the help key `chrome.signOut`. The Sign out button in the Connected As dialog (`#player-account-signout`, help `sheet.signOut`) stays and is the only way to sign out.
- **A4.** Bump the `sw.js` shell cache name, because `style.css` and the pages change.

## B. Remove Bulk Load Players and Bulk Load Fixtures

Delete:

- `admin-bulk-players.html`, `admin-bulk-fixtures.html`
- `assets/js/pages/admin-bulk-players.js`, `assets/js/pages/admin-bulk-fixtures.js`
- `assets/js/utils/csv-parse.js` (used only by those two pages)

Update:

- The two nav `<li>`s in `components/nav.html` and every page.
- `assets/js/main.js`: the `AdminBulkFixturesPage` and `AdminBulkPlayersPage` routes.
- `assets/js/utils/help-catalog.js`: `admin-bulk-players`, `admin-bulk-fixtures`, `chrome.navBulkPlayers`, `chrome.navBulkFixtures`, `adminBulk.*`, `adminBulkFx.*`.
- `PROJECT_MAP.md` and `sitemap.xml`, if they list the pages.
- Keep `utils/player-slug.js`: `admin-player.js` uses it.

The server has no bulk endpoints (the pages called `upsertPlayer`, `upsertHandicap`, `upsertSeasonPlayer` and `upsertFixture` one row at a time), so nothing is removed there. Finish with a `grep -ri bulk` across the repo, ignoring `node_modules`.

## C. Add several

The model is Alex: an **Add several** button next to the Add button opens a dialog with a textarea. One line per item. Submitting makes **one** API call that checks every line and adds all of them in one transaction, or adds nothing and lists the problems (`../Alex/assets/js/pages/players.js` `openBulk`, `../Alex/assets/js/pages/competitions.js` `openPasteFixtures`, and `bulkAddPlayers` / `bulkAddFixtures` on its server). Lines are split on a comma, or on a tab when the line has one, so a copy from a spreadsheet works. Blank lines are ignored.

CrossGuns' dialogs are native `<dialog>` elements in the page (like `#admin-fixture-dialog`). Use the same, styled like the existing fixture dialog, with the dialog's own message line for errors.

**As built (16 Dec 2026):**

- After it closes, the result goes in the page's own message line ("3 players added. Already in the list, so skipped: Joe Davis.", "5 fixtures added: round 1 as Quarter Final (3 matches, 1 bye); round 2 as Semi Final (2 matches)."), not a `BriefMessage`, which these pages don't load.
- All problems are listed at once, in line order.
- Tested:
  - The server handlers, taken out of `index.ts` and run in Node against a fake database (18 checks).
  - Both dialogs in headless Edge with the API stubbed, at desktop and phone width.
  - The deployed function refuses both actions without admin.
  - Not yet tested: an add against the live database.

### C1. Manage Players: Add several

- `admin-players.html`: an **Add several** button beside **+ Add Player** in `.admin-toolbar`, and a dialog `#admin-players-bulk-dialog`:
  - **Players, one per line** (textarea), with the hint *Name, or name and starting handicap: `Joe Davis, 25`. Names already in the list are skipped.*
  - **Handicaps from** (date), default the start date of the current comp (`seasons.starts_on` of the `is_current` row), else today. It is the effective date for every handicap given. Shown always; ignored when no line has a handicap.
  - **Add them** / **Cancel**.
- `assets/js/pages/admin-players.js`: parse lines into `{ name, handicap }`. The name is collapsed to single spaces and trimmed. The handicap is optional, and when given must be a whole number (negatives allowed if `upsertHandicap` allows them; follow its rule). Report bad lines by line number before calling the server. Then post `addPlayers` and reload the list.
- Server `addPlayers` (admin only, like `upsertPlayer`) in `supabase/functions/crossguns-api/index.ts`, with data `{ rows: [{ name, handicap? }], effectiveDate }`:
  - At most 200 rows. Names that repeat in the paste (case-insensitive) count once; if they give different handicaps, that's an error.
  - Names already in `crossguns.players` (case-insensitive) are **skipped** and returned in `skipped`; their handicaps aren't touched.
  - `player_id` is made from the name the same way `PlayerSlug.slugify` does on the client, with `-2`, `-3` … when the id is already taken.
  - In one transaction: insert the players (`active = true`), then a `handicaps` row for each one that has a handicap.
  - Returns `{ added: [names], skipped: [names] }`. The page shows *"5 added, 2 already there"*.
- Help keys `adminPlayers.bulk`, `adminPlayers.bulkLines`, `adminPlayers.bulkDate`.

### C2. Manage Fixtures: Add several

- `admin-fixtures.html`: an **Add several** button beside **+ Add Fixture**, for the selected comp, and a dialog `#admin-fixtures-bulk-dialog`:
  - The hint depends on the comp type. **League:** *One match per line: week, player, opponent (`3, Joe Davis, Steve Davis`). Each fixture goes in the group both players are in.* **Knockout:** *One match per line: round, player, opponent (`1, Joe Davis, Steve Davis`). Write Bye for a player with no match (`1, Jimmy White, Bye`). The number of players in a round decides which round it is: 2 is the Final, 3–4 a Semi Final, 5–8 a Quarter Final, 9–16 Last 16, 17–32 Last 32.*
  - **Best of** (default 3, odd, 1–9), applied to every line.
  - The textarea, then **Add fixtures** / **Cancel**, and the line *If any line is wrong, nothing is added and the problems are listed.*
- Parse and check on the client, in `assets/js/pages/admin-fixtures.js`, which already holds the comp's players with their groups (`seasonPlayers`), its fixtures, the group display order and `KnockoutRounds`. Check every line, and list all the problems with line numbers:
  - Three cells. The first is a whole number of at least 1.
  - Each name matches **a player in this comp** (case-insensitive, by `playerName`). An unknown name, a name that matches two players, or a player not in the comp is an error. Winner-of entries (`wo:` ids) can't be named.
  - The two players are different.
  - **League comp:** both players are in the same group, which becomes `leagueId`. `roundLabel` is the week, and `sortOrder` uses the existing `leagueSortOrder(leagueId, week)`. Bye isn't allowed. A pairing that already exists in that week is an error (the database's `fixtures_unique_pairing` would refuse it).
  - **Knockout comp:** group the lines by round number. In each round, players = 2 × matches + byes, and no player appears twice. The round is the smallest stage whose size (2 × its match count) holds that many players: 2 → Final, 3–4 → Semi Final, 5–8 → Quarter Final, 9–16 → Last 16, 17–32 → Last 32. More than 32 is an error. Higher round numbers must give later stages, and the stage must not already have fixtures in this comp. Matches are numbered 1, 2, 3 … in paste order, giving codes such as `QF1` from `KnockoutRounds.codeForStageMatch` and `sortOrder` from `KnockoutRounds.sortOrderFor`. A **bye line makes no fixture** (fixtures need two players, and CrossGuns has no bye fixtures). The player just appears in the next round, which is added later with **+ Add Fixture** and its "Winner of" choices.
- Server `addFixtures` (admin only, like `upsertFixture`), with data `{ seasonId, fixtures: [{ stage, leagueId?, roundLabel, sortOrder, playerAId, playerBId, bestOf }] }`. At most 300. It checks again that the comp exists, the stage suits the comp type, the players exist and differ, `bestOf` is valid, and that no knockout round code is already used in the comp. Then it inserts them all in one transaction; on a duplicate it rolls back and says which line. Returns `{ created }`.
- Help keys `adminFx.bulk`, `adminFx.bulkLines`, `adminFx.bulkBestOf`.
- Later knockout rounds whose players are not known yet ("Winner of QF1") stay with **+ Add Fixture**. Add several needs real names.

### C3. Shared

- Deploy `crossguns-api` (`supabase functions deploy crossguns-api --no-verify-jwt`) and add both actions to the admin action list near `"upsertPlayer"` in `index.ts` (around line 1284).
- Document `addPlayers` and `addFixtures` in `docs/SUPABASE_SETUP.md` (API contract).
- Bump the `sw.js` cache if a shell asset changes.

## D. Non-player accounts

Today every account belongs to a player: `crossguns.accounts.player_id` is `NOT NULL` with a unique index, and several queries inner-join `players`. A non-player account has no player. It may be an **Approver** or an **Admin**, or neither.

**As built (16 Dec 2026):**

- Migration `20261216131918_crossguns_non_player_accounts.sql` is applied. The role check allows null.
- `crossguns-api` is deployed. It still works with the client on `main`, which never makes a non-player invite. The client on `main` would drop a stored account that has no player, so non-player accounts need this branch merged.
- The Accounts page:
  - The picker has **Non-player**, and choosing it shows **Role** (None, Approver, Admin) and **Note (who it is for)**.
  - The note is stored as the invite's `label`, as typed, with no default. It shows on the unused invite ("Invite for Finbar (Approver)"), and once the invite is used, on the account ("Not a player · for Finbar", from `listAccounts` `inviteNote`).
  - Lists and dialogs say **Not a player**.
  - The "Player accounts" heading is now **Accounts**.
- The invite message has a non-player wording for each role.
- Register's old "You are" picker is gone, along with the `register` request's `playerId`.
- Tested:
  - The Accounts page, Register preview, sign-in, nav, account dialog and stored-session read-back, in headless Edge with the API stubbed.
  - The database paths in a rolled-back transaction: accounts with no player, the left join, and the role check.
  - The live function: preview, connect and whoAmI still answer as before; `npm run verify` passes.
  - Not yet tested: a real non-player invite and registration.

### D1. Migration `crossguns_non_player_accounts`

The `jp-shared-supabase` way: `supabase migration new`, apply with MCP `apply_migration` on `yzyipxvlsoxfphwobfkb`, check with `execute_sql`, rename the local file to the recorded version. Never `db push`.

```sql
alter table crossguns.accounts alter column player_id drop not null;
-- accounts_player_unique stays: a unique index allows many nulls.
alter table crossguns.invites add column grant_role text
  check (grant_role in ('approver', 'admin'));
```

A **register** invite with `player_id is null` now means a non-player invite. (Checked 16 Dec 2026: no unused invite lacks a player, so no old invite is caught by this.) `grant_role` is the role the new account gets when it registers.

### D2. Server (`supabase/functions/crossguns-api/accounts.ts`, `index.ts`)

- `issueInvite`: accept `nonPlayer: true` with an optional `role` of `approver` or `admin`; then no player is needed. A player invite stays as now (a role on a player invite is out of scope). The invite's label names the role: *"Non-player account (Approver)"*.
- `previewInvite`: return `nonPlayer: true` and `role` for such an invite, so Register can say *"You are registering a non-player account (Approver)."*
- Register: a non-player invite inserts `player_id = null` and sets `is_admin` / `is_approver` from `grant_role`. Remove the old fallback where Register sent a `playerId` for an invite without a player; that case now means non-player.
- `join crossguns.players` → `left join` at accounts.ts lines 153, 312 and 606, so non-player accounts can sign in, are found by `whoAmI`, and appear in the account list. `playerId` comes back as `""` and `playerName` as `""`.
- Results:
  - `requireResultEditor`: an approver or admin with no player is already let through; a plain non-player account fails the "your own matches" check, which is right.
  - `resultEnteredByLabel`: with no player, use the account's nickname rather than "Admin" (today `!editorPlayerId` returns "Admin").
  - `resultApprovedByLabel`: likewise, use the nickname when there is no player.
- Delete account: the "frees the player" wording applies only when there is a player.
- Feedback reports (`feedback.ts`) use `account_id` and `reporter_handle`, not the player, so nothing changes there. Check while testing.

### D3. Client

- `assets/js/utils/player-session.js`:
  - `restore()` drops a stored account without `playerId` (line 33). Keep it when `handle` is present.
  - The nav chip and account dialog show the nickname alone when there is no player (they already add the player name only when present). Add the role, e.g. *"jp · Approver"*, if that helps.
  - Register: show the non-player wording from the preview. The "You are" picker for invites without a player goes.
- `admin-accounts.html` / `assets/js/pages/admin-accounts.js`:
  - The invite player picker gets a first choice **No player (non-player account)**. Choosing it shows a **Role** select (*None*, *Approver*, *Admin*).
  - The code dialog and message: title *"Invite for a non-player account"*, and a greeting without a player name (`CodeDialog.inviteMessage` with no `playerName`).
  - The account list shows *"Non-player"* in place of the player name. The existing Admin and Approver toggles work as before.
- Help keys for the new picker choice and the Role select.
- Update `CLAUDE.md` ("Each invite names its player") and, since the pattern is shared, note non-player accounts in `cursor-sites-shared/account/USER_ACCOUNT.md` (that repo, its own PR).

## Testing

- **A/B:** every page's menu on desktop and phone: divider, order, no Sign out, no Bulk items. Sign out still works from the Connected As dialog. The deleted pages give the 404 page.
- **C1:** names only; names with handicaps; a name already there (skipped); a repeated name; a bad handicap (nothing added). The handicaps appear on `handicaps.html` from the chosen date.
- **C2 league:** a week of fixtures across two groups; players in different groups (error); an unknown name (error, nothing added); a repeated pairing.
- **C2 knockout:** 3 matches + 1 bye (7 players) → `QF1`–`QF3`; 4 matches + 1 bye (9 players) → `L16-1`–`L16-4`; round 1 → QF then round 2 → SF on one paste; round 2 not later than round 1 (error); a stage that already has fixtures (error). The bracket on `index.html` and `knockout.html` shows them.
- **D:** non-player invite with each role → register → sign in → the nav chip, the account dialog, approving a result (approver), admin pages (admin), sending a feedback report (admin). A plain non-player account can't post a result. Disable and delete a non-player account. Existing player accounts still sign in.
- `npm run verify` against the deployed function.
