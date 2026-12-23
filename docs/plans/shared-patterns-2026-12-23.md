# Shared patterns: review and plan

Status: **plan only** (review 2026-12-23). Nothing built.

This plan checks CrossGunsSnooker against every `jp-*` shared pattern in `cursor-sites-shared`, using the specs in `ui/`, `installable-app/`, `account/`, `supabase/`, `jp-logo/` and `feedback/`. The redirect stubs were left out: `admin.html`, `admin-league-seasons.html`, `admin-passcode.html`, `admin-passcodes.html`, `admin-season.html` and `knockout.html`. CrossGuns is the reference app for player accounts and non-player accounts, and since the 16 Dec work (`accounts-invites-and-feedback.md`, `menu-add-several-non-player-accounts.md`) it is close to complete.

## Where the app stands

| Pattern | State | Notes |
|---|---|---|
| Brief message | Done | Synced; loaded where it is used |
| Confirm dialog | Done | Synced; no `window.confirm` left (plan C, 16 Dec) |
| Working indicator | **Missing** | Saves and deletes show only button text ("Saving…", "Deleting…"); see item 1 |
| Contextual help | Done | **?** on every production page |
| Installable app | Done | Every production page has the manifest, theme colour and icon tags |
| User account | Done | Code dialog, links, preview, Change password, non-player invites with roles and notes |
| Shared Supabase | Mostly | `CLAUDE.md` is right, but `.cursorrules`, `README.md` and `docs/SUPABASE_SETUP.md` still say `supabase db push` is fine (item 2) |
| JP logo | Done, small gap | Not on `404.html` or `under-development.html`, which have no footer (item 3) |
| Feedback reports | Done | Same two pages have no report button (item 3) |

## Decisions for you

1. **Working indicator: which actions?** The proposal is every network write after a tap: result save, account and player admin saves and deletes, Player of the Year save, the Reports page save and delete, and the result-slip upload.
2. **404 and Under development pages:** give them the footer (with the JP logo) and the report button, as ierne-snooker's `404.html` has, or leave them bare? They are rarely seen; leaving them bare is fine.

## Plan

### 1. Working indicator (medium)

1. Add `CrossGunsSnooker` to `$workingTargets` in `cursor-sites-shared/scripts/sync-ui.ps1`, run it and commit in `cursor-sites-shared`.
2. Load `working-indicator.css` and `working-indicator.js` on every production page: edit `components/scripts.html` and the head first, then paste into the pages.
3. Wrap the actions from decision 1 in `WorkingIndicator.withWorking(...)`:
   - `fixtures.js:1481` (result save)
   - `admin-accounts.js:547` and `:639`
   - `player-of-year.js:221`
   - `feedback.js:407` and `:429`
   - the result-slip upload in `result-slip-upload.js`; its per-photo spinner can stay
   - the Add several saves on Manage Players and Manage Fixtures

   ierne-tennis, which already does this, is the model: `CLAUDE.md` there says "Wrap work over ~500 ms in `WorkingIndicator`".
4. Add both files to `SHELL` in `sw.js` and bump `CACHE` (currently `crossguns-shell-v16`).
5. Add a line to `CLAUDE.md` saying that work over about 500 ms goes in `WorkingIndicator`.

### 2. Old `db push` advice (small)

Since the shared project's migration history is global, the shared rule is never `supabase db push` (the `jp-shared-supabase` skill). `CLAUDE.md:56` says so, but these still say otherwise:

- `.cursorrules` lines 21 and 48: "apply via `supabase db push` or the `apply_migration` MCP tool". Change them to MCP `apply_migration` only, or delete `.cursorrules` now that `CLAUDE.md` holds everything.
- `README.md:94`: same wording.
- `docs/SUPABASE_SETUP.md` lines 92 and 229: same.
- `docs/SUPABASE_MULTI_SCHEMA_MIGRATIONS.md` proposes a platform repo that runs `db push`. Add a note at the top that it is an unbuilt proposal and that `jp-shared-supabase` is the current process.

### 3. 404 and Under development (small, only if decision 2 is yes)

Paste the standard footer from `components/footer.html` (with the JP logo) and the report button's scripts (`feedback-config.js`, `feedback-report.js` and the two stylesheets) into `404.html` and `under-development.html`, as ierne-snooker's `404.html` has them.

### 4. Housekeeping (small)

- `git status` shows `assets/css/confirm-dialog.css`, `assets/css/feedback-report.css`, `assets/icons/jpLogo-animated.svg` and `assets/js/components/feedback-report.js` as modified. Only their line endings differ from the shared copies. Commit them with the next sync, or restore them.
- `docs/plans/menu-add-several-non-player-accounts.md` still lists "the `USER_ACCOUNT.md` note in cursor-sites-shared" as to do. That spec now has its **Non-player accounts** section with CrossGuns as the reference, so mark it done.
- Add `docs/UI_BRIEF_MESSAGE.md`, a few lines linking to `cursor-sites-shared/ui/BRIEF_MESSAGE.md`, as `CONVENTIONS.md` asks. `docs/UI_CONTEXTUAL_HELP.md` already exists.

## Checked and fine

- The account checklist in `USER_ACCOUNT.md` is complete, including the non-player wording.
- Feedback reports match the spec, including edit, marks and attach on the Reports page, and the help catalog has every feedback key.
- `sw.js` precaches all the shared files.

## Test

On a phone, save a result with a slip photo. The working indicator should appear only when the save is slow, and the result dialog stays usable afterwards.
