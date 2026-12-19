/**
 * Contextual-help copy for CrossGuns Snooker League.
 * Pages are keyed by body[data-page]. Topics are keyed by data-help.
 * Copy describes the feature, never a particular player, match, or score.
 */
window.CrossGunsHelpCatalog = {
  pages: {
    home: {
      title: 'Home',
      body: 'The competitions that are current right now. Arrows move between them. A league card shows who leads each group. A knockout card shows the bracket.'
    },
    fixtures: {
      title: 'Fixtures',
      body: 'Matches still to play, or still open for a score, in the competition named under the title. A V button opens the result form when you are allowed to post that match.'
    },
    results: {
      title: 'Results',
      body: 'Scores already posted for the competition named under the title. A score that is still a button can be edited. A plain score is closed.'
    },
    leagues: {
      title: 'Leagues',
      body: 'Tables for the current league. Each row is rank, played, won, lost, frame difference, and points. A muted row still has a result waiting for approval.'
    },
    handicaps: {
      title: 'Handicaps',
      body: 'The latest handicap for each player. It is the number used when a match is scored, as of that match date.'
    },
    'top-breaks': {
      title: 'Top breaks',
      body: 'The biggest breaks for the competition named under the title. Only raw breaks of 25 or more. A handicap that raised the value shows as plus X; otherwise the line shows the actual break.'
    },
    rules: {
      title: 'Rules',
      body: 'The league rules. There are no controls on this page beyond the menu and footer.'
    },
    'under-development': {
      title: 'Under development',
      body: 'A placeholder for a standings view that is not finished. The tables use the same columns as the Leagues page.'
    },
    error: {
      title: 'Page not found',
      body: 'This address does not match a page. Go home, or open another page from the menu.'
    },
    'admin-competitions': {
      title: 'Manage comps',
      body: 'Create and edit leagues and knockouts, choose which one is current, and set groups and players. Unlock Admin Mode from the menu first.'
    },
    'player-of-year': {
      title: 'Player of the Year',
      body: 'A point for every frame won in the comps chosen in Settings, leagues and knockouts alike. A bye is not a match and earns nothing. Players who have won no frames are not listed. Most frames first, then fewer matches. Tap a player to see their matches. Unlock Admin Mode from the menu first.'
    },
    'admin-players': {
      title: 'Manage players',
      body: 'Add a player, add several at once, or open one to edit their name, handicap history, and which comps they are on. Unlock Admin Mode from the menu first.'
    },
    'admin-player': {
      title: 'Edit player',
      body: 'Change this player’s name, add or remove handicap rows, and see which comps they are on. Unlock Admin Mode from the menu first.'
    },
    'admin-fixtures': {
      title: 'Manage fixtures',
      body: 'Pick a comp, then add a match, add several at once, or tap V to edit one. Unlock Admin Mode from the menu first.'
    },
    'admin-accounts': {
      title: 'Accounts',
      body: 'Make an invite for a player, or for an account that is not a player, send it as a link, revoke unused invites and reset codes, and manage who is an admin or an approver. Unlock Admin Mode from the menu first.'
    },
    feedback: {
      title: 'Reports',
      body: 'Bugs and ideas sent with the report button. You see your own and what has happened to them. An admin account sees every report, reads what was captured with it, and sets its status. Connect from the menu first.'
    }
  },

  topics: {
    'chrome.logo': {
      title: 'Home',
      body: 'Goes to the home page, which shows the competitions that are current.'
    },
    'chrome.menu': {
      title: 'Menu',
      body: 'Opens the list of pages. On a wide screen the same links stay in the header.'
    },
    'chrome.navHome': {
      title: 'Home',
      body: 'Opens the home page and its competition cards.'
    },
    'chrome.navLeagues': {
      title: 'Leagues',
      body: 'Opens the league tables for the current league. Hidden while a knockout is the competition on show.'
    },
    'chrome.navFixtures': {
      title: 'Fixtures',
      body: 'Opens the match list for the competition on show.'
    },
    'chrome.navResults': {
      title: 'Results',
      body: 'Opens posted scores for the competition on show.'
    },
    'chrome.navBreaks': {
      title: 'Top breaks',
      body: 'Opens the list of the biggest breaks in the competition on show.'
    },
    'chrome.navHandicaps': {
      title: 'Handicaps',
      body: 'Opens the latest handicap for each player.'
    },
    'chrome.navRules': {
      title: 'Rules',
      body: 'Opens the league rules.'
    },
    'chrome.navManageComps': {
      title: 'Manage comps',
      body: 'Opens the admin screen for competitions, groups, and rosters. Shown only while Admin Mode is unlocked.'
    },
    'chrome.navManagePlayers': {
      title: 'Manage players',
      body: 'Opens the admin list of players. Shown only while Admin Mode is unlocked.'
    },
    'chrome.navManageFixtures': {
      title: 'Manage fixtures',
      body: 'Opens the admin list of matches. Shown only while Admin Mode is unlocked.'
    },
    'chrome.navAccounts': {
      title: 'Accounts',
      body: 'Opens invites, reset codes and accounts. Shown only while Admin Mode is unlocked.'
    },
    'chrome.connect': {
      title: 'Connect',
      body: 'Opens sign-in. Use the nickname and password you chose when you registered. From there you can register with an invite, or reset a password with a code from an admin.'
    },
    'chrome.account': {
      title: 'Your account',
      body: 'The nickname you are connected as. Tap it to change your password, switch account or sign out. Signing in lets a player post their own results, and shows admin tools when the account is an admin.'
    },
    'chrome.adminToggle': {
      title: 'Admin Mode',
      body: 'Asks for the admin secret, then shows the manage pages until you lock it or the session expires. If you are already signed in as an admin, this control stays hidden.'
    },
    'chrome.backToTop': {
      title: 'Back to top',
      body: 'Scrolls the page back to the top.'
    },
    'chrome.credit': {
      title: 'Created by JP',
      body: 'Who made this site. Tap the JP logo to watch it come apart into a J and a P and fold back together.'
    },
    'chrome.compName': {
      title: 'Competition on show',
      body: 'The competition these lists use. Change it from the home page arrows. League tables hide while a knockout is on show.'
    },
    'chrome.groupFilter': {
      title: 'Group',
      body: 'Filters the list to one group (Group 1, 2, or 3). Tap the selected group again to clear the filter. Hidden while a knockout is on show.'
    },
    'chrome.playerHandicap': {
      title: 'Handicap',
      body: 'Shows that player’s handicap as it stood on the match date. It does not open a profile.'
    },
    'chrome.close': {
      title: 'Close',
      body: 'Closes this panel. Changes that are not saved yet are dropped.'
    },

    'home.prev': {
      title: 'Previous competition',
      body: 'Moves to the previous competition that is marked current. The title and the card both change.'
    },
    'home.next': {
      title: 'Next competition',
      body: 'Moves to the next competition that is marked current. The title and the card both change.'
    },
    'home.title': {
      title: 'Competition name',
      body: 'The competition in view. Fixtures, results, and the league table follow this choice.'
    },
    'home.carousel': {
      title: 'Competition card',
      body: 'A league card names the current leader of each group. A knockout card is the bracket. Use the arrows to change competition.'
    },
    'home.card': {
      title: 'Competition card',
      body: 'Leaders for a league, or the bracket when this competition is a knockout or has a knockout stage with matches.'
    },
    'bracket.prev': {
      title: 'Earlier round',
      body: 'Shows the previous round of this bracket.'
    },
    'bracket.next': {
      title: 'Later round',
      body: 'Shows the next round of this bracket.'
    },
    'bracket.stage': {
      title: 'Round',
      body: 'The round currently drawn. The arrows move to the rounds before and after it.'
    },
    'bracket.match': {
      title: 'Tie',
      body: 'One match in this round: the two players, or the place they come from, and the frames if a score is in.'
    },
    'bracket.enterScore': {
      title: 'Enter result',
      body: 'Opens Enter result for this match, with the frames filled in if a score is in. It shows on a match you may enter once both players are known: one you play in (until 24 hours after the result is posted), or any match in Admin Mode or as an approver.'
    },

    'fixtures.week': {
      title: 'Week or round',
      body: 'Groups the matches under that week. On a knockout it is the round name instead.'
    },
    'fixtures.match': {
      title: 'Match',
      body: 'The two players. Tap a name for the handicap on the match date. The centre V opens the result form when entry is allowed.'
    },
    'fixtures.enter': {
      title: 'Enter result',
      body: 'Opens the score form for this match. A player in the match can post a score and change it for 24 hours. An approver or an admin can enter or change any match. A pending score still needs approval.'
    },
    'fixtures.closed': {
      title: 'V',
      body: 'Versus, between the two names. This one is not a button, so it does not open the score form. It becomes a button when both players are known and you may enter the score: a player in the match, for 24 hours after a score is posted, or an approver or an admin at any time.'
    },

    'results.score': {
      title: 'Edit result',
      body: 'Opens the score form for this match, under the same rules as posting from Fixtures. A pending score still needs someone to approve it.'
    },
    'results.scoreStatic': {
      title: 'Score',
      body: 'Frames won by each player. It is not a button, so this score can no longer be edited from here.'
    },

    'leagues.group': {
      title: 'Group table',
      body: 'Standings for one group in a monospaced table: points, then the CrossGuns tiebreak chain (including head-to-head and highest adjusted break of 25 or more).'
    },
    'leagues.row': {
      title: 'Player row',
      body: 'Rank, name, played, won, lost, frame difference, and points. A muted row includes a result that is still waiting for approval.'
    },
    'leagues.pending': {
      title: 'Pending results',
      body: 'At least one score in this table is posted but not approved yet. Those rows are muted.'
    },

    'handicaps.table': {
      title: 'Handicap table',
      body: 'Every player and their latest handicap. Older handicaps stay on the player’s admin page and still apply to matches played before the change.'
    },
    'handicaps.row': {
      title: 'Player handicap',
      body: 'That player’s current handicap. It does not open their matches.'
    },

    'breaks.season': {
      title: 'Competition',
      body: 'The competition these breaks belong to. It follows the competition on show.'
    },
    'breaks.list': {
      title: 'Breaks',
      body: 'Largest first. Each line is the break, who made it, and the match. A plus-X note means handicap raised the posted value; otherwise you see the actual break.'
    },
    'breaks.row': {
      title: 'Break',
      body: 'The break value, the player, and the match. A plus-X note is handicap; otherwise the actual break. It does not open the match.'
    },

    'rules.body': {
      title: 'Rules',
      body: 'The written rules for the league. Nothing here is editable.'
    },
    'error.home': {
      title: 'Go home',
      body: 'Leaves this missing page and opens the home page.'
    },

    'result.dialog': {
      title: 'Result form',
      body: 'Post or edit the frames and any breaks for this match. Save stores it. A player’s own score stays pending until an approver or an admin approves it.'
    },
    'result.approve': {
      title: 'Approve',
      body: 'Marks this score as approved. Only an approver or an admin sees this, and it shows when a score is still pending.'
    },
    'result.date': {
      title: 'Match date',
      body: 'The date the match was played, as day, short month, and year. The handicaps shown next to the names follow this date.'
    },
    'result.datePicker': {
      title: 'Pick a date',
      body: 'Opens a calendar and writes the chosen day into the match date.'
    },
    'result.frames': {
      title: 'Frames',
      body: 'Adds or removes a frame for that player. The number is frames won. It cannot go past the frames needed to win the match.'
    },
    'result.breaks': {
      title: 'Breaks',
      body: 'Breaks for that player, separated by commas. They are stored against this match and can appear on Top Breaks.'
    },
    'result.save': {
      title: 'Save',
      body: 'Stores the date, frames, and breaks. An approver’s or admin’s score is approved immediately. A player’s score waits for approval.'
    },
    'result.cancel': {
      title: 'Cancel',
      body: 'Closes the form without saving.'
    },
    'result.slip': {
      title: 'Result slip',
      body: 'Attaches a photo of the paper slip. The picture is compressed before it is saved. With a photo already attached, this opens it so you can replace or remove it.'
    },
    'result.slipTake': {
      title: 'Take photo',
      body: 'Opens the camera. The picture is compressed, then attached to this result when you save.'
    },
    'result.slipGallery': {
      title: 'Choose from gallery',
      body: 'Picks an existing picture. It is compressed, then attached to this result when you save.'
    },
    'result.slipCancel': {
      title: 'Cancel',
      body: 'Closes the photo choices without attaching anything.'
    },
    'result.slipPhoto': {
      title: 'Slip photo',
      body: 'The picture attached to this result. Replace or remove it with the buttons underneath. Removing it is kept when you save the result.'
    },
    'result.slipReplace': {
      title: 'Replace photo',
      body: 'Takes or picks a new picture. The previous one is dropped when you save.'
    },
    'result.slipRemove': {
      title: 'Remove photo',
      body: 'Drops the attached picture. The result itself is unchanged until you save.'
    },

    'sheet.unlock': {
      title: 'Unlock Admin Mode',
      body: 'Checks the admin secret and unlocks the manage pages on this browser until you lock them or the session expires.'
    },
    'sheet.secret': {
      title: 'Secret',
      body: 'The admin password. It is not a player account password.'
    },
    'sheet.unlockSubmit': {
      title: 'Unlock',
      body: 'Sends the secret. If it matches, Admin Mode stays on for this browser session.'
    },
    'sheet.cancel': {
      title: 'Cancel',
      body: 'Closes this panel without changing anything.'
    },
    'sheet.confirm': {
      title: 'Are you sure?',
      body: 'Asks before doing something that is hard to undo, such as deleting or removing. Tap the button on the right to go ahead, or Cancel (or tap outside, or press Escape) to leave things as they are.'
    },

    'sheet.connect': {
      title: 'Connect',
      body: 'Signs in with your nickname and password. A signed-in player can post their own results. An admin account also unlocks the manage pages.'
    },
    'sheet.registerLink': {
      title: 'Register with an invite code',
      body: 'Opens Register. You need a one-time invite from an admin; it already says which player you are.'
    },
    'sheet.handle': {
      title: 'Nickname',
      body: 'The name you sign in with, which others can see. It is 3 to 20 letters or digits, and it is not the same thing as the player name on the tables.'
    },
    'sheet.password': {
      title: 'Password',
      body: 'The password for this nickname. It must be at least 8 characters.'
    },
    'sheet.connectSubmit': {
      title: 'Connect',
      body: 'Signs in. A wrong nickname or password stays on this panel with the reason.'
    },
    'sheet.forgot': {
      title: 'Forgot password?',
      body: 'Opens Reset password. Ask an admin for a one-time reset code first; they can send you a link that fills it in.'
    },
    'sheet.register': {
      title: 'Register',
      body: 'Creates your account from a one-time invite, a nickname and a password. The invite names the player the account is for (or makes an account that is not a player, such as an approver), works once and lasts 30 days.'
    },
    'sheet.regCode': {
      title: 'Invite code',
      body: 'The one-time code from your invite. The link in the invite fills it in for you. It works once and lasts 30 days.'
    },
    'sheet.password2': {
      title: 'Type the password again',
      body: 'Type the same password again, so a typing slip does not lock you out. Nothing is saved if the two do not match.'
    },
    'sheet.registerSubmit': {
      title: 'Register',
      body: 'Creates the account and connects you when the invite, nickname and password are all accepted.'
    },
    'sheet.reset': {
      title: 'Reset password',
      body: 'Sets a new password for a nickname, using a one-time code an admin made. The code lasts 24 hours and works once. Afterwards you are connected, and any other device is signed out.'
    },
    'sheet.resetCode': {
      title: 'Reset code',
      body: 'The one-time code an admin made for you. The link they send fills it in. It lasts 24 hours and cannot be used twice.'
    },
    'sheet.resetSubmit': {
      title: 'Reset',
      body: 'Saves the new password and connects you with it.'
    },
    'sheet.invitePreview': {
      title: 'Who the invite is for',
      body: 'Shows which player this invite registers (or that it makes an account that is not a player, and with which role), as soon as the code is filled in. If the invite is used up or has expired, it says so: ask the admin for a new one.'
    },
    'sheet.connectLink': {
      title: 'Connect',
      body: 'Goes back to Connect, for someone who already has an account.'
    },
    'sheet.accountMenu': {
      title: 'Your account',
      body: 'What you can do while connected: change your password, switch to another account, or sign out of this device.'
    },
    'sheet.changePassword': {
      title: 'Change password',
      body: 'Sets a new password while you are signed in. You need your current password. Your other devices are signed out; this one stays connected.'
    },
    'sheet.currentPassword': {
      title: 'Current password',
      body: 'The password you use now. If you have forgotten it, sign out and use Forgot password? instead.'
    },
    'sheet.changeSubmit': {
      title: 'Change',
      body: 'Saves the new password. A wrong current password stays on this panel with the reason.'
    },
    'sheet.switchAccount': {
      title: 'Switch account',
      body: 'Signs out of this device and opens Connect, so someone else can sign in.'
    },
    'sheet.signOut': {
      title: 'Sign out',
      body: 'Ends your session on this device. Your account and results stay as they are.'
    },
    'sheet.close': {
      title: 'Close',
      body: 'Closes this panel.'
    },

    'adminFx.comp': {
      title: 'Comp',
      body: 'The competition whose matches are listed. Changing it reloads the list.'
    },
    'adminFx.add': {
      title: 'Add fixture',
      body: 'Opens a blank match for this comp. A league match needs a group and a week. A knockout match needs a round.'
    },
    'adminFx.bulk': {
      title: 'Add several',
      body: 'Paste many matches for this comp at once, one per line.'
    },
    'adminFx.bulkDialog': {
      title: 'Add several fixtures',
      body: 'Adds every match in the list to the selected comp. If any line is wrong, nothing is added.'
    },
    'adminFx.bulkLines': {
      title: 'Fixtures',
      body: 'League: week, player, opponent. Each match goes in the group both players are in. Knockout: round, player, opponent, with Bye for a player who has no match. The number of players in a round decides which round it is (e.g. 7 players is a Quarter Final, 9 is Last 16). Names must be players in this comp.'
    },
    'adminFx.bulkSave': {
      title: 'Add fixtures',
      body: 'Checks every line first. If any line is wrong, nothing is added and the problems are listed.'
    },
    'adminFx.edit': {
      title: 'Edit fixture',
      body: 'Opens this match so you can change the players, the week or round, the length, or delete it.'
    },
    'adminFx.dialog': {
      title: 'Fixture',
      body: 'The match you are adding or editing. Save writes it to this comp. Delete removes it.'
    },
    'adminFx.stage': {
      title: 'Stage',
      body: 'Group for a league week, or Knockout for a round. The choice has to match the comp: a knockout comp has no group stage.'
    },
    'adminFx.group': {
      title: 'Group',
      body: 'The group this week’s match belongs to. Players should already be on that group’s roster.'
    },
    'adminFx.week': {
      title: 'Week',
      body: 'The week number this match is listed under on Fixtures.'
    },
    'adminFx.round': {
      title: 'Round',
      body: 'The knockout round this match belongs to, such as a quarter-final or the final.'
    },
    'adminFx.bestOf': {
      title: 'Best of',
      body: 'How many frames the match is played over. Use an odd number from 1 to 9. The winner is the first player to take more than half of them.'
    },
    'adminFx.player': {
      title: 'Player',
      body: 'One side of the match. The two players have to be different.'
    },
    'adminFx.save': {
      title: 'Save',
      body: 'Writes this match. It shows on Fixtures for the comp you picked.'
    },
    'adminFx.cancel': {
      title: 'Cancel',
      body: 'Closes the form without saving.'
    },
    'adminFx.delete': {
      title: 'Delete',
      body: 'Removes this match. Shown only when you are editing a match that already exists.'
    },

    'adminComps.add': {
      title: 'Add comp',
      body: 'Starts a new league or knockout. Save it before you can add groups or players.'
    },
    'adminComps.list': {
      title: 'Competitions',
      body: 'Every comp. Tap one to edit its name, whether it is current, and its groups or players.'
    },
    'adminComps.row': {
      title: 'Competition',
      body: 'Opens that comp. Current is the one the public pages show for its type.'
    },
    'adminComps.dialog': {
      title: 'Comp',
      body: 'Name, type, and whether this comp is the current one. Groups and players are edited here after the first save.'
    },
    'adminComps.name': {
      title: 'Name',
      body: 'The name shown on the home card and at the top of Fixtures, Results, and Leagues.'
    },
    'adminComps.type': {
      title: 'Type',
      body: 'League comps use groups and a table. Knockout comps use rounds and a roster of players.'
    },
    'adminComps.current': {
      title: 'Current',
      body: 'Makes this the comp the site shows for its type. Only one league and one knockout are current.'
    },
    'adminComps.addGroup': {
      title: 'Add group',
      body: 'Opens a new group for this league. Each group needs at least two players, and a player can be in only one group.'
    },
    'adminComps.group': {
      title: 'Group',
      body: 'Opens that group to change its name, order, or players. A warning means it still has fewer than two players.'
    },
    'adminComps.addKnockout': {
      title: 'Add knockout stage',
      body: 'Creates a knockout comp linked to this league, for the finals after the groups.'
    },
    'adminComps.knockoutStage': {
      title: 'Knockout stage',
      body: 'Opens the knockout comp linked to this league.'
    },
    'adminComps.players': {
      title: 'Players',
      body: 'Tick the players on this knockout. The ticks are kept when you save the comp. A player already on another current roster is not listed.'
    },
    'adminComps.delete': {
      title: 'Delete',
      body: 'Deletes this comp. Shown only for a comp that already exists.'
    },
    'adminComps.cancel': {
      title: 'Cancel',
      body: 'Closes the form without saving.'
    },
    'adminComps.save': {
      title: 'Save comp',
      body: 'Writes the name, type, current flag, and, on a knockout, the ticked players.'
    },
    'adminComps.groupId': {
      title: 'Group id',
      body: 'A short id used in the data: lowercase letters, numbers, and hyphens. It is not the name players see.'
    },
    'adminComps.groupOrder': {
      title: 'Order',
      body: 'Where this group sits among the others. Lower numbers come first.'
    },
    'adminComps.groupName': {
      title: 'Display name',
      body: 'The name shown above the table and on the group filter.'
    },
    'adminComps.groupPlayers': {
      title: 'Group players',
      body: 'Tick who is in this group. Players already in another group of this comp are left out. Save Group keeps the ticks.'
    },
    'adminComps.removeGroup': {
      title: 'Remove group',
      body: 'Deletes this group from the comp. Shown only when you are editing a group that already exists.'
    },
    'adminComps.saveGroup': {
      title: 'Save group',
      body: 'Writes the id, name, order, and ticked players.'
    },

    'adminPlayers.add': {
      title: 'Add player',
      body: 'Opens a new player. You can set the name now and add handicaps after the player exists.'
    },
    'adminPlayers.bulk': {
      title: 'Add several',
      body: 'Paste a list of new players, one per line, each with an optional starting handicap.'
    },
    'adminPlayers.bulkDialog': {
      title: 'Add several players',
      body: 'Adds every player in the list at once. Names already in the league are skipped, and their handicaps are left as they are.'
    },
    'adminPlayers.bulkLines': {
      title: 'Players',
      body: 'One player per line. Add a comma and a whole number for a starting handicap, e.g. Joe Davis, 25. A copy of two columns from a spreadsheet works too.'
    },
    'adminPlayers.bulkDate': {
      title: 'Handicaps from',
      body: 'The date the starting handicaps take effect. It starts as the current comp’s start date, or today.'
    },
    'adminPlayers.bulkSave': {
      title: 'Add them',
      body: 'Checks every line first. If any line is wrong, nothing is added and the problems are listed.'
    },
    'adminPlayers.list': {
      title: 'Players',
      body: 'Everyone in the league. Tap a row to edit that player.'
    },
    'adminPlayers.row': {
      title: 'Player',
      body: 'Opens that player’s name, handicap history, and comps. It does not show their results.'
    },

    'adminPlayer.back': {
      title: 'Back to players',
      body: 'Returns to the player list. Unsaved changes on this page are not kept.'
    },
    'adminPlayer.name': {
      title: 'Name',
      body: 'The name shown on tables, fixtures, and breaks.'
    },
    'adminPlayer.delete': {
      title: 'Delete player',
      body: 'Removes this player. Shown only after the player has been saved once.'
    },
    'adminPlayer.cancel': {
      title: 'Cancel',
      body: 'Returns to the player list without saving the name.'
    },
    'adminPlayer.save': {
      title: 'Save player',
      body: 'Writes the name. Handicaps are saved from their own form.'
    },
    'adminPlayer.addHandicap': {
      title: 'Add handicap',
      body: 'Opens a new handicap row: the number, and the date it starts to apply.'
    },
    'adminPlayer.handicap': {
      title: 'Handicap',
      body: 'The handicap number. Matches use the row whose date is on or before the match date.'
    },
    'adminPlayer.handicapDate': {
      title: 'Effective date',
      body: 'The first day this handicap applies. Later rows replace it from their own date.'
    },
    'adminPlayer.cancelHandicap': {
      title: 'Cancel',
      body: 'Closes the handicap form without writing a row.'
    },
    'adminPlayer.saveHandicap': {
      title: 'Save handicap',
      body: 'Adds or updates this handicap row. The public Handicaps page shows the latest one.'
    },
    'adminPlayer.handicapRow': {
      title: 'Handicap row',
      body: 'Opens that handicap so you can change the number or the date. The newest row is the current one.'
    },
    'adminPlayer.deleteHandicap': {
      title: 'Delete handicap',
      body: 'Removes that handicap row. Matches already played keep the value that applied on their date only if another row still covers it.'
    },
    'adminPlayer.comps': {
      title: 'Comps',
      body: 'The competitions this player is on, and whether each one is a league or a knockout. Membership is edited on the comp, not here.'
    },

    'accounts.issue': {
      title: 'Make invite',
      body: 'Makes a one-time invite for the chosen player, or for an account that is not a player, and shows it with a message to send. It works once and lasts 30 days. A new invite for the same player replaces the old one.'
    },
    'accounts.player': {
      title: 'Player',
      body: 'The player the invite registers. Only players without an account are listed. Choose Non-player for someone who is not in the league, such as a person who approves scores.'
    },
    'accounts.note': {
      title: 'Note',
      body: 'For a non-player invite: who it is for, e.g. Finbar. It shows on the unused invite, and on the account once they register, so you can tell later whose account it is. Only admins see it.'
    },
    'accounts.role': {
      title: 'Role',
      body: 'For an account that is not a player: Approver can enter, edit and approve the score of any match; Admin can manage the league. None gives no extra rights. You can change it later on the account.'
    },
    'accounts.codeDialog': {
      title: 'New code',
      body: 'Shown only now: send it before you close this. If it is lost, make a new one.'
    },
    'accounts.code': {
      title: 'Code',
      body: 'The code itself, in case you want to read it out. The link already contains it.'
    },
    'accounts.copy': {
      title: 'Copy code',
      body: 'Copies just the code.'
    },
    'accounts.share': {
      title: 'Share',
      body: 'Sends the whole message (what to do, the link and the code) through the share sheet, for example by WhatsApp or text. Where there is no share sheet it says Copy message and copies the message instead.'
    },
    'accounts.shareMessage': {
      title: 'Share',
      body: 'Sends the whole message (what to do, the link and the code) through the share sheet, for example by WhatsApp or text. Where there is no share sheet it says Copy message and copies the message instead.'
    },
    'accounts.copyLink': {
      title: 'Copy link',
      body: 'Copies the link. Opening it fills in the code (and, for a reset, the nickname) on the right form.'
    },
    'accounts.done': {
      title: 'Done',
      body: 'Closes this. The code cannot be shown again.'
    },
    'accounts.invites': {
      title: 'Unused invites and reset codes',
      body: 'Invites and reset codes that have not been used yet. Revoke throws one away before anyone uses it.'
    },
    'accounts.revoke': {
      title: 'Revoke',
      body: 'Cancels this unused invite or reset code. Its link stops working.'
    },
    'accounts.list': {
      title: 'Accounts',
      body: 'Everyone who has registered, by nickname, with their player or Not a player. Tap one to change admin or approver rights, make a reset code, or disable the account.'
    },
    'accounts.account': {
      title: 'Account',
      body: 'Opens that account. You can make them an admin or an approver, make a reset code, or disable the account.'
    },
    'accounts.dialog': {
      title: 'Account',
      body: 'Rights for this account. An admin can use the manage pages while signed in. An approver can enter and approve any score, and those scores are approved immediately. An approver cannot use the other admin tools.'
    },
    'accounts.admin': {
      title: 'Admin',
      body: 'Gives or removes admin rights. An admin who is signed in sees the manage pages without the secret.'
    },
    'accounts.approver': {
      title: 'Approver',
      body: 'Gives or removes approver rights. An approver can enter, edit, and approve any match. Those scores are approved as soon as they are saved.'
    },
    'accounts.linkPlayer': {
      title: 'Link to player',
      body: 'Links this account to a player, moves it to another player, or takes its player off (Not a player). The linked player can enter results and breaks for their own matches. The list shows players who have no account yet. Linking cancels that player\'s unused invite. Results already entered are not changed.'
    },
    'accounts.linkSelect': {
      title: 'Player for this account',
      body: 'Choose the player this account belongs to, or Not a player. Only players without an account are listed.'
    },
    'accounts.linkSave': {
      title: 'Save',
      body: 'Saves the player for this account, after you confirm. It applies straight away.'
    },
    'accounts.linkCancel': {
      title: 'Cancel',
      body: 'Closes the player list without changing anything.'
    },
    'accounts.reset': {
      title: 'Make reset code',
      body: 'For a player who has forgotten their password. Makes a one-time reset code and shows it with a link to send. The link opens Reset password with their nickname and the code filled in. It lasts 24 hours.'
    },
    'accounts.disable': {
      title: 'Disable account',
      body: 'Stops this account from connecting and signs it out on every device.'
    },
    'accounts.delete': {
      title: 'Delete account',
      body: 'Shown once an account is disabled. Deletes the account for good, so its player can be invited again, for example after a test or a mistake. The player and their results, breaks and handicaps are not changed.'
    },
    'chrome.feedback': {
      title: 'Report a bug or idea',
      body: 'Tells the site\'s maker about a problem or an idea. It notes the page you are on, takes a picture of the screen, and opens a short form for you to describe it. Shown only to admin accounts for now.'
    },
    'chrome.navPlayerOfYear': {
      title: 'Player of the Year',
      body: 'Opens the Player of the Year table: frames won across the chosen comps. Shown only while Admin Mode is unlocked.'
    },
    'poty.summary': {
      title: 'Comps counted',
      body: 'The comps whose frames count towards Player of the Year. Change them with Settings.'
    },
    'poty.settings': {
      title: 'Settings',
      body: 'Choose which comps count. The choice is saved for every admin.'
    },
    'poty.table': {
      title: 'Player of the Year table',
      body: 'Each row is position, player, matches played and frames won in the counted comps. Players level on frames are ordered by fewer matches; an = means they are level on both.'
    },
    'poty.row': {
      title: 'Player',
      body: 'Opens that player\'s matches in the counted comps.'
    },
    'poty.playerDialog': {
      title: 'Player\'s matches',
      body: 'Every match the player played in the counted comps, comp by comp, in date order. A comp with undated matches is listed by round.'
    },
    'poty.matches': {
      title: 'Matches',
      body: 'Date, opponent, comp and score. The player\'s frames come first in the score; a win is in bold.'
    },
    'poty.close': {
      title: 'Close',
      body: 'Closes the list of matches.'
    },
    'poty.settingsDialog': {
      title: 'Comps that count',
      body: 'Tick each comp whose frames should count towards Player of the Year.'
    },
    'poty.comps': {
      title: 'Comps',
      body: 'Every comp in the database with its type and the number of matches played. Counted comps come first, then the rest, each in order of their first match.'
    },
    'poty.save': {
      title: 'Save',
      body: 'Saves the ticked comps and recounts the table.'
    },
    'chrome.navReports': {
      title: 'Reports',
      body: 'Bugs and ideas sent with the report button, and their status. Shown only to admin accounts.'
    },
    'feedback.kind': {
      title: 'Bug or idea',
      body: 'Bug: something doesn\'t work as it should. Idea: something new or better you would like.'
    },
    'feedback.description': {
      title: 'Description',
      body: 'In your own words. For a bug, what you did, what happened, and what you expected. For an idea, what you would like and why.'
    },
    'feedback.screenshot': {
      title: 'Screenshot',
      body: 'A picture of the screen as it was when you tapped the report button. Tap it to see it larger. Untick to leave it out.'
    },
    'feedback.attach': {
      title: 'Attach a picture',
      body: 'Adds your own pictures, such as a screenshot taken with your phone. Up to three pictures in all. Each is shrunk to about 100 KB.'
    },
    'feedback.includeText': {
      title: 'Text on the page',
      body: 'Sends the text that was on the page and in any open dialog, so the report shows exactly what you saw.'
    },
    'feedback.includeFields': {
      title: 'What\'s filled in',
      body: 'Sends what was typed or chosen in the open dialog and the page\'s boxes and lists. Passwords are never sent.'
    },
    'feedback.details': {
      title: 'Details sent with it',
      body: 'What else goes with every report: the page, its address (with any codes removed), the open dialog, the site version, and the device.'
    },
    'feedback.send': {
      title: 'Send report',
      body: 'Sends the report. It is kept with the site, and you hear back through its status on the Reports page.'
    },
    'feedback.yourReports': {
      title: 'Your reports',
      body: 'Opens the Reports page: what you have sent and what has happened to each report.'
    },
    'feedback.statusFilter': {
      title: 'Status',
      body: 'Shows reports with one status, or all of them. The number is how many have that status.'
    },
    'feedback.list': {
      title: 'Reports',
      body: 'Newest first: the first line of the description, Bug or Idea, where it was sent from, any reply, and its status. Tap one to open it.'
    },
    'feedback.more': {
      title: 'Show older reports',
      body: 'Loads the next, older reports.'
    },
    'feedback.open': {
      title: 'Report',
      body: 'Opens the whole report: the description, the pictures, the page it was sent from, and what was captured with it.'
    },
    'feedback.dialog': {
      title: 'Report',
      body: 'One report in full. An admin account can set its status and reply here.'
    },
    'feedback.images': {
      title: 'Pictures',
      body: 'The screenshot and any attached pictures. Tap one to open it full size.'
    },
    'feedback.openPage': {
      title: 'Open this page',
      body: 'Goes to the page the report was sent from, with the same address.'
    },
    'feedback.captured': {
      title: 'What was captured',
      body: 'Everything sent with the report: the device and screen, open dialogs, what was filled in, and the text on the page.'
    },
    'feedback.review': {
      title: 'Review',
      body: 'For admin accounts: set where the report stands and leave a reply the reporter can read.'
    },
    'feedback.status': {
      title: 'Status',
      body: 'New: not looked at yet. Planned: in a work plan. Done: fixed or built. Declined: not going to be done. Duplicate: the same as another report.'
    },
    'feedback.reviewNote': {
      title: 'Reply to the reporter',
      body: 'A short reply the reporter sees on their Reports page, such as what will change or why it won\'t be done. The review usually writes it. Change it if you want different wording.'
    },
    'feedback.planRef': {
      title: 'Plan item or fix',
      body: 'Where the work for this report is: the plan file and item while it is planned, then the commit that fixed it. The review fills it in, so there is nothing to type here.'
    },
    'feedback.duplicateOf': {
      title: 'Duplicate of',
      body: 'The ID of the report this one repeats. Needed when the status is Duplicate.'
    },
    'feedback.save': {
      title: 'Save',
      body: 'Saves your changes to the report (kind, description, pictures) and, for an admin, the status and the reply. The reporter sees them on their Reports page.'
    },
    'feedback.edit': {
      title: 'Bug or Idea, and the description',
      body: 'Correct the description or switch the report between Bug and Idea, then tap Save. You can change your own report while it is still New; an admin can change any report.'
    },
    'feedback.markSent': {
      title: 'Yellow and red pens',
      body: 'Tap a pen to draw on this picture in that colour and show what the report is about. The marks go into the stored picture when you tap Save; Cancel leaves it as it was.'
    },
    'feedback.mark': {
      title: 'Draw on the picture',
      body: 'Tap a picture to draw on it: circle or underline what you mean, so it is clear which part of the screen the report is about. Undo takes back the last line, Clear all of them, Done keeps them.'
    },
    'feedback.delete': {
      title: 'Delete this report',
      body: 'Deletes the report and its pictures. An admin account can delete any report. A reporter can delete their own while it is still New.'
    }
  }
};
