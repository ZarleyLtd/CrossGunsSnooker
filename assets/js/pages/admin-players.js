// Admin — players list (edit on separate page).

var AdminPlayersPage = (function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPlayerMeta(p) {
    var seasons = Number(p.seasonCount) || 0;
    var matches = Number(p.matchCount) || 0;
    return (
      seasons +
      ' season' +
      (seasons === 1 ? '' : 's') +
      ' · ' +
      matches +
      ' match' +
      (matches === 1 ? '' : 'es')
    );
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /** Comma, or tab when the line has one (a copy from a spreadsheet). */
  function splitCells(line) {
    return line.split(line.indexOf('\t') !== -1 ? '\t' : ',').map(function (c) {
      return c.trim();
    });
  }

  /** Lines of "name" or "name, handicap" → { rows, errors }. */
  function parsePlayerLines(text) {
    var rows = [];
    var errors = [];
    String(text || '').split(/\r?\n/).forEach(function (line, i) {
      if (!line.trim()) return;
      var n = i + 1;
      var cells = splitCells(line);
      while (cells.length > 1 && cells[cells.length - 1] === '') cells.pop();
      var name = cells[0].replace(/\s+/g, ' ');
      if (!name) {
        errors.push('Line ' + n + ': no name');
        return;
      }
      if (cells.length > 2) {
        errors.push('Line ' + n + ': use one comma, between the name and the handicap');
        return;
      }
      var row = { line: n, name: name };
      if (cells.length === 2) {
        if (!/^[+-]?\d+$/.test(cells[1])) {
          errors.push('Line ' + n + ': the handicap "' + cells[1] + '" is not a whole number');
          return;
        }
        row.handicap = parseInt(cells[1], 10);
      }
      rows.push(row);
    });
    return { rows: rows, errors: errors };
  }

  var self = {
    players: [],
    seasons: null,
    el: {},

    adminEvt: function () {
      return typeof AdminMode !== 'undefined' ? AdminMode.EVENT_NAME : 'crossguns-admin-mode-changed';
    },

    cacheEls: function () {
      this.el.gate = document.getElementById('adminPlayersGate');
      this.el.panel = document.getElementById('adminPlayersPanel');
      this.el.msg = document.getElementById('adminPlMsg');
      this.el.list = document.getElementById('adminPlList');
      this.el.addBtn = document.getElementById('adminPlAddBtn');
      this.el.bulkBtn = document.getElementById('adminPlBulkBtn');
      this.el.bulkDialog = document.getElementById('adminPlBulkDialog');
      this.el.bulkForm = document.getElementById('adminPlBulkForm');
      this.el.bulkLines = document.getElementById('adminPlBulkLines');
      this.el.bulkDate = document.getElementById('adminPlBulkDate');
      this.el.bulkMsg = document.getElementById('adminPlBulkMsg');
    },

    bulkFlash: function (text, isErr) {
      var m = this.el.bulkMsg;
      if (!m) return;
      m.textContent = text || '';
      m.className = 'msg' + (isErr ? ' msg--warning' : ' msg--success');
      m.hidden = !text;
    },

    /** The start date of the current comp (a league one first), else today. */
    defaultHandicapDate: function () {
      var me = this;
      var got = me.seasons
        ? Promise.resolve(me.seasons)
        : ApiClient.get({ action: 'getSeasons' }).then(function (r) {
            me.seasons = r.seasons || r.competitions || [];
            return me.seasons;
          });
      return got
        .then(function (seasons) {
          var current = seasons.filter(function (s) {
            return s.isCurrent && /^\d{4}-\d{2}-\d{2}/.test(String(s.startsOn || ''));
          });
          current.sort(function (a, b) {
            var la = String(a.competitionType || 'league') === 'league' ? 0 : 1;
            var lb = String(b.competitionType || 'league') === 'league' ? 0 : 1;
            return la - lb;
          });
          return current.length ? String(current[0].startsOn).slice(0, 10) : todayIso();
        })
        .catch(function () {
          return todayIso();
        });
    },

    openBulk: function () {
      var me = this;
      if (!me.el.bulkDialog) return;
      me.el.bulkLines.value = '';
      me.bulkFlash('', false);
      me.el.bulkDate.value = todayIso();
      me.defaultHandicapDate().then(function (d) {
        if (me.el.bulkDate && !me._bulkDateTouched) me.el.bulkDate.value = d;
      });
      me._bulkDateTouched = false;
      if (typeof me.el.bulkDialog.showModal === 'function') me.el.bulkDialog.showModal();
      me.el.bulkLines.focus();
    },

    closeBulk: function () {
      if (this.el.bulkDialog && typeof this.el.bulkDialog.close === 'function') this.el.bulkDialog.close();
    },

    saveBulk: function (e) {
      if (e) e.preventDefault();
      var me = this;
      if (me._bulkBusy) return;
      var parsed = parsePlayerLines(me.el.bulkLines.value);
      if (parsed.errors.length) {
        me.bulkFlash(parsed.errors.slice(0, 8).join('\n'), true);
        return;
      }
      if (!parsed.rows.length) {
        me.bulkFlash('Enter at least one player.', true);
        return;
      }
      var date = me.el.bulkDate.value;
      var anyHandicap = parsed.rows.some(function (r) {
        return r.handicap != null;
      });
      if (anyHandicap && !date) {
        me.bulkFlash('Choose the date the handicaps start from.', true);
        return;
      }
      me._bulkBusy = true;
      me.bulkFlash('Adding…', false);
      ApiClient.post('addPlayers', { rows: parsed.rows, effectiveDate: date })
        .then(function (r) {
          var added = (r.added || []).length;
          var skipped = r.skipped || [];
          var text = added + ' player' + (added === 1 ? '' : 's') + ' added.';
          if (skipped.length) {
            text += ' Already in the list, so skipped: ' + skipped.join(', ') + '.';
          }
          me.closeBulk();
          me.flash(text, false);
          me.loadPlayers();
        })
        .catch(function (err) {
          me.bulkFlash(err.message || String(err), true);
        })
        .then(function () {
          me._bulkBusy = false;
        });
    },

    flash: function (text, isErr) {
      if (!this.el.msg) return;
      this.el.msg.textContent = text || '';
      this.el.msg.className = 'msg' + (isErr ? ' msg--warning' : ' msg--success');
      this.el.msg.hidden = !text;
    },

    syncGate: function () {
      var ok = typeof AdminMode !== 'undefined' && AdminMode.isUnlocked();
      if (this.el.gate) this.el.gate.hidden = ok;
      if (this.el.panel) this.el.panel.hidden = !ok;
      if (ok) this.loadPlayers();
    },

    renderActionList: function (container, items, options) {
      if (!container) return;
      var opts = options || {};
      if (!items.length) {
        container.innerHTML =
          '<p class="admin-player-picks__hint">' + esc(opts.emptyText || 'No items.') + '</p>' +
          (opts.emptyActionHtml || '');
        if (opts.onEmptyAction) {
          var actionBtn = container.querySelector('[data-empty-action]');
          if (actionBtn) actionBtn.addEventListener('click', opts.onEmptyAction);
        }
        return;
      }
      container.innerHTML = items
        .map(function (item) {
          return (
            '<button type="button" class="admin-player-picks__row admin-item-list__row" data-help="adminPlayers.row" data-id="' +
            esc(item.id) +
            '">' +
            '<span class="admin-player-picks__name">' +
            esc(item.name) +
            '</span>' +
            '<span class="admin-item-list__meta">' +
            esc(item.meta || '') +
            '</span></button>'
          );
        })
        .join('');
      container.querySelectorAll('.admin-item-list__row').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-id');
          if (opts.onClick) opts.onClick(id);
        });
      });
    },

    loadPlayers: function () {
      var me = this;
      if (typeof AdminMode === 'undefined' || !AdminMode.isUnlocked()) return;
      if (this.el.list) {
        this.el.list.innerHTML = '<p class="admin-player-picks__hint"><em>Loading players…</em></p>';
      }
      ApiClient.get({ action: 'getPlayers' })
        .then(function (r) {
          me.players = r.players || [];
          me.renderList();
        })
        .catch(function (e) {
          me.flash(e.message || String(e), true);
          if (me.el.list) {
            me.el.list.innerHTML = '<p class="admin-player-picks__hint">Could not load players.</p>';
          }
        });
    },

    renderList: function () {
      var box = this.el.list;
      if (!box) return;
      var me = this;
      if (!this.players.length) {
        this.renderActionList(box, [], {
          emptyText: 'No players yet.',
          emptyActionHtml:
            '<p style="margin:0.75em 0 0;text-align:center;">' +
            '<button type="button" class="btn" data-empty-action>+ Add Player</button></p>',
          onEmptyAction: function () {
            window.location.href = 'admin-player.html';
          },
        });
        return;
      }
      var items = this.players
        .map(function (p) {
          return {
            id: p.playerId,
            name: p.playerName || p.playerId,
            meta: formatPlayerMeta(p),
          };
        })
        .sort(function (a, b) {
          return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
        });
      this.renderActionList(box, items, {
        onClick: function (id) {
          window.location.href = 'admin-player.html?playerId=' + encodeURIComponent(id);
        },
      });
    },

    bind: function () {
      var me = this;
      if (this.el.addBtn) {
        this.el.addBtn.addEventListener('click', function () {
          window.location.href = 'admin-player.html';
        });
      }
      if (this.el.bulkBtn) {
        this.el.bulkBtn.addEventListener('click', function () {
          me.openBulk();
        });
      }
      if (this.el.bulkForm) {
        this.el.bulkForm.addEventListener('submit', function (e) {
          me.saveBulk(e);
        });
      }
      if (this.el.bulkDate) {
        this.el.bulkDate.addEventListener('input', function () {
          me._bulkDateTouched = true;
        });
      }
      var cancel = document.getElementById('adminPlBulkCancel');
      if (cancel) {
        cancel.addEventListener('click', function () {
          me.closeBulk();
        });
      }
    },

    init: function () {
      if (!document.getElementById('adminPlayersRoot')) return;
      this.cacheEls();
      this.bind();
      var me = this;
      window.addEventListener(this.adminEvt(), function () {
        me.syncGate();
      });
      this.syncGate();
    },
  };

  return { init: function () { self.init(); } };
})();
