// Admin — player accounts, invites (each names a player) and password reset codes.
// New codes are shown once in CodeDialog (components/code-dialog.js), with a message to share.

var AdminAccountsPage = (function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatWhen(value) {
    return CodeDialog.formatWhen(value);
  }

  var self = {
    accounts: [],
    openAccountId: '',

    adminEvt: function () {
      return typeof AdminMode !== 'undefined' ? AdminMode.EVENT_NAME : 'crossguns-admin-mode-changed';
    },

    init: function () {
      this.cacheEls();
      var me = this;
      window.addEventListener(this.adminEvt(), function () {
        me.syncGate();
      });
      document.getElementById('adminAcIssue').addEventListener('click', function () {
        me.issue();
      });
      if (this.el.accountClose) {
        this.el.accountClose.addEventListener('click', function () {
          me.closeAccount();
        });
      }
      if (this.el.accountModal) {
        this.el.accountModal.addEventListener('click', function (e) {
          if (e.target === me.el.accountModal) me.closeAccount();
        });
      }
      if (this.el.toggleAdmin) {
        this.el.toggleAdmin.addEventListener('click', function () {
          me.toggleAdmin();
        });
      }
      if (this.el.toggleApprover) {
        this.el.toggleApprover.addEventListener('click', function () {
          me.toggleApprover();
        });
      }
      if (this.el.resetBtn) {
        this.el.resetBtn.addEventListener('click', function () {
          me.issueReset();
        });
      }
      if (this.el.disableBtn) {
        this.el.disableBtn.addEventListener('click', function () {
          me.disableOpen();
        });
      }
      if (this.el.deleteBtn) {
        this.el.deleteBtn.addEventListener('click', function () {
          me.deleteOpen();
        });
      }
      this.syncGate();
    },

    cacheEls: function () {
      this.el = {
        gate: document.getElementById('adminAccountsGate'),
        panel: document.getElementById('adminAccountsPanel'),
        msg: document.getElementById('adminAcMsg'),
        player: document.getElementById('adminAcPlayer'),
        invites: document.getElementById('adminAcInvites'),
        accounts: document.getElementById('adminAcAccounts'),
        accountModal: document.getElementById('adminAcAccountModal'),
        accountTitle: document.getElementById('adminAcAccountTitle'),
        accountMeta: document.getElementById('adminAcAccountMeta'),
        accountClose: document.getElementById('adminAcAccountClose'),
        accountMsg: document.getElementById('adminAcAccountMsg'),
        accountHint: document.getElementById('adminAcAccountHint'),
        toggleAdmin: document.getElementById('adminAcToggleAdmin'),
        toggleApprover: document.getElementById('adminAcToggleApprover'),
        resetBtn: document.getElementById('adminAcReset'),
        disableBtn: document.getElementById('adminAcDisable'),
        deleteBtn: document.getElementById('adminAcDelete'),
      };
    },

    flash: function (text, isErr) {
      if (!this.el.msg) return;
      this.el.msg.textContent = text || '';
      this.el.msg.className = 'msg' + (isErr ? ' msg--warning' : ' msg--success');
      this.el.msg.hidden = !text;
    },

    dialogMsg: function (text, isErr) {
      if (!this.el.accountMsg) return;
      this.el.accountMsg.textContent = text || '';
      this.el.accountMsg.className = 'msg' + (isErr ? ' msg--warning' : ' msg--success');
      this.el.accountMsg.hidden = !text;
    },

    syncGate: function () {
      var ok = typeof AdminMode !== 'undefined' && AdminMode.isUnlocked();
      if (this.el.gate) this.el.gate.hidden = ok;
      if (this.el.panel) this.el.panel.hidden = !ok;
      if (!ok) this.closeAccount();
      if (ok) this.load();
    },

    load: function () {
      var me = this;
      if (typeof AdminMode === 'undefined' || !AdminMode.isUnlocked()) return Promise.resolve();
      // The picker loads on its own, so a failing list never leaves it on "Loading players…".
      var players = ApiClient.get({ action: 'getPlayers' })
        .then(function (data) {
          me.renderPlayerPicker((data && data.players) || []);
        })
        .catch(function () {
          if (me.el.player) me.el.player.innerHTML = '<option value="">Could not load players</option>';
        });
      var lists = Promise.all([ApiClient.post('listAccounts', {}), ApiClient.post('listInvites', {})])
        .then(function (results) {
          me.flash('', false);
          me.accounts = results[0].accounts || [];
          me.renderAccounts(me.accounts);
          me.renderInvites(results[1].invites || []);
          if (me.openAccountId) me.refreshOpenAccount(true);
        })
        .catch(function (err) {
          me.flash(err.message || 'Could not load accounts', true);
        });
      return Promise.all([players, lists]);
    },

    accountById: function (id) {
      return this.accounts.find(function (row) {
        return row.id === id;
      });
    },

    renderAccounts: function (accounts) {
      var me = this;
      var host = this.el.accounts;
      if (!host) return;
      if (!accounts.length) {
        host.innerHTML = '<p class="admin-player-picks__hint"><em>No player accounts yet.</em></p>';
        return;
      }
      host.innerHTML = accounts
        .map(function (account) {
          var meta = [];
          if (account.playerName) meta.push(account.playerName);
          if (account.disabled) meta.push('disabled');
          if (account.lastSeenAt) meta.push('last seen ' + formatWhen(account.lastSeenAt));
          var badge = account.isAdmin
            ? 'Admin'
            : account.isApprover
              ? 'Approver'
              : (account.disabled ? 'Disabled' : '');
          return (
            '<button type="button" class="admin-ac-row" data-help="accounts.account" data-account="' + esc(account.id) + '">' +
            '<span class="admin-ac-row__text">' +
            '<span class="admin-ac-row__title">' + esc(account.handle) + '</span>' +
            '<span class="admin-ac-row__meta">' + esc(meta.join(' · ')) + '</span>' +
            '</span>' +
            (badge ? '<span class="admin-ac-row__badge">' + esc(badge) + '</span>' : '') +
            '</button>'
          );
        })
        .join('');
      host.querySelectorAll('[data-account]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          me.openAccount(btn.getAttribute('data-account'));
        });
      });
    },

    renderInvites: function (invites) {
      var me = this;
      var host = this.el.invites;
      if (!host) return;
      if (!invites.length) {
        host.innerHTML = '<p class="admin-player-picks__hint"><em>No unused codes.</em></p>';
        return;
      }
      host.innerHTML = invites
        .map(function (invite) {
          var title = invite.purpose === 'reset'
            ? 'Reset code' + (invite.handle ? ' for ' + invite.handle : '')
            : 'Invite' + (invite.playerName ? ' for ' + invite.playerName : '');
          var meta = [];
          if (invite.label) meta.push(invite.label);
          meta.push('expires ' + formatWhen(invite.expiresAt));
          return (
            '<div class="admin-ac-row">' +
            '<span class="admin-ac-row__text">' +
            '<span class="admin-ac-row__title">' + esc(title) + '</span>' +
            '<span class="admin-ac-row__meta">' + esc(meta.join(' · ')) + '</span>' +
            '</span>' +
            '<button type="button" class="btn admin-ac-btn" data-help="accounts.revoke" data-revoke="' + esc(invite.id) + '">Revoke</button>' +
            '</div>'
          );
        })
        .join('');
      host.querySelectorAll('[data-revoke]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ApiClient.post('revokeInvite', { inviteId: btn.getAttribute('data-revoke') })
            .then(function () {
              me.flash('Code revoked.', false);
              me.load();
            })
            .catch(function (err) {
              me.flash(err.message || 'Could not revoke code', true);
            });
        });
      });
    },

    /** Players without an account (and not walkovers), for New invite. Keeps the current choice. */
    renderPlayerPicker: function (players) {
      var select = this.el.player;
      if (!select) return;
      var keep = select.value;
      var open = players
        .filter(function (p) {
          return p && p.playerId && !p.claimed && String(p.playerId).indexOf('wo:') !== 0;
        })
        .sort(function (a, b) {
          return String(a.playerName || a.playerId).localeCompare(String(b.playerName || b.playerId));
        });
      if (!open.length) {
        select.innerHTML = '<option value="">Every player has an account</option>';
        return;
      }
      select.innerHTML =
        '<option value="">Choose a player</option>' +
        open
          .map(function (p) {
            return '<option value="' + esc(p.playerId) + '">' + esc(p.playerName || p.playerId) + '</option>';
          })
          .join('');
      if (keep && open.some(function (p) { return String(p.playerId) === keep; })) select.value = keep;
    },

    openAccount: function (id) {
      var account = this.accountById(id);
      if (!account || !this.el.accountModal) return;
      this.openAccountId = id;
      this.fillDialog(account, false);
      this.el.accountModal.hidden = false;
      this.el.accountModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    },

    closeAccount: function () {
      this.openAccountId = '';
      if (!this.el.accountModal) return;
      this.el.accountModal.classList.remove('is-open');
      this.el.accountModal.hidden = true;
      document.body.style.overflow = '';
    },

    refreshOpenAccount: function (keepCode) {
      if (!this.openAccountId || !this.el.accountModal || this.el.accountModal.hidden) return;
      var account = this.accountById(this.openAccountId);
      if (!account) {
        this.closeAccount();
        return;
      }
      this.fillDialog(account, keepCode);
    },

    fillDialog: function (account, keepCode) {
      if (this.el.accountTitle) this.el.accountTitle.textContent = account.handle;
      var bits = [];
      if (account.playerName) bits.push(account.playerName);
      bits.push(account.isAdmin ? 'Admin' : account.isApprover ? 'Approver' : 'Player');
      if (account.disabled) bits.push('Disabled');
      if (account.lastSeenAt) bits.push('last seen ' + formatWhen(account.lastSeenAt));
      if (this.el.accountMeta) this.el.accountMeta.textContent = bits.join(' · ');
      if (this.el.accountHint) {
        this.el.accountHint.textContent = account.disabled
          ? 'This account is disabled. They are signed out and cannot connect. Delete it to make ' +
            (account.playerName ? account.playerName : 'its player') + ' free for a new invite; their results and breaks stay as they are.'
          : 'Admin accounts can manage the league while they are signed in. Approver accounts can enter, edit, and approve scores for any match. Those scores are approved immediately. They cannot use the other admin tools. A reset code is used once and lasts 24 hours; you send them a link that fills it in.';
      }
      if (this.el.toggleAdmin) {
        this.el.toggleAdmin.textContent = account.isAdmin ? 'Remove admin' : 'Make admin';
        this.el.toggleAdmin.hidden = !!account.disabled;
      }
      if (this.el.toggleApprover) {
        this.el.toggleApprover.textContent = account.isApprover ? 'Remove approver' : 'Make approver';
        this.el.toggleApprover.hidden = !!account.disabled;
      }
      if (this.el.resetBtn) this.el.resetBtn.hidden = !!account.disabled;
      if (this.el.disableBtn) this.el.disableBtn.hidden = !!account.disabled;
      if (this.el.deleteBtn) this.el.deleteBtn.hidden = !account.disabled;
      if (!keepCode) this.dialogMsg('', false);
    },

    toggleAdmin: function () {
      var me = this;
      var account = this.accountById(this.openAccountId);
      if (!account) return;
      var next = !account.isAdmin;
      var title = next
        ? 'Make ' + account.handle + ' an admin?'
        : 'Remove admin from ' + account.handle + '?';
      var message = next
        ? 'They will be able to manage the league while signed in.'
        : 'They will keep their player account.';
      if (next && account.isApprover) {
        title = 'Make ' + account.handle + ' an admin instead of an approver?';
      }
      ConfirmDialog.show({
        title: title,
        message: message,
        confirmLabel: next ? 'Make admin' : 'Remove admin',
        danger: !next,
      })
        .then(function (ok) {
          if (!ok) return;
          me.dialogMsg(next ? 'Updating admin…' : 'Removing admin…', false);
          return me.setAdmin(account, next);
        });
    },

    setAdmin: function (account, next) {
      var me = this;
      return ApiClient.post('setAccountAdmin', { accountId: account.id, isAdmin: next })
        .then(function () {
          return me.load();
        })
        .then(function () {
          var text = next
            ? account.handle + ' is now an admin.'
            : account.handle + ' is no longer an admin.';
          me.dialogMsg(text, false);
          me.flash(text, false);
        })
        .catch(function (err) {
          me.dialogMsg(err.message || 'Could not update admin', true);
        });
    },

    toggleApprover: function () {
      var me = this;
      var account = this.accountById(this.openAccountId);
      if (!account) return;
      var next = !account.isApprover;
      var title = next
        ? 'Make ' + account.handle + ' an approver?'
        : 'Remove approver from ' + account.handle + '?';
      var message = next
        ? 'They will be able to enter, edit, and approve scores for any match. Those scores are approved immediately. They will not be able to use the other admin tools.'
        : 'They will keep their player account.';
      if (next && account.isAdmin) {
        title = 'Make ' + account.handle + ' an approver instead of an admin?';
        message = 'They will be able to enter, edit, and approve scores, and will lose the other admin tools.';
      }
      ConfirmDialog.show({
        title: title,
        message: message,
        confirmLabel: next ? 'Make approver' : 'Remove approver',
        danger: !next || !!account.isAdmin,
      })
        .then(function (ok) {
          if (!ok) return;
          me.dialogMsg(next ? 'Updating approver…' : 'Removing approver…', false);
          return me.setApprover(account, next);
        });
    },

    setApprover: function (account, next) {
      var me = this;
      return ApiClient.post('setAccountApprover', { accountId: account.id, isApprover: next })
        .then(function () {
          return me.load();
        })
        .then(function () {
          var text = next
            ? account.handle + ' is now an approver.'
            : account.handle + ' is no longer an approver.';
          me.dialogMsg(text, false);
          me.flash(text, false);
        })
        .catch(function (err) {
          me.dialogMsg(err.message || 'Could not update approver', true);
        });
    },

    issueReset: function () {
      var me = this;
      var account = this.accountById(this.openAccountId);
      if (!account) return;
      ConfirmDialog.show({
        title: 'Make a reset code for ' + account.handle + '?',
        message: 'You send them a link that opens Reset password with their nickname and the code filled in. It works once, for 24 hours.',
        confirmLabel: 'Make reset code',
      })
        .then(function (ok) {
          if (!ok) return;
          me.dialogMsg('Making a reset code…', false);
          return ApiClient.post('issueInvite', { purpose: 'reset', accountId: account.id }).then(function (r) {
            me.dialogMsg('', false);
            var handle = r.handle || account.handle;
            var link = CodeDialog.resetLink(r.code, handle);
            CodeDialog.show({
              title: 'Reset code for ' + handle,
              intro: 'Send this to <strong>' + esc(handle) + '</strong> so they can choose a new password.',
              code: r.code,
              expiresAt: r.expiresAt,
              link: link,
              message: CodeDialog.resetMessage({ handle: handle, link: link, code: r.code, expiresAt: r.expiresAt }),
              shareLabel: 'Share code',
            });
            return me.load();
          });
        })
        .catch(function (err) {
          me.dialogMsg(err.message || 'Could not make a reset code', true);
        });
    },

    disableOpen: function () {
      var me = this;
      var account = this.accountById(this.openAccountId);
      if (!account) return;
      ConfirmDialog.show({
        title: 'Disable ' + account.handle + '?',
        message: 'They will be signed out and will not be able to connect.',
        confirmLabel: 'Disable',
        danger: true,
      })
        .then(function (ok) {
          if (!ok) return;
          me.dialogMsg('Disabling…', false);
          return ApiClient.post('disableAccount', { accountId: account.id }).then(function () {
            me.closeAccount();
            // After the reload, which clears the message line.
            return me.load().then(function () { me.flash('Account disabled.', false); });
          });
        })
        .catch(function (err) {
          me.dialogMsg(err.message || 'Could not disable account', true);
        });
    },

    /** Disabled accounts only: frees the player for a new invite. Results and other player records stay. */
    deleteOpen: function () {
      var me = this;
      var account = this.accountById(this.openAccountId);
      if (!account || !account.disabled) return;
      ConfirmDialog.show({
        title: 'Delete ' + account.handle + '?',
        message: 'The account is deleted for good. ' +
          (account.playerName ? account.playerName : 'Its player') +
          ' can then be invited again. Their results, breaks and handicaps are not changed.',
        confirmLabel: 'Delete',
        danger: true,
      })
        .then(function (ok) {
          if (!ok) return;
          me.dialogMsg('Deleting…', false);
          return ApiClient.post('deleteAccount', { accountId: account.id }).then(function () {
            me.closeAccount();
            return me.load().then(function () {
              me.flash('Account deleted.' + (account.playerName ? ' ' + account.playerName + ' can be invited again.' : ''), false);
            });
          });
        })
        .catch(function (err) {
          me.dialogMsg(err.message || 'Could not delete account', true);
        });
    },

    issue: function () {
      var me = this;
      var playerId = this.el.player ? this.el.player.value : '';
      if (!playerId) {
        this.flash('Choose the player this invite is for.', true);
        if (this.el.player) this.el.player.focus();
        return;
      }
      this.flash('Making an invite…', false);
      ApiClient.post('issueInvite', { purpose: 'register', playerId: playerId })
        .then(function (r) {
          me.flash('', false);
          var link = CodeDialog.inviteLink(r.code);
          CodeDialog.show({
            title: 'Invite for ' + r.playerName,
            intro: 'Send this to <strong>' + esc(r.playerName) + '</strong>. The link opens Register with the code filled in.',
            code: r.code,
            expiresAt: r.expiresAt,
            link: link,
            message: CodeDialog.inviteMessage({ playerName: r.playerName, link: link, code: r.code, expiresAt: r.expiresAt }),
            shareLabel: 'Share invite',
          });
          if (me.el.player) me.el.player.value = '';
          me.load();
        })
        .catch(function (err) {
          me.flash(err.message || 'Could not make an invite', true);
        });
    },
  };

  return self;
})();
