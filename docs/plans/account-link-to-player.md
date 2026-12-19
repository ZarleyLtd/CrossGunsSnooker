# Admin: link an account to a player

Status: **built and merged** (PR #17, 19 Dec 2026). `crossguns-api` is deployed with `setAccountPlayer`. The four decisions below were taken as recommended. Still to do: the browser checks under *Check*.

## Why

An account gets its player only from the invite it registered with. After that, nothing changes `accounts.player_id`: the account handlers update `last_seen_at`, `password_hash`, `disabled_at`, `is_admin` and `is_approver`, and nothing else. So an admin can't:

- link a non-player account (made from a Non-player invite) to a player who has since joined the league;
- fix an account that was registered from the wrong player's invite;
- take the player off an account, for example an approver who has stopped playing.

Today the only fix is to disable and delete the account and send a new invite, which also changes the nickname and password. A hand-written SQL update skips the server's checks.

What a player link allows (see `requireResultEditor` in `crossguns-api/index.ts`): entering and changing results on that player's own matches for 24 hours after posting, the result slip photo, and breaks for the two players. Scores the player enters wait for approval. The link also puts the player's name on "Entered by". Roles (Admin, Approver) don't depend on the link.

## What the admin sees

In the account dialog on **Accounts** (`admin-accounts.html`, `#adminAcAccountModal`), a new button between **Make approver** and **Make reset code**:

- **Link to player** on an account with no player;
- **Change player** on an account that has one.

It is hidden on disabled accounts, like the role buttons.

Tapping it opens a small picker inside the dialog (not a second modal):

- a `<select>` with the players who have no account, built with the same rule as the New invite picker (`openPlayers`: not claimed, not `wo:`, which covers walkovers and winner-of placeholders);
- on an account that has a player, the account's own player first (selected) and a **Not a player** option;
- **Save** and **Cancel**.

Save asks for confirmation with `ConfirmDialog`:

| Change | Title | Message |
|---|---|---|
| none → player | Link *nickname* to *Player*? | They will be able to enter results for *Player*'s matches. Scores they enter wait for approval unless they are an admin or approver. |
| player → other player | Change *nickname* from *Old* to *New*? | They will enter results for *New*'s matches, not *Old*'s. Results already entered keep the name they were entered under. |
| player → none | Take *Old* off *nickname*? | They will no longer be able to enter results for *Old*'s matches. *Old* can then be invited again or linked to another account. |

If the player has unused register invites, the message adds: "*Player*'s unused invite will be cancelled."

After saving: reload the lists, show "*nickname* is now linked to *Player*." (or "… is no longer linked to a player.") in the dialog and as a flash message, and refresh the New invite picker. The player moves out of it, or the old player moves back in.

## Server

### S1. New admin action `setAccountPlayer`

In `supabase/functions/crossguns-api/accounts.ts`, next to `setAccountApprover`:

```
setAccountPlayer { accountId, playerId }   // playerId "" = not a player
→ { ok: true, playerId, playerName, cancelledInvites }
```

In one transaction:

1. Load the account (`select … for update`). Return 404 if it is missing, and 409 "Enable…/disabled" if it is disabled (we hide the button, but the server also refuses).
2. If `playerId` is the same as the current one, return `ok` without changing anything.
3. If `playerId` isn't empty, check it with the same rules as `invitablePlayer` (the player exists, isn't `wo:`, isn't a winner-of placeholder, and no other account has it). Reuse that helper (S2) rather than copying it.
4. `update crossguns.accounts set player_id = $playerId (or null), updated_at = now()`.
5. Cancel the new player's unused register invites (`update crossguns.invites set used_at = now() where purpose = 'register' and player_id = $playerId and used_at is null`). Without this, such an invite fails later with "That player already has an account". Return the count as `cancelledInvites`.
6. If the unique index `accounts_player_unique` turns up a race (Postgres error code `23505`), answer "That player already has an account." with status 409.

Sessions stay valid. `findSession` joins `accounts` on every request, so the new player applies to the account's very next request.

### S2. Share the player check

`invitablePlayer(sql, playerId, missing?)` is now called by both `issueInvite` and `setAccountPlayer` (inside the transaction). Winner-of placeholders already share the `wo:` prefix (`WINNER_OF_PREFIX`), so it needed no new rule. The optional `missing` argument gives the error for an empty choice.

### S3. Routing and docs

- `index.ts`: import `setAccountPlayer`. Add it to the admin-account action list (around line 1307), the `switch` (around line 2645) and the admin-only check (around line 2703), next to `setAccountApprover`.
- Add the action to the header comment in `index.ts` (around line 37).
- Add the action to the API contract in `docs/SUPABASE_SETUP.md`.
- Deploy: `supabase functions deploy crossguns-api --no-verify-jwt`.

No schema change: `accounts.player_id` is already nullable, with a unique constraint and a foreign key to `players`.

## Client

### C1. `admin-accounts.html`

- The new button `#adminAcLinkPlayer` (`data-help="accounts.player"`).
- A hidden picker block `#adminAcPlayerPick` under the actions: `<select id="adminAcLinkSelect">` plus Save and Cancel buttons, styled with the existing `admin-ac-btn` classes.
- Update the static hint text only if it mentions players.

### C2. `assets/js/pages/admin-accounts.js`

- `cacheEls`: the new elements. `bind`: the button opens the picker, Cancel closes it, Save calls `savePlayerLink`.
- Keep the last `getPlayers` result (`this.players`) when `load()` renders the invite picker, so the link picker needs no second request.
- `fillDialog`: set the button text (Link to player / Change player), hide it when `account.disabled`, and close the picker whenever the dialog is filled.
- `openPlayerPick(account)`: build the options (the account's own player first, then the open players in the same order as `renderPlayerPicker`, then Not a player when the account has one).
- `savePlayerLink()`: confirm (texts above), then `ApiClient.post('setAccountPlayer', { accountId, playerId })`, then `load()`, then the message. Errors go to `dialogMsg`, as `setApprover` does.
- To know whether to warn about a cancelled invite, look in `this.invites` (from `listInvites`) for an unused register invite with that player. That list returns `playerName` but not `playerId`. Either add `playerId` to `listInvites` (`i.player_id` is already selected) or compare names. Prefer adding `playerId`.
- The role text in `fillDialog` already switches between Player and No role from `account.playerName`, so it follows the change.

### C3. Help and cache

- `assets/js/utils/help-catalog.js`: `accounts.linkPlayer`, `accounts.linkSelect`, `accounts.linkSave` and `accounts.linkCancel` (`accounts.player` was already the New invite picker).
- `sw.js`: `help-catalog.js` is in the shell list, so the cache is bumped to `crossguns-shell-v15`.

### C4. The linked person's own device

Their cached account (`localStorage`, `player-session.js`) still shows the old player until the next page load, when `restore()` calls `whoAmI` and stores the new account. The server already uses the new link, so the worst case is a missing or extra score button until they reload. No change is needed.

## What doesn't change

- Results, breaks, handicaps and slips have no link to accounts. Past `result_entered_by` values are text and keep the name they were entered under.
- Roles: linking or unlinking doesn't touch `is_admin` or `is_approver`. An account with no role and no player can still connect and read.
- `inviteNote` (Not a player · for …) appears only when `player_id` is null, so it disappears once the account is linked.

## Decisions (taken as recommended, 19 Dec 2026)

1. **Unlink allowed?** Planned: yes (Not a player). The alternative is link and change only.
2. **Unused invites:** planned to cancel them automatically and say so in the confirm. The alternative is to refuse until the admin revokes the invite.
3. **Disabled accounts:** planned to hide the control. The alternative is to allow it, which would let an admin free a player without deleting the account.
4. **Who can do it:** admin only, like the other account actions. The Admin Mode PIN can also do it, as for `setAccountApprover`.

## Check

1. Link a non-player approver account to a player with no account. The dialog shows the player, the account list shows it, and that player leaves the New invite picker.
2. Signed in as that account (a plain player, not approver), the **V** button shows on that player's fixtures only. Entering a score is saved unapproved, with the player's name as "Entered by".
3. Change it to another player. The old player is back in the New invite picker.
4. Take the player off. Score buttons disappear after a reload, and the account shows No role (if it has none).
5. Try linking a player who already has an account by calling the API directly. Expect a 409 with "That player already has an account."
6. Link a player who has an unused invite. The invite disappears from Unused invites, and its code no longer registers.
7. `npm run verify`.
