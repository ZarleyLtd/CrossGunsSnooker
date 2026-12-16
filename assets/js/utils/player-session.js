// Player identity (the shared Connect-style account pattern, cursor-sites-shared/account/USER_ACCOUNT.md):
// an admin's one-time invite names the player; the player picks a nickname and password and can
// then Connect on any device. The public site stays readable without a session.
// An account marked admin can open admin pages while that session is signed in.
//
// People see "nickname"; the API field and the ?handle= link parameter stay `handle`.
// Links (made on the Accounts page, see components/code-dialog.js):
//   ?invite=<code>                 opens Register with the code filled in and previewed
//   ?reset=<code>&handle=<nick>    opens Reset password with both filled in

var PlayerSession = {
  TOKEN_KEY: 'crossgunsSessionToken',
  ACCOUNT_KEY: 'crossgunsSessionAccount',
  EVENT_NAME: 'crossguns-player-session-changed',
  _inited: false,
  _previewedCode: '',

  init: function () {
    if (this._inited) return;
    this._inited = true;
    this.ensureDialogs();
    this.bindNav();
    this.refreshNav();
    this.restore();
    this.openCodeFromLink();
  },

  account: function () {
    try {
      var raw = localStorage.getItem(this.ACCOUNT_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.playerId || !parsed.handle) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  },

  token: function () {
    try {
      return localStorage.getItem(this.TOKEN_KEY) || '';
    } catch (e) {
      return '';
    }
  },

  isSignedIn: function () {
    return !!(this.token() && this.account());
  },

  playerId: function () {
    var account = this.account();
    return account ? String(account.playerId) : '';
  },

  dispatchChange: function () {
    window.dispatchEvent(new CustomEvent(this.EVENT_NAME));
  },

  clearLocal: function () {
    try {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.ACCOUNT_KEY);
    } catch (e) {
      /* ignore */
    }
  },

  store: function (token, account) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.ACCOUNT_KEY, JSON.stringify(account));
    this.refreshNav();
    this.dispatchChange();
    this.syncAdminChrome();
  },

  syncAdminChrome: function () {
    if (typeof AdminMode === 'undefined') return;
    AdminMode.refreshNavLabel();
    AdminMode.dispatchChange();
  },

  refreshNav: function () {
    var account = this.isSignedIn() ? this.account() : null;
    document.querySelectorAll('.nav-account-signed-out').forEach(function (el) {
      el.hidden = !!account;
    });
    document.querySelectorAll('.nav-account-signed-in').forEach(function (el) {
      el.hidden = !account;
    });
    // Admin accounts only (not the Admin Mode PIN): the Reports page link.
    document.querySelectorAll('.nav-account-admin-only').forEach(function (el) {
      el.hidden = !(account && account.isAdmin);
    });
    var label = '';
    if (account) {
      label = account.handle;
      if (account.playerName) label += ' · ' + account.playerName;
    }
    document.querySelectorAll('.nav-account-who').forEach(function (el) {
      el.textContent = label;
      el.setAttribute('aria-label', account ? 'Account: ' + account.handle : '');
    });
  },

  restore: function () {
    var self = this;
    if (!this.token()) return;
    ApiClient.post('whoAmI', {})
      .then(function (r) {
        if (!r || !r.account) throw new Error('Session expired. Connect again.');
        localStorage.setItem(self.ACCOUNT_KEY, JSON.stringify(r.account));
        self.refreshNav();
        self.dispatchChange();
        self.syncAdminChrome();
      })
      .catch(function (err) {
        var msg = err && err.message ? String(err.message) : '';
        if (/session expired|connect again|disabled/i.test(msg)) {
          self.clearLocal();
          self.refreshNav();
          self.dispatchChange();
          self.syncAdminChrome();
        }
      });
  },

  /** Ends the session on this device; resolves when done (the server is told when it can be). */
  signOut: function () {
    var self = this;
    var finish = function () {
      self.clearLocal();
      self.refreshNav();
      self.dispatchChange();
      self.syncAdminChrome();
    };
    if (!this.token()) {
      finish();
      return Promise.resolve();
    }
    return ApiClient.post('signOut', {}).then(finish, finish);
  },

  esc: function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  brief: function (text, anchor) {
    if (typeof BriefMessage !== 'undefined') BriefMessage.show(text, anchor || null, { durationMs: 1600 });
  },

  setMsg: function (id, text, isErr, isSuccess) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
    el.className =
      'admin-unlock-dialog__msg' +
      (isErr ? ' msg--warning' : isSuccess ? ' msg--success' : '');
  },

  /** Sets a hint paragraph's HTML (callers escape anything that came from people). */
  setHint: function (id, html) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html || '';
    el.hidden = !html;
  },

  helpButton:
    '<button type="button" class="help-toggle help-toggle--corner" data-help-toggle aria-pressed="false" aria-label="Help: tap, then tap a control" title="Help">?</button>',

  makeDialog: function (id, help, titleId, title, body) {
    var dlg = document.createElement('dialog');
    dlg.id = id;
    dlg.className = 'admin-unlock-dialog';
    dlg.setAttribute('aria-labelledby', titleId);
    dlg.innerHTML =
      this.helpButton +
      '<form class="admin-unlock-dialog__form" data-help="' + help + '">' +
      '<h2 id="' + titleId + '" class="admin-unlock-dialog__title">' + title + '</h2>' +
      body +
      '</form>';
    document.body.appendChild(dlg);
    dlg.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        dlg.close();
      });
    });
    return dlg;
  },

  field: function (id, label, type, autocomplete, extra) {
    return (
      '<p><label for="' + id + '">' + label + '</label></p>' +
      '<p><input type="' + type + '" id="' + id + '" class="admin-unlock-dialog__input" autocomplete="' +
      autocomplete + '" ' + (extra || '') + ' /></p>'
    );
  },

  ensureDialogs: function () {
    if (document.getElementById('player-connect-dialog')) return;
    var self = this;
    var NICK = 'pattern="[A-Za-z0-9]{3,20}" title="3 to 20 letters or digits" maxlength="20" autocapitalize="none" spellcheck="false"';

    var connect = this.makeDialog(
      'player-connect-dialog', 'sheet.connect', 'player-connect-title', 'Connect',
      '<p>Use the nickname and password you chose when you registered.</p>' +
        this.field('player-connect-handle', 'Nickname', 'text', 'username', 'data-help="sheet.handle" required autocapitalize="none" spellcheck="false"') +
        this.field('player-connect-password', 'Password', 'password', 'current-password', 'data-help="sheet.password" required') +
        '<p id="player-connect-msg" class="admin-unlock-dialog__msg" hidden></p>' +
        '<p class="admin-unlock-dialog__actions">' +
        '<button type="submit" class="btn" data-help="sheet.connectSubmit">Connect</button> ' +
        '<button type="button" class="btn" data-close data-help="sheet.cancel">Cancel</button>' +
        '</p>' +
        '<p class="player-dialog__links">' +
        '<button type="button" class="player-inline-link" id="player-connect-register" data-help="sheet.registerLink">Register with an invite code</button>' +
        '<button type="button" class="player-inline-link" id="player-connect-forgot" data-help="sheet.forgot">Forgot password?</button>' +
        '</p>'
    );

    var register = this.makeDialog(
      'player-register-dialog', 'sheet.register', 'player-register-title', 'Register',
      '<p id="player-register-intro">An admin sends you an invite. Choose a nickname and a password.</p>' +
        '<p id="player-register-other" class="player-dialog__warning" hidden></p>' +
        this.field('player-register-code', 'Invite code', 'text', 'one-time-code', 'data-help="sheet.regCode" required maxlength="12" autocapitalize="characters" spellcheck="false"') +
        '<p id="player-register-invite" class="player-dialog__invite" data-help="sheet.invitePreview" aria-live="polite" hidden></p>' +
        '<div id="player-register-player-row" hidden>' +
        '<p><label for="player-register-player">You are</label></p>' +
        '<p><select id="player-register-player" data-help="sheet.playerPick" class="admin-unlock-dialog__input"><option value="">Loading players…</option></select></p>' +
        '</div>' +
        this.field('player-register-handle', 'Choose a nickname', 'text', 'username', 'data-help="sheet.handle" required ' + NICK) +
        '<p class="player-dialog__hint">3 to 20 letters or digits, no spaces. Others will see it.</p>' +
        this.field('player-register-password', 'Choose a password', 'password', 'new-password', 'data-help="sheet.password" required minlength="8" maxlength="72"') +
        '<p class="player-dialog__hint">At least 8 characters.</p>' +
        this.field('player-register-password2', 'Type the password again', 'password', 'new-password', 'data-help="sheet.password2" required minlength="8" maxlength="72"') +
        '<p id="player-register-msg" class="admin-unlock-dialog__msg" hidden></p>' +
        '<p class="admin-unlock-dialog__actions">' +
        '<button type="submit" class="btn" data-help="sheet.registerSubmit">Register</button> ' +
        '<button type="button" class="btn" data-close data-help="sheet.cancel">Cancel</button>' +
        '</p>' +
        '<p class="player-dialog__links"><button type="button" class="player-inline-link" id="player-register-connect" data-help="sheet.connectLink">Already registered? Connect</button></p>'
    );

    var reset = this.makeDialog(
      'player-reset-dialog', 'sheet.reset', 'player-reset-title', 'Reset password',
      '<p id="player-reset-hint">Ask an admin for a one-time reset code, then choose a new password.</p>' +
        '<p id="player-reset-other" class="player-dialog__warning" hidden></p>' +
        this.field('player-reset-handle', 'Nickname', 'text', 'username', 'data-help="sheet.handle" required autocapitalize="none" spellcheck="false"') +
        this.field('player-reset-code', 'Reset code', 'text', 'one-time-code', 'data-help="sheet.resetCode" required maxlength="12" autocapitalize="characters" spellcheck="false"') +
        this.field('player-reset-password', 'New password', 'password', 'new-password', 'data-help="sheet.password" required minlength="8" maxlength="72"') +
        this.field('player-reset-password2', 'Type the new password again', 'password', 'new-password', 'data-help="sheet.password2" required minlength="8" maxlength="72"') +
        '<p id="player-reset-msg" class="admin-unlock-dialog__msg" hidden></p>' +
        '<p class="admin-unlock-dialog__actions">' +
        '<button type="submit" class="btn" data-help="sheet.resetSubmit">Reset</button> ' +
        '<button type="button" class="btn" data-close data-help="sheet.cancel">Cancel</button>' +
        '</p>' +
        '<p class="player-dialog__links"><button type="button" class="player-inline-link" id="player-reset-connect" data-help="sheet.connectLink">Back to Connect</button></p>'
    );

    var accountDlg = this.makeDialog(
      'player-account-dialog', 'sheet.accountMenu', 'player-account-title', 'Connected',
      '<p id="player-account-meta" class="player-dialog__meta"></p>' +
        '<p class="player-dialog__stack">' +
        '<button type="button" class="btn" id="player-account-password" data-help="sheet.changePassword">Change password</button>' +
        '<button type="button" class="btn" id="player-account-switch" data-help="sheet.switchAccount">Switch account</button>' +
        '<button type="button" class="btn" id="player-account-signout" data-help="sheet.signOut">Sign out</button>' +
        '<button type="button" class="btn" data-close data-help="sheet.close">Close</button>' +
        '</p>'
    );

    var change = this.makeDialog(
      'player-password-dialog', 'sheet.changePassword', 'player-password-title', 'Change password',
      '<p>Your other devices are signed out. This one stays connected.</p>' +
        this.field('player-password-current', 'Current password', 'password', 'current-password', 'data-help="sheet.currentPassword" required maxlength="72"') +
        this.field('player-password-new', 'New password', 'password', 'new-password', 'data-help="sheet.password" required minlength="8" maxlength="72"') +
        '<p class="player-dialog__hint">At least 8 characters.</p>' +
        this.field('player-password-new2', 'Type the new password again', 'password', 'new-password', 'data-help="sheet.password2" required minlength="8" maxlength="72"') +
        '<p id="player-password-msg" class="admin-unlock-dialog__msg" hidden></p>' +
        '<p class="admin-unlock-dialog__actions">' +
        '<button type="submit" class="btn" data-help="sheet.changeSubmit">Change</button> ' +
        '<button type="button" class="btn" data-close data-help="sheet.cancel">Cancel</button>' +
        '</p>'
    );

    var MISMATCH = 'The two passwords don’t match. Type the same password in both boxes.';

    connect.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      self.setMsg('player-connect-msg', 'Checking…', false);
      ApiClient.post('connect', {
        handle: document.getElementById('player-connect-handle').value,
        password: document.getElementById('player-connect-password').value,
      })
        .then(function (r) {
          document.getElementById('player-connect-password').value = '';
          self.setMsg('player-connect-msg', '', false);
          self.store(r.sessionToken, r.account);
          connect.close();
        })
        .catch(function (err) {
          self.setMsg('player-connect-msg', err.message || 'Connect failed', true);
        });
    });

    document.getElementById('player-connect-register').addEventListener('click', function () {
      connect.close();
      self.openRegister();
    });
    document.getElementById('player-connect-forgot').addEventListener('click', function () {
      var handle = document.getElementById('player-connect-handle').value;
      connect.close();
      self.openReset(handle ? { handle: handle } : null);
    });
    document.getElementById('player-register-connect').addEventListener('click', function () {
      register.close();
      self.openConnect();
    });
    document.getElementById('player-reset-connect').addEventListener('click', function () {
      reset.close();
      self.openConnect(document.getElementById('player-reset-handle').value);
    });

    var codeInput = document.getElementById('player-register-code');
    codeInput.addEventListener('blur', function () {
      self.previewInvite();
    });
    codeInput.addEventListener('input', function () {
      if (String(codeInput.value || '').replace(/\s+/g, '').length >= 8) self.previewInvite();
    });

    register.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var password = document.getElementById('player-register-password').value;
      if (password !== document.getElementById('player-register-password2').value) {
        self.setMsg('player-register-msg', MISMATCH, true);
        return;
      }
      var payload = {
        inviteCode: codeInput.value,
        handle: document.getElementById('player-register-handle').value,
        password: password,
      };
      // Only invites made before Dec 2026 have no player: then the picker shows.
      if (!document.getElementById('player-register-player-row').hidden) {
        payload.playerId = document.getElementById('player-register-player').value;
      }
      self.setMsg('player-register-msg', 'Registering…', false);
      ApiClient.post('register', payload)
        .then(function (r) {
          ['player-register-password', 'player-register-password2', 'player-register-code'].forEach(function (id) {
            document.getElementById(id).value = '';
          });
          self.setMsg('player-register-msg', '', false);
          self.store(r.sessionToken, r.account);
          register.close();
          self.brief('Welcome, ' + r.account.handle);
        })
        .catch(function (err) {
          self.setMsg('player-register-msg', err.message || 'Registration failed', true);
        });
    });

    reset.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var handle = document.getElementById('player-reset-handle').value;
      var password = document.getElementById('player-reset-password').value;
      if (password !== document.getElementById('player-reset-password2').value) {
        self.setMsg('player-reset-msg', MISMATCH, true);
        return;
      }
      self.setMsg('player-reset-msg', 'Resetting…', false);
      ApiClient.post('resetPassword', {
        handle: handle,
        resetCode: document.getElementById('player-reset-code').value,
        newPassword: password,
      })
        .then(function () {
          // The reset ended every session of that account; connect with the new password.
          return ApiClient.post('connect', { handle: handle, password: password });
        })
        .then(function (r) {
          ['player-reset-password', 'player-reset-password2', 'player-reset-code'].forEach(function (id) {
            document.getElementById(id).value = '';
          });
          self.setMsg('player-reset-msg', '', false);
          self.store(r.sessionToken, r.account);
          reset.close();
          self.brief('Password changed');
        })
        .catch(function (err) {
          self.setMsg('player-reset-msg', err.message || 'Reset failed', true);
        });
    });

    document.getElementById('player-account-password').addEventListener('click', function () {
      accountDlg.close();
      self.openChangePassword();
    });
    document.getElementById('player-account-switch').addEventListener('click', function () {
      var who = self.account() ? self.account().handle : '';
      accountDlg.close();
      self.signOut().then(function () {
        self.openConnect('', who ? 'Signed out of ' + who + '. Connect with another account.' : '');
      });
    });
    document.getElementById('player-account-signout').addEventListener('click', function () {
      accountDlg.close();
      self.signOut().then(function () {
        self.brief('Signed out');
      });
    });

    change.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var next = document.getElementById('player-password-new').value;
      if (next !== document.getElementById('player-password-new2').value) {
        self.setMsg('player-password-msg', MISMATCH, true);
        return;
      }
      self.setMsg('player-password-msg', 'Changing…', false);
      ApiClient.post('changePassword', {
        currentPassword: document.getElementById('player-password-current').value,
        newPassword: next,
      })
        .then(function () {
          ['player-password-current', 'player-password-new', 'player-password-new2'].forEach(function (id) {
            document.getElementById(id).value = '';
          });
          self.setMsg('player-password-msg', '', false);
          change.close();
          self.brief('Password changed');
        })
        .catch(function (err) {
          var msg = err && err.message ? String(err.message) : '';
          if (/session expired|connect again/i.test(msg)) {
            change.close();
            self.signOut().then(function () {
              self.openConnect('', 'Your session has ended. Connect again.');
            });
            return;
          }
          self.setMsg('player-password-msg', msg || 'Could not change the password', true);
        });
    });
  },

  openDialog: function (dlg) {
    if (!dlg || dlg.open) return;
    if (typeof dlg.showModal === 'function') dlg.showModal();
  },

  openConnect: function (handle, notice) {
    this.setMsg('player-connect-msg', notice || '', false, !!notice);
    this.openDialog(document.getElementById('player-connect-dialog'));
    var handleEl = document.getElementById('player-connect-handle');
    if (handleEl && handle) handleEl.value = handle;
    var focusEl = handle ? document.getElementById('player-connect-password') : handleEl;
    if (focusEl) focusEl.focus();
  },

  /** "You are connected as x on this device; <doing> connects you as <who> instead." */
  otherAccountWarning: function (id, doing, who) {
    var account = this.isSignedIn() ? this.account() : null;
    if (!account || (who && account.handle.toLowerCase() === String(who).toLowerCase())) {
      this.setHint(id, '');
      return;
    }
    this.setHint(
      id,
      'You are connected as <strong>' + this.esc(account.handle) + '</strong> on this device; ' + doing +
        ' connects you as ' + (who ? '<strong>' + this.esc(who) + '</strong>' : 'the new account') + ' instead.'
    );
  },

  /** Register; `code` (from an invite link) fills in the invite code and previews it. */
  openRegister: function (code) {
    this.setMsg('player-register-msg', '', false);
    this.setHint('player-register-invite', '');
    document.getElementById('player-register-player-row').hidden = true;
    document.getElementById('player-register-intro').textContent = code
      ? 'Your invite code is filled in. Choose a nickname and a password.'
      : 'An admin sends you an invite. Choose a nickname and a password.';
    this.otherAccountWarning('player-register-other', 'registering', '');
    var input = document.getElementById('player-register-code');
    input.value = code || '';
    this._previewedCode = '';
    this.openDialog(document.getElementById('player-register-dialog'));
    if (code) {
      this.previewInvite();
      document.getElementById('player-register-handle').focus();
    } else {
      input.focus();
    }
  },

  /** Says which player the typed or linked invite code registers (no sign-in needed). */
  previewInvite: function () {
    var self = this;
    var code = String(document.getElementById('player-register-code').value || '').trim();
    if (!code || code === this._previewedCode) return;
    this._previewedCode = code;
    this.setHint('player-register-invite', 'Checking the invite…');
    ApiClient.post('previewInvite', { inviteCode: code })
      .then(function (r) {
        if (code !== self._previewedCode) return;
        var invite = (r && r.invite) || {};
        if (invite.playerName) {
          document.getElementById('player-register-player-row').hidden = true;
          self.setHint('player-register-invite', 'You are registering as <strong>' + self.esc(invite.playerName) + '</strong>.');
        } else {
          self.setHint('player-register-invite', 'Choose which player you are.');
          self.loadPlayerPicker();
        }
      })
      .catch(function (err) {
        if (code !== self._previewedCode) return;
        self.setHint('player-register-invite', self.esc((err && err.message) || 'Invite code not recognised'));
      });
  },

  /** Only for invites made before Dec 2026, which don't name a player. */
  loadPlayerPicker: function () {
    var self = this;
    var row = document.getElementById('player-register-player-row');
    var select = document.getElementById('player-register-player');
    row.hidden = false;
    select.innerHTML = '<option value="">Loading players…</option>';
    ApiClient.get({ action: 'getPlayers' })
      .then(function (r) {
        var players = (r.players || []).filter(function (p) {
          return p && p.playerId && !p.claimed && String(p.playerId).indexOf('wo:') !== 0;
        });
        if (!players.length) {
          select.innerHTML = '<option value="">No unclaimed players</option>';
          return;
        }
        select.innerHTML =
          '<option value="">Choose your name</option>' +
          players
            .map(function (p) {
              return '<option value="' + self.esc(p.playerId) + '">' + self.esc(p.playerName || p.playerId) + '</option>';
            })
            .join('');
      })
      .catch(function () {
        select.innerHTML = '<option value="">Could not load players</option>';
      });
  },

  /** Reset password; `link` ({ code, handle }, from a reset link or Forgot password?) fills them in. */
  openReset: function (link) {
    link = link || {};
    this.setMsg('player-reset-msg', '', false);
    document.getElementById('player-reset-hint').textContent = link.code
      ? 'Your nickname and reset code are filled in. Choose a new password.'
      : 'Ask an admin for a one-time reset code, then choose a new password.';
    this.otherAccountWarning('player-reset-other', 'resetting', link.handle || '');
    document.getElementById('player-reset-handle').value = link.handle || '';
    document.getElementById('player-reset-code').value = link.code || '';
    this.openDialog(document.getElementById('player-reset-dialog'));
    var focusId = !link.handle ? 'player-reset-handle' : !link.code ? 'player-reset-code' : 'player-reset-password';
    document.getElementById(focusId).focus();
  },

  openAccount: function () {
    var account = this.isSignedIn() ? this.account() : null;
    if (!account) {
      this.openConnect();
      return;
    }
    document.getElementById('player-account-title').textContent = 'Connected as ' + account.handle;
    var bits = [];
    if (account.playerName) bits.push(account.playerName);
    if (account.isAdmin) bits.push('Admin');
    else if (account.isApprover) bits.push('Approver');
    document.getElementById('player-account-meta').textContent = bits.join(' · ');
    this.openDialog(document.getElementById('player-account-dialog'));
  },

  openChangePassword: function () {
    this.setMsg('player-password-msg', '', false);
    this.openDialog(document.getElementById('player-password-dialog'));
    document.getElementById('player-password-current').focus();
  },

  /**
   * An invite link (?invite=<code>) opens Register; a reset link (?reset=<code>&handle=<nickname>)
   * opens Reset password. The parameters come out of the address so a reload, bookmark or
   * screenshot doesn't carry the code.
   */
  openCodeFromLink: function () {
    var url;
    try {
      url = new URL(window.location.href);
    } catch (e) {
      return;
    }
    var invite = String(url.searchParams.get('invite') || '').trim();
    var reset = String(url.searchParams.get('reset') || '').trim();
    var handle = String(url.searchParams.get('handle') || '').trim();
    if (!invite && !reset) return;
    ['invite', 'reset', 'handle'].forEach(function (k) {
      url.searchParams.delete(k);
    });
    try {
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    } catch (e) {
      /* ignore */
    }
    if (reset) this.openReset({ code: reset, handle: handle });
    else this.openRegister(invite);
  },

  bindNav: function () {
    if (this._navBound) return;
    this._navBound = true;
    var self = this;
    document.addEventListener('click', function (e) {
      if (e.target.closest('.nav-account-connect')) {
        e.preventDefault();
        self.openConnect();
        return;
      }
      if (e.target.closest('.nav-account-register')) {
        e.preventDefault();
        self.openRegister();
        return;
      }
      if (e.target.closest('.nav-account-who')) {
        e.preventDefault();
        self.openAccount();
        return;
      }
      if (e.target.closest('.nav-account-signout')) {
        e.preventDefault();
        self.signOut();
      }
    });
  },
};

document.addEventListener('DOMContentLoaded', function () {
  PlayerSession.init();
});
