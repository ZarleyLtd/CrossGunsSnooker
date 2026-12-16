# Accounts up to date with the spec, feedback reports, and confirm dialog

Status: **C merged** (PR #2, 16 Dec 2026). **A merged** (PR #3, 16 Dec 2026; the picker fix and service-worker revalidation in PR #4); phone test (A8) still to do. **B built** on branch `feedback-reports` (16 Dec 2026): table, bucket and server deployed, client not yet merged, phone test (B11) still to do.

Three pieces of work:

- **A.** Bring player accounts up to `cursor-sites-shared/account/USER_ACCOUNT.md`, including **Change password**, which the shared plan `cursor-sites-shared/docs/plans/account-change-password.md` adds to the pattern. Otherwise the gap is mainly in sending invites and reset codes.
- **B.** Add feedback reports (`cursor-sites-shared/feedback/FEEDBACK_REPORT.md`), ported from ierne-snooker, which has the same account shape.
- **C.** Replace the browser's confirm boxes with the shared confirm dialog (`jp-confirm-dialog`).

Decided with John on 15 Dec 2026:

- A registration invite is **tied to a player**. The admin picks the player when making it, and Register no longer has a "You are" picker.
- Only **admin accounts** may send feedback reports. The Admin Mode PIN can't, because it isn't an account.
- Players can **change their own password** while signed in (A6), and the shared pattern gains it too. Changing it **signs out their other devices**.
- People see **Nickname**, never "Handle" (A5). The shared pattern now says nickname too.
- All `window.confirm` calls move to the **shared confirm dialog** (C).

## Review: where CrossGuns stands against the spec

| Spec item | CrossGuns now | Verdict |
|---|---|---|
| Guests can view | All public pages work with no token | OK |
| Connect: handle + password | `player-session.js` Connect dialog | OK |
| Register: invite + handle + password + domain pick | Code, handle, password ×2, "You are" picker of unclaimed players | Works; changes under A2 |
| Reset: handle + code + new password, then Connect | Works, but after the reset it opens Connect again instead of connecting | Small gap (A4) |
| Token and account in `localStorage`, restored with `whoAmI` | `crossgunsSessionToken` / `crossgunsSessionAccount`, `restore()` | OK |
| Sign out clears local state and tells the server | `signOut` → server revokes the session | OK |
| Change event | `crossguns-player-session-changed` | OK |
| Nav chip | Connect / handle · player / Sign out | OK, though the handle isn't a button that opens account options (A6) |
| Change password while signed in (being added to the pattern) | None: a player needs an admin's reset code | **Missing** (A6) |
| Vocabulary | "Connect", "Handle", "Register", "Reset password" | **Handle → Nickname** (the pattern now says nickname; A5). Connect's "register **Here**" link and the "Forgot password" button wording should match the message templates (A5) |
| Server: separate invite and reset codes, one-time, expiring, hashed | `crossguns.invites` with `purpose`, SHA-256, claimed with `for update`; 30 days for invites, 24 hours for resets | OK |
| Server: reset checks the handle, gives the same error either way, ends other sessions | Yes | OK |
| Server: rate-limited invite **preview** with no sign-in | None | **Missing** (A1) |
| **Code dialog** (large code, Share message / Copy message, Copy code, link + Copy link, expiry, "shown only now", Done) | An inline box on `admin-accounts.html` with Copy and Share. Share sends only "Registration code: XXXX", with the title **"ierne snooker"** (a copy-paste bug) | **Missing** (A3) |
| **Message templates** (invite and reset) | None | **Missing** (A3) |
| **Links** `?invite=` / `?reset=&handle=` filling in the forms, taken out of the address | None | **Missing** (A4) |
| "You are connected as *x* on this device…" warning | None | **Missing** (A4) |
| Confirm before making a reset code | None. Other admin actions use `window.confirm` (13 places) | Gap (C5, after C brings in the confirm dialog) |
| Help keys for Connect / Register / Reset | `sheet.*` and `accounts.*` exist | OK; new keys under A7 |
| Admin Mode kept apart from Connect | Separate dialogs; an admin account also unlocks admin tools | OK |

ierne-snooker has the same gaps, so this work can be copied there afterwards.

## A. Accounts

**Built 16 Dec 2026** (A1–A7 and C5). Notes:

- Migration `20261216003114_crossguns_invites_player.sql` applied; `crossguns-api` deployed with `previewInvite`, `changePassword`, invites tied to a player, and "nickname" in every error. Until the client is merged, the live Accounts page can't make invites (the server wants a player).
- The picker for invites without a player stays as a fallback, though none exist (the only old invite is used).
- Brief messages were hidden behind modal dialogs too (the code dialog's "Copied"). The shared `brief-message.js` now mounts inside the topmost modal `<dialog>`, like the confirm dialog (cursor-sites-shared branch `brief-message-in-modal`). Only CrossGuns has the new copy so far.
- `code-dialog.js` is admin-only, so it isn't in the `sw.js` shell list; the cache is `crossguns-shell-v5`.
- Messages say "tap Menu, then Connect", because Connect is inside the menu on phones.
- Tested headless with a fake API: invite and reset links, the invite preview (named, old-style and bad codes), the "connected as" warnings, password mismatch, reset then connect, the account dialog, Change password (wrong and right), Switch account, and the code dialog. Also the real home page with a made-up invite link against the live server.

### A1. Server: invites tied to a player, and a preview

Migration `crossguns_invites_player` (the `jp-shared-supabase` way: `supabase migration new`, MCP `apply_migration` on `yzyipxvlsoxfphwobfkb`, check with `execute_sql`, rename the local file to the recorded version; never `db push`):

```sql
alter table crossguns.invites
  add column if not exists player_id text null
    references crossguns.players (player_id) on update cascade on delete cascade;
comment on column crossguns.invites.player_id is
  'For purpose = register: the player this invite registers. Null only on invites made before Dec 2026.';
```

`supabase/functions/crossguns-api/accounts.ts`:

- `issueInvite` (register): requires `playerId`. Refuse a walkover (`wo:` prefix), an unknown player, or one that already has an account ("That player already has an account."). Revoke any other unused register invite for the same player, so there is only ever one live link per player. Return `playerName` with the code.
- New `previewInvite(sql, req, { inviteCode })`: no sign-in, rate-limited per IP, like `connect`. It returns `{ purpose: 'register', playerName, expiresAt }`, or "Registration code is invalid, used, or expired". If the player has an account by now, it says "That player already has an account. Connect instead."
- `registerAccount`: take the player from the invite. Ignore a `playerId` from the client when the invite has one, and keep accepting it only for old invites with a null `player_id`, which keep the picker until they expire.
- `listInvites`: also return the invite's player name, so the list shows "Registration · Karl Smith".
- `index.ts`: add `previewInvite` to `PUBLIC_POST_ACTIONS` and `dispatchAccount`, and to the API notes at the top of the file and in `docs/SUPABASE_SETUP.md`.

### A2. Admin: make an invite for a player

`admin-accounts.html` / `assets/js/pages/admin-accounts.js`:

- Replace the "Note" field with a **Player** picker listing players without an account (from `getPlayers`, which already returns `claimed`). Keep the note as optional and secondary, or drop it. The button stays **Issue code**.
- The unused-codes list shows the player's name; Revoke is unchanged.
- Fix the share title "ierne snooker", which goes away with A3 in any case.

### A3. Code dialog and messages (copy Alex's `code-dialog.js`, retargeted)

New `assets/js/components/code-dialog.js` (`CodeDialog`), built on the site's `admin-unlock-dialog` `<dialog>` look:

- The title names the person ("Invite for Karl Smith", "Reset code for karl"), with a one-line intro.
- The code in a large box (keep `.account-code`).
- **Share invite** / **Share code** (primary), which sends the whole message with `navigator.share({ text })`. Where there is no share sheet the button says **Copy message**. `AbortError` does nothing; any other failure copies instead.
- **Copy code**; "Link (fills in the code):" with a read-only field and **Copy link**.
- "Works once, until *date time*. It is shown only now: if it is lost, make a new one."
- **Done**.
- Copy feedback uses the existing `BriefMessage` ("Copied", "Message copied", "Select it and copy").

Links point at `index.html` (one tenant): `CodeDialog.inviteLink(code)` → `index.html?invite=<code>`, `CodeDialog.resetLink(code, handle)` → `index.html?reset=<code>&handle=<handle>`, built with `URL` relative to the site root, so they work on GitHub Pages and locally.

Messages (templates from the spec, with `{App}` = CrossGuns, `{about}` = "the CrossGuns Snooker League site", and no "Already have an account?" paragraph, because there is one tenant):

```text
You're invited to join the CrossGuns Snooker League site as the player Karl Smith, where you can enter your own match scores and breaks.

1. Open this link: <link>
2. Choose a nickname and a password, then tap Register.

If the invite code isn't filled in for you, tap Connect, then "Register with an invite code", and enter: <code>

The code works once, until <expiry>.
```

```text
Here is how to choose a new password for your CrossGuns account, karl.

1. Open this link: <link>
2. Choose a new password, then tap Reset.

If your nickname and the reset code aren't filled in for you, tap Connect, then "Forgot password?", and enter your nickname (karl), this code and a new password: <code>

The code works once, until <expiry>.
```

Admin flow: **Issue code** → `CodeDialog.show(...)` with the invite message. In the account dialog, **Reset password** first asks for confirmation ("Make a reset code for karl? You send them a link that opens Reset password with their nickname and the code filled in. It works for 24 hours.") → `issueInvite` → `CodeDialog.show(...)` with the reset message. The inline `adminAcCodeBox` / `adminAcResetBox` boxes and `codeBlock()` go.

The confirmation uses `ConfirmDialog` (section C, item C5).

### A4. Opening a link fills in the form

`assets/js/utils/player-session.js`, after `init()`:

- New `openCodeFromLink()`: read `invite`, `reset` and `handle` from the address, then take them out with `history.replaceState`.
- **Invite** → `openRegister(code)`: code filled in, preview called at once. The preview line under the code says "You are registering as **Karl Smith**." (or the server's error). Focus the nickname field. If someone is connected on this device, say: "You are connected as *x* on this device; registering connects you as the new account instead."
- **Reset** → `openReset({ code, handle })`: both filled in, new password focused, with the same warning if a different nickname is connected.
- After a successful reset, call `connect` with the new password and store the session (as Alex does), instead of reopening Connect. Add a **Type the new password again** box, as Register already has.
- Register also previews when the code field loses focus or reaches 8 characters, so a typed code shows the player too.

### A5. Form wording matches the messages

- **Handle → Nickname** everywhere people read it (decided 15 Dec 2026; the shared pattern now says nickname): the Connect, Register and Reset labels, the nav chip, `admin-accounts.html` and `admin-accounts.js`, server error texts in `accounts.ts` ("Handle or password is wrong" → "Nickname or password is wrong", "That handle is already taken", "Handle must be 3 to 20…", "Handle and reset code are required", …), help texts in `help-catalog.js`, and the README. Code names, the `handle` column, API fields and the `?handle=` link parameter stay as they are.

- Connect: replace "register **Here**" with a link button **Register with an invite code**. Rename the **Forgot password** button to **Forgot password?**.
- Register: drop the "You are" picker (the player comes from the invite). Keep it only if the preview says the invite has no player (old invites). Update the intro: "An admin sends you an invite. Choose a nickname and password."
- Reset: rename the submit button **Update password** → **Reset**, as the message says.

### A6. Account dialog and Change password

This follows the shared plan `cursor-sites-shared/docs/plans/account-change-password.md`, which adds Change password to the pattern. Build that plan's item 1 (spec and skill) first, so this matches it. Alex is the reference (`openChangePassword` and the account menu in `assets/js/utils/account-session.js`).

**Server** (`accounts.ts`, `index.ts`):

- New `changePassword(sql, req, sessionToken, { currentPassword, newPassword })`:
  - It needs a session (`findSession`); without one: "Session expired. Connect again."
  - It is rate-limited per IP and per account (`chpw:`), like `connect`.
  - A wrong current password gives "Current password is wrong" (403).
  - The new password goes through `validatePassword` and is stored with bcrypt.
  - In one transaction, it updates `password_hash` and revokes the account's other sessions (`id <> session_id`), keeping this one.
- Route it with the other session actions. It reads the session token itself, as `signOut` and `whoAmI` do, so it goes in `PUBLIC_POST_ACTIONS` → `dispatchAccount`. Add it to the API notes and `docs/SUPABASE_SETUP.md`.

**Client** (`player-session.js`, `components/nav.html` and every page):

- The signed-in chip (`.nav-account-who`) becomes a button that opens an **account dialog** titled "Connected as *nickname*", showing the player's name, with **Change password**, **Switch account** (sign out, then Connect) and **Sign out**. Keep the nav's own Sign out link if it fits on phones; otherwise the dialog is the only place for it.
- **Change password** dialog (same `admin-unlock-dialog` look):
  - Fields: **Current password** (`current-password`), **New password** and **Type the new password again** (both `new-password`).
  - Submit: **Change**.
  - On success: close, then a brief message "Password changed".
  - If the new passwords differ: "The two passwords don't match. Type the same password in both boxes."
- A Change password option for the Admin Mode PIN is out of scope: the PIN isn't an account.

### A7. Help, docs, cache

- Help keys: `sheet.invitePreview` (who the invite is for), `accounts.player` (player picker), `accounts.codeDialog`, `accounts.shareMessage`, `accounts.copyLink`, `sheet.accountMenu`, `sheet.changePassword`, `sheet.currentPassword`, `sheet.switchAccount`; update `accounts.issue`, `accounts.reset` and `sheet.playerPick`. (This app's account keys are `sheet.*`, not the spec's `account.*`; keep the app's prefix.)
- README: replace the old passcode description with accounts.
- `sw.js`: add `code-dialog.js` and bump the cache (`v4` → `v5`; C took `v4`).

### A8. Test

`npm run verify`. Then, on a phone against the deployed function:

1. Issue an invite for a player, Share it to yourself, open the link as a guest: Register opens with the code and "You are registering as …", the address has no `?invite`. Register. The invite drops out of the list.
2. Open the same link again: "invalid, used, or expired".
3. Issue a reset for that account, open the link while connected as someone else: the warning shows. Reset connects you as the right account, and the old device's session is ended.
4. Desktop browser: the button says **Copy message** and copies the whole message.
5. Connect on two browsers. In one, open the account dialog → **Change password**. A wrong current password is refused; a right one changes it. That browser stays connected, and the other has to Connect again on its next load, with the new password.

## B. Feedback reports (port from ierne-snooker)

ierne-snooker's port uses the same `accounts.ts` shape (`readPlayerSession`, `PlayerActor`, `isAdmin`), so most of it copies across with `ierne_snooker` → `crossguns` and `ierne` → `crossguns` renamed.

1. **Table and bucket.** Template `cursor-sites-shared/feedback/server/feedback-reports.sql`, compared with ierne's `20261209205904_ierne_snooker_feedback_reports.sql`: `crossguns.feedback_reports` (account → `crossguns.accounts`, no tenant), private bucket `crossguns-feedback`. Migration `crossguns_feedback_reports`, applied the `jp-shared-supabase` way.
2. **Server.** Copy `ierne-snooker/supabase/functions/ierne-api/feedback.ts` to `supabase/functions/crossguns-api/feedback.ts`, retargeted to the schema, the bucket and this function's storage client (the result-slip code already has one). `mayReport()` = `actor.isAdmin`. Route `submitFeedback`, `listFeedback`, `getFeedback`, `setFeedbackStatus`, `editFeedback` and `deleteFeedback` in `index.ts`; they check the session themselves, as in ierne. Document them in the API notes. Deploy with `supabase functions deploy crossguns-api --no-verify-jwt`.
3. **Client files.** Add `'CrossGunsSnooker'` to `$feedbackTargets` in `cursor-sites-shared/scripts/sync-ui.ps1`, run it, and commit that change in cursor-sites-shared. This brings in `feedback-report.js`, `feedback-report.css` and `vendor/modern-screenshot.js`; never edit those copies here.
4. **Config.** `assets/js/config/feedback-config.js`, copied from ierne: `cachePrefix: 'crossguns-shell-'`, `accountEvent: 'crossguns-player-session-changed'`, `canReport` = signed in and `account.isAdmin`, `submit` → `ApiClient.post('submitFeedback', …)`, `reportsUrl` → `feedback.html`, `ui` mapped onto `admin-unlock-dialog` classes with a `crossguns-fb__*` prefix.
5. **Load on every page** (update `components/scripts.html` and the head first, then paste into every `.html`): `assets/css/feedback-report.css` and `assets/css/feedback.css` in the head; `feedback-config.js` after `app-config.js` and `player-session.js`, before `components/feedback-report.js`.
6. **Theme.** `assets/css/feedback.css` (from ierne's): `--feedback-fab-*` and `--feedback-accent` in CrossGuns colours. Line the button up with the footer's back-to-top button.
7. **Reports page.** `feedback.html` + `assets/js/pages/feedback.js`, from ierne's (which already has editing, pens on pictures and Attach a picture). Add it to the admin-only part of the nav in `components/nav.html` and every page. Register the page in `main.js`.
8. **Help.** `chrome.feedback`, `feedback.*` (including `feedback.mark`, `feedback.edit`, `feedback.markSent`) and a page entry in `help-catalog.js`; copy ierne's wording.
9. **Service worker.** Add the new files to the shell list, and bump the cache past whatever A left it at.
10. **Docs.** A **Feedback reports** section in this `CLAUDE.md` (table, project ref, bucket, no tenant, page → files, who may report), a *Page to files* table in `PROJECT_MAP.md` (it has none yet; the review skill needs it), and `.feedback/` in `.gitignore`.
11. **Test** on a phone: the button shows only when connected as an admin account; the screenshot matches the screen (including the sideways-scrolling knockout bracket and the sticky header); a report sends, appears on `feedback.html`, and its pictures open. Then delete the test report.

## C. Confirm dialog (replace the browser's confirm boxes)

**Built 16 Dec 2026**, with these differences from the steps below:

- The shared `confirm-dialog.js` was fixed first. It now mounts inside the topmost open modal `<dialog>`, as the feedback button does. Before that, an overlay in `<body>` sat behind a `showModal()` dialog and couldn't be tapped, which a headless Edge test showed. This affected the score dialog (`fixtures.js`) and the fixture dialog (`admin-fixtures.js`). BGS, ierne-tennis, ZarleyBooks and Alex were synced the same day (branch `sync-confirm-dialog` in each). ierne-tennis still closes its dialogs before asking, which still works but is no longer needed.
- CSS: `@import url('confirm-dialog.css')` in `style.css`, the same as jp-logo and contextual-help, rather than a `<link>` on every page. The theme is set on `.confirm-dialog` (near-black, or the site red for destructive actions), because the shared file declares its variables there.
- JS: loaded only on the 10 pages that ask (`admin-accounts`, `admin-competitions`, `admin-fixtures`, `admin-player`, and every page that loads `fixtures.js`), right after `player-session.js`, as `brief-message.js` is.
- `admin-league-seasons.js` and `admin-season.js` were converted too, but no page loads them: both pages redirect to `admin-competitions.html`. They are dead code.
- Cache `crossguns-shell-v4`. A7 bumps it again to `v5`.

Still to check on a phone: each dialog asks, and Cancel, a tap outside and the action button do the right thing. In particular, clearing a result (0–0 on a scored fixture) asks on top of the score dialog, which stays open after Cancel.

The `jp-confirm-dialog` pattern (spec `cursor-sites-shared/ui/CONFIRM_DIALOG.md`): an in-page Yes/No overlay in the app's own style instead of `window.confirm`. The browser's box looks out of place and can sit behind an open `<dialog>`. `fixtures.js` works around that today by closing its dialog first.

1. **Sync the files.** Add `'CrossGunsSnooker'` to `$confirmTargets` in `cursor-sites-shared/scripts/sync-ui.ps1`, run it, and commit that change in cursor-sites-shared. This brings in `assets/js/utils/confirm-dialog.js` and `assets/css/confirm-dialog.css`; never edit those copies here.
2. **Load on every page** (update `components/` first, then every `.html`): the CSS in the head, and the JS with the other `utils/`, before the page modules.
3. **Theme** in `assets/css/style.css`: `--confirm-bg`, `--confirm-danger-bg`, `--confirm-ok-color`, `--confirm-danger-ok-color`, `--confirm-radius`, in CrossGuns colours.
4. **Replace all 13 calls** with `ConfirmDialog.show({ title, message, confirmLabel, danger })` (a Promise of true/false). Give each a plain title and an action word for the button, not "OK":

   | File | Line | Asks | Button | `danger` |
   |---|---|---|---|---|
   | `admin-accounts.js` | 323 | Make / remove admin | Make admin / Remove admin | removing |
   | `admin-accounts.js` | 352 | Make / remove approver | Make approver / Remove approver | removing |
   | `admin-accounts.js` | 393 | Disable account | Disable | yes |
   | `admin-competitions.js` | 379, 1132 | (read the text) | (an action word) | if it deletes |
   | `admin-competitions.js` | 1227 | Remove group from comp | Remove | yes |
   | `admin-fixtures.js` | 878 | Delete fixture | Delete | yes |
   | `admin-league-seasons.js` | 684 | (read the text) | (an action word) | if it deletes |
   | `admin-league-seasons.js` | 779 | Remove group from season | Remove | yes |
   | `admin-player.js` | 354 | Delete player | Delete | yes |
   | `admin-player.js` | 399 | Delete handicap row | Delete | yes |
   | `admin-season.js` | 407 | Remove group from season | Remove | yes |
   | `fixtures.js` | 734 | Clear the result | Clear | yes |

   In `fixtures.js`, drop the close-then-reopen workaround (lines 726–734): the overlay sits above an open `<dialog>`. Check that on a phone.
5. **New confirm** for A3: before making a reset code ("Make a reset code for *karl*? You send them a link that opens Reset password with their nickname and the code filled in. It works for 24 hours.", button **Make reset code**).
6. **Help:** the message carries `data-help="sheet.confirm"`; add that key to `help-catalog.js` if it isn't there.
7. **Service worker:** add both files to the shell list and bump the cache to `v4`.
8. **Check** there's no `window.confirm` or bare `confirm(` left in `assets/js` (the synced files aside).

## Order and branches

1. **Branch `confirm-dialog`:** C1 → C8 (except C5). It's small and independent, and A3 needs `ConfirmDialog`.
2. **Shared plan first:** item 1 of `cursor-sites-shared/docs/plans/account-change-password.md` (spec and skill), so A6 builds what the pattern says.
3. **Branch `accounts-invite-links`:** A1 → A8, plus C5. Server first (migration, `changePassword`, deploy, `npm run verify`), then client.
4. **Branch `feedback-reports`:** B1 → B11. It doesn't depend on A, but all three touch `sw.js` and every page's head and script tags, so do them one after another to avoid conflicts. Each can bump the cache again; that's fine.
5. Afterwards, offer the same account changes (links, code dialog, change password) and the confirm dialog to ierne-snooker.

## Not in this plan

- Changing the session length (90 days, renewed on use) or the invite expiry (30 days).
