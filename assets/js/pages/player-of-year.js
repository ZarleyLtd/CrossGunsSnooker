// Player of the Year (admin only): a point for every frame won across the comps
// chosen in Settings. Tap a player for their matches. Data: getPlayerOfYear;
// Settings saves with setPlayerOfYearComps.

var PlayerOfYearPage = (function () {
  var el = {};
  var data = null;
  var loading = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isAdmin() {
    return typeof AdminMode !== 'undefined' && AdminMode.isUnlocked();
  }

  function setMsg(text, isErr) {
    if (!el.msg) return;
    el.msg.textContent = text || '';
    el.msg.className = 'msg' + (isErr ? ' msg--warning' : '');
    el.msg.hidden = !text;
  }

  function compsById() {
    var map = {};
    (data && data.comps ? data.comps : []).forEach(function (c) { map[c.seasonId] = c; });
    return map;
  }

  /** Comps in play order: earliest dated match first; comps with no dates last, by name. */
  function compOrder(a, b) {
    var da = a.firstDate || '9999-12-31';
    var db = b.firstDate || '9999-12-31';
    if (da !== db) return da < db ? -1 : 1;
    return String(a.name).localeCompare(String(b.name));
  }

  /** League game week number, or the knockout round's place in the bracket. */
  function roundKey(label) {
    var s = String(label || '').trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    if (typeof KnockoutRounds !== 'undefined') {
      var k = Number(KnockoutRounds.sortKeyFor(s));
      if (Number.isFinite(k)) return k;
    }
    return 1e9;
  }

  function sortOrderOf(m) {
    return m.sortOrder == null ? 1e9 : m.sortOrder;
  }

  function byDate(a, b) {
    var da = a.matchDate || '9999-12-31';
    var db = b.matchDate || '9999-12-31';
    if (da !== db) return da < db ? -1 : 1;
    return sortOrderOf(a) - sortOrderOf(b);
  }

  function byRound(a, b) {
    return roundKey(a.roundLabel) - roundKey(b.roundLabel) || byDate(a, b);
  }

  /** A player's matches: comp by comp; by date, or by round where some have no date. */
  function matchesFor(playerId) {
    var comps = compsById();
    var groups = {};
    (data.matches || []).forEach(function (m) {
      if (m.playerAId !== playerId && m.playerBId !== playerId) return;
      (groups[m.seasonId] = groups[m.seasonId] || []).push(m);
    });
    var out = [];
    Object.keys(groups)
      .map(function (id) { return comps[id] || { seasonId: id, name: id, firstDate: null }; })
      .sort(compOrder)
      .forEach(function (comp) {
        var list = groups[comp.seasonId];
        var allDated = list.every(function (m) { return !!m.matchDate; });
        list.sort(allDated ? byDate : byRound);
        list.forEach(function (m) {
          var isA = m.playerAId === playerId;
          out.push({
            date: m.matchDate,
            comp: comp.name,
            opponent: isA ? m.playerBName : m.playerAName,
            mine: isA ? m.scoreA : m.scoreB,
            theirs: isA ? m.scoreB : m.scoreA,
          });
        });
      });
    return out;
  }

  function formatDate(iso) {
    if (!iso) return '–';
    return typeof Formatters !== 'undefined' ? Formatters.formatMatchDateDisplay(iso) || iso : iso;
  }

  function renderSummary() {
    var included = (data.comps || []).filter(function (c) { return c.included; }).sort(compOrder);
    if (!included.length) {
      el.summary.innerHTML = 'No comps are counted yet. Choose them in <strong>Settings</strong>.';
      return;
    }
    el.summary.innerHTML =
      'Counting ' + included.length + ' comp' + (included.length === 1 ? '' : 's') + ': ' +
      included.map(function (c) { return esc(c.name); }).join(', ') + '.';
  }

  function renderTable() {
    var players = data.players || [];
    if (!players.length) {
      el.body.innerHTML = '<tr><td colspan="4" class="poty-table__empty">No matches played in the counted comps.</td></tr>';
      return;
    }
    var counts = {};
    players.forEach(function (p) { counts[p.position] = (counts[p.position] || 0) + 1; });
    el.body.innerHTML = players
      .map(function (p) {
        // Every position keeps a slot for "=" (hidden unless level), so the digits line up.
        var tied = counts[p.position] > 1;
        return (
          '<tr class="poty-table__row" tabindex="0" role="button" data-help="poty.row" data-player-id="' + esc(p.playerId) + '">' +
          '<td class="poty-table__pos">' + esc(p.position) +
          '<span class="poty-table__tie' + (tied ? '' : ' poty-table__tie--none') + '"' + (tied ? '' : ' aria-hidden="true"') + '>=</span></td>' +
          '<td class="poty-table__name">' + esc(p.playerName) + '</td>' +
          '<td class="poty-table__num">' + esc(p.matches) + '</td>' +
          '<td class="poty-table__num poty-table__frames">' + esc(p.frames) + '</td>' +
          '</tr>'
        );
      })
      .join('');
  }

  function render() {
    renderSummary();
    renderTable();
  }

  function load() {
    if (loading) return;
    loading = true;
    setMsg('Loading…');
    ApiClient.post('getPlayerOfYear', {})
      .then(function (r) {
        data = r;
        setMsg('');
        render();
      })
      .catch(function (err) {
        setMsg(err.message || 'Could not load Player of the Year.', true);
      })
      .then(function () {
        loading = false;
      });
  }

  function openPlayer(playerId) {
    if (!data) return;
    var player = (data.players || []).filter(function (p) { return p.playerId === playerId; })[0];
    if (!player) return;
    var rows = matchesFor(playerId);
    el.playerTitle.textContent = player.playerName;
    el.playerMeta.textContent =
      player.matches + ' match' + (player.matches === 1 ? '' : 'es') + ' · ' +
      player.frames + ' frame' + (player.frames === 1 ? '' : 's') + ' won';
    el.playerBody.innerHTML = rows
      .map(function (r) {
        var won = r.mine > r.theirs;
        return (
          '<tr class="' + (won ? 'poty-matches__win' : '') + '">' +
          '<td class="poty-matches__date">' + esc(formatDate(r.date)) + '</td>' +
          '<td>' + esc(r.opponent) + '</td>' +
          '<td class="poty-matches__comp">' + esc(r.comp) + '</td>' +
          '<td class="poty-matches__score">' + esc(r.mine + '–' + r.theirs) + '</td>' +
          '</tr>'
        );
      })
      .join('');
    el.playerDialog.showModal();
  }

  function openSettings() {
    if (!data) return;
    // Counted comps first, then the rest; each earliest first. Ordered only on
    // opening, so ticking a box doesn't move its row.
    var comps = (data.comps || []).slice().sort(function (a, b) {
      if (a.included !== b.included) return a.included ? -1 : 1;
      return compOrder(a, b);
    });
    el.compList.innerHTML = comps
      .map(function (c) {
        var meta = [c.competitionType === 'knockout' ? 'Knockout' : 'League'];
        meta.push(c.played + ' played');
        if (c.isCurrent) meta.push('current');
        return (
          '<label class="poty-comps__row">' +
          '<input type="checkbox" value="' + esc(c.seasonId) + '"' + (c.included ? ' checked' : '') + ' />' +
          '<span class="poty-comps__name">' + esc(c.name) + '</span>' +
          '<span class="poty-comps__meta">' + esc(meta.join(' · ')) + '</span>' +
          '</label>'
        );
      })
      .join('');
    el.settingsMsg.hidden = true;
    el.settingsDialog.showModal();
  }

  function saveSettings(e) {
    e.preventDefault();
    var ids = Array.prototype.map.call(
      el.compList.querySelectorAll('input[type="checkbox"]:checked'),
      function (cb) { return cb.value; }
    );
    el.settingsSave.disabled = true;
    el.settingsMsg.textContent = 'Saving…';
    el.settingsMsg.className = 'msg';
    el.settingsMsg.hidden = false;
    ApiClient.post('setPlayerOfYearComps', { seasonIds: ids })
      .then(function () {
        el.settingsDialog.close();
        load();
      })
      .catch(function (err) {
        el.settingsMsg.textContent = err.message || 'Could not save.';
        el.settingsMsg.className = 'msg msg--warning';
      })
      .then(function () {
        el.settingsSave.disabled = false;
      });
  }

  function syncGate() {
    var ok = isAdmin();
    el.gate.hidden = ok;
    el.panel.hidden = !ok;
    if (!ok) {
      if (el.playerDialog.open) el.playerDialog.close();
      if (el.settingsDialog.open) el.settingsDialog.close();
      return;
    }
    if (!data) load();
  }

  function bind() {
    el.settingsBtn.addEventListener('click', openSettings);
    el.body.addEventListener('click', function (e) {
      var tr = e.target.closest('tr[data-player-id]');
      if (tr) openPlayer(tr.getAttribute('data-player-id'));
    });
    el.body.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var tr = e.target.closest('tr[data-player-id]');
      if (!tr) return;
      e.preventDefault();
      openPlayer(tr.getAttribute('data-player-id'));
    });
    el.playerClose.addEventListener('click', function () { el.playerDialog.close(); });
    el.settingsForm.addEventListener('submit', saveSettings);
    el.settingsCancel.addEventListener('click', function () { el.settingsDialog.close(); });
  }

  function init() {
    var root = document.getElementById('playerOfYearRoot');
    if (!root) return;
    [
      ['gate', 'potyGate'], ['panel', 'potyPanel'], ['msg', 'potyMsg'], ['summary', 'potySummary'],
      ['body', 'potyBody'], ['settingsBtn', 'potySettingsBtn'],
      ['playerDialog', 'potyPlayerDialog'], ['playerTitle', 'potyPlayerTitle'],
      ['playerMeta', 'potyPlayerMeta'], ['playerBody', 'potyPlayerBody'], ['playerClose', 'potyPlayerClose'],
      ['settingsDialog', 'potySettingsDialog'], ['settingsForm', 'potySettingsForm'],
      ['compList', 'potyCompList'], ['settingsMsg', 'potySettingsMsg'],
      ['settingsSave', 'potySettingsSave'], ['settingsCancel', 'potySettingsCancel'],
    ].forEach(function (pair) { el[pair[0]] = document.getElementById(pair[1]); });
    bind();
    var evt = typeof AdminMode !== 'undefined' ? AdminMode.EVENT_NAME : 'crossguns-admin-mode-changed';
    window.addEventListener(evt, syncGate);
    syncGate();
  }

  return { init: init };
})();
