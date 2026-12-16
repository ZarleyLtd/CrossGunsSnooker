/**
 * CodeDialog: shows a freshly made invite or reset code once, with a Share button that sends one
 * message holding everything the other person needs (the link, the code and what to do), plus
 * Copy code and Copy link. Where the device has no share sheet, Share says Copy message.
 * Pattern: cursor-sites-shared/account/USER_ACCOUNT.md, "Sending invites and reset codes"
 * (Alex's code-dialog.js is the reference).
 *
 * CodeDialog.show({ title, intro (html), code, expiresAt, link?, message?, shareLabel? })
 * CodeDialog.inviteLink(code)          -> index.html?invite=<code> (opens Register, code filled in)
 * CodeDialog.resetLink(code, handle)   -> index.html?reset=<code>&handle=<nickname>
 * CodeDialog.inviteMessage({ playerName, link, code, expiresAt })   (no playerName: { role } for a non-player account)
 * CodeDialog.resetMessage({ handle, link, code, expiresAt })
 * CodeDialog.formatWhen(value)         -> "16 Dec 2026, 14:05" in the device's locale
 *
 * Keep the button names in the messages the same as on the forms (player-session.js).
 */
var CodeDialog = (function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatWhen(value) {
    if (!value) return '';
    var d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    try {
      return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    } catch (e) {
      return d.toLocaleString();
    }
  }

  function tell(text, anchor) {
    if (typeof BriefMessage !== 'undefined') BriefMessage.show(text, anchor, { durationMs: 1400 });
  }

  function copy(text, btn, done) {
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      (btn.closest('dialog') || document.body).appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      ta.parentNode.removeChild(ta);
      tell(ok ? done || 'Copied' : 'Select it and copy', btn);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        tell(done || 'Copied', btn);
      }, legacy);
    } else {
      legacy();
    }
  }

  function canShare() {
    return !!(navigator.share && window.isSecureContext !== false);
  }

  function share(text, btn) {
    if (!canShare()) return copy(text, btn, 'Message copied');
    navigator.share({ text: text }).catch(function (err) {
      if (err && err.name === 'AbortError') return; // closed the share sheet
      copy(text, btn, 'Message copied');
    });
  }

  function siteUrl(params) {
    var url = new URL('index.html', window.location.href);
    Object.keys(params).forEach(function (k) {
      url.searchParams.set(k, params[k]);
    });
    return url.href;
  }

  function inviteLink(code) {
    return siteUrl({ invite: code });
  }

  function resetLink(code, handle) {
    return siteUrl({ reset: code, handle: handle });
  }

  /** What the invite lets them do: as a player, or (no playerName) a non-player account with a role. */
  function inviteOpening(o) {
    if (o.playerName) {
      return 'You’re invited to join the CrossGuns Snooker League site as the player ' + o.playerName +
        ', where you can enter your own match scores and breaks.';
    }
    if (o.role === 'admin') {
      return 'You’re invited to join the CrossGuns Snooker League site as an admin, where you can manage the league: comps, players, fixtures and results.';
    }
    if (o.role === 'approver') {
      return 'You’re invited to join the CrossGuns Snooker League site as an approver, where you can enter, edit and approve the scores of any match.';
    }
    return 'You’re invited to make an account on the CrossGuns Snooker League site.';
  }

  function inviteMessage(o) {
    return (
      inviteOpening(o) + '\n\n' +
      '1. Open this link: ' + o.link + '\n' +
      '2. Choose a nickname and a password, then tap Register.\n\n' +
      'If the invite code isn’t filled in for you, tap Menu, then Connect, then "Register with an invite code", and enter: ' +
      o.code + '\n\n' +
      'The code works once, until ' + formatWhen(o.expiresAt) + '.'
    );
  }

  function resetMessage(o) {
    return (
      'Here is how to choose a new password for your CrossGuns account, ' + o.handle + '.\n\n' +
      '1. Open this link: ' + o.link + '\n' +
      '2. Choose a new password, then tap Reset.\n\n' +
      'If your nickname and the reset code aren’t filled in for you, tap Menu, then Connect, then "Forgot password?", and enter your nickname (' +
      o.handle + '), this code and a new password: ' + o.code + '\n\n' +
      'The code works once, until ' + formatWhen(o.expiresAt) + '.'
    );
  }

  function show(opts) {
    var shareLabel = canShare() ? opts.shareLabel || 'Share invite' : 'Copy message';
    var dlg = document.createElement('dialog');
    dlg.className = 'admin-unlock-dialog code-dialog';
    dlg.setAttribute('aria-labelledby', 'code-dialog-title');
    dlg.innerHTML =
      '<button type="button" class="help-toggle help-toggle--corner" data-help-toggle aria-pressed="false" aria-label="Help: tap, then tap a control" title="Help">?</button>' +
      '<div data-help="accounts.codeDialog">' +
      '<h2 id="code-dialog-title" class="admin-unlock-dialog__title">' + esc(opts.title) + '</h2>' +
      '<p>' + opts.intro + '</p>' +
      '<p class="account-code" data-help="accounts.code">' + esc(opts.code) + '</p>' +
      '<p class="code-dialog__row">' +
      (opts.message
        ? '<button type="button" class="btn code-dialog__share" data-help="accounts.shareMessage">' + esc(shareLabel) + '</button>'
        : '') +
      '<button type="button" class="btn code-dialog__copy-code" data-help="accounts.copy">Copy code</button>' +
      '</p>' +
      (opts.link
        ? '<p class="code-dialog__label">Link (fills in the code):</p>' +
          '<p class="code-dialog__row code-dialog__row--link">' +
          '<input class="admin-unlock-dialog__input code-dialog__link" readonly aria-label="Link" value="' + esc(opts.link) + '" />' +
          '<button type="button" class="btn code-dialog__copy-link" data-help="accounts.copyLink">Copy link</button>' +
          '</p>'
        : '') +
      '<p class="code-dialog__expires">Works once, until ' + esc(formatWhen(opts.expiresAt)) +
      '. It is shown only now: if it is lost, make a new one.</p>' +
      '<p class="admin-unlock-dialog__actions"><button type="button" class="btn code-dialog__done" data-help="accounts.done">Done</button></p>' +
      '</div>';
    document.body.appendChild(dlg);

    var shareBtn = dlg.querySelector('.code-dialog__share');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        share(opts.message, shareBtn);
      });
    }
    dlg.querySelector('.code-dialog__copy-code').addEventListener('click', function (e) {
      copy(opts.code, e.currentTarget);
    });
    var copyLink = dlg.querySelector('.code-dialog__copy-link');
    if (copyLink) {
      copyLink.addEventListener('click', function () {
        copy(opts.link, copyLink);
      });
      dlg.querySelector('.code-dialog__link').addEventListener('focus', function (e) {
        e.target.select();
      });
    }
    function remove() {
      if (dlg.open) dlg.close();
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
    }
    dlg.querySelector('.code-dialog__done').addEventListener('click', remove);
    dlg.addEventListener('close', remove); // Escape
    if (typeof dlg.showModal === 'function') dlg.showModal();
    (shareBtn || dlg.querySelector('.code-dialog__copy-code')).focus();
    return dlg;
  }

  return {
    show: show,
    inviteLink: inviteLink,
    resetLink: resetLink,
    inviteMessage: inviteMessage,
    resetMessage: resetMessage,
    formatWhen: formatWhen,
  };
})();
