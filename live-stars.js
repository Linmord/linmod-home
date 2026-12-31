// Simple non-blocking real-time GitHub stars sync (no MutationObserver, never blocks load)
(function () {
  var SLUGS = [
    'Linmord/ypm-plugin-lingaiyuelx',
    'Linmord/teleai-maas-magpie-plugin',
    'Linmord/fanqie-desktop-enhanced'
  ];
  var LANG_SHORT = { JavaScript: 'JS', TypeScript: 'TS', Go: 'Go', CSS: 'CSS', HTML: 'HTML' };
  var starsMap = {};

  var applying = false;
  function setTextIfDiff(el, next) {
    if (el && el.textContent !== next) el.textContent = next;
  }
  function applyStars() {
    if (!Object.keys(starsMap).length || applying) return;
    applying = true;
    try {
      // Update desk panel metas in order
      var metas = document.querySelectorAll('.desk-proj .dp-meta');
      SLUGS.forEach(function (slug, i) {
        var m = metas[i];
        if (m && starsMap[slug]) {
          var ls = LANG_SHORT[starsMap[slug].lang] || 'JS';
          setTextIfDiff(m, ls + ' · ★' + starsMap[slug].stars);
        }
      });
      // Update Writing project tag ★ numbers (preserve localized suffix text)
      var tags = document.querySelectorAll('#writing-stream .w-entry-tag');
      tags.forEach(function (tag) {
        var txt = tag.textContent;
        if (txt.indexOf('★') === -1) return;
        var card = tag.closest('.w-entry');
        if (!card) return;
        var cardText = card.textContent || '';
        var slug = SLUGS[0];
        SLUGS.forEach(function (s2) {
          var short = s2.split('/')[1];
          if (cardText.indexOf(short) !== -1) slug = s2;
        });
        if (starsMap[slug]) {
          setTextIfDiff(tag, txt.replace(/★\s*\d+/, '★' + starsMap[slug].stars));
        }
      });
    } finally {
      applying = false;
    }
  }

  function watchWritingRerender() {
    var stream = document.getElementById('writing-stream');
    if (!stream || typeof MutationObserver === 'undefined') return;
    // Re-apply real numbers whenever app.js re-renders the stream (view switch, filter, language change)
    var obs = new MutationObserver(function (records) {
      // Ignore mutations produced by our own text updates (prevents self-trigger loops)
      var ours = true;
      for (var i = 0; i < records.length; i++) {
        var t = records[i].target;
        if (!(t && t.classList && t.classList.contains('w-entry-tag'))) { ours = false; break; }
      }
      if (!ours) applyStars();
    });
    obs.observe(stream, { childList: true });
  }

  function fetchStars() {
    // Try same-origin Pages Function first; if absent (e.g. local static preview 404), fall back to Worker
    var urls = ['/api/stars', 'https://aitsuki-presence.w2638301509.workers.dev/stars'];
    function tryFetch(i) {
      return fetch(urls[i] + '?_=' + Date.now(), { signal: AbortSignal.timeout(9000), cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('http');
          return r.json().then(function (j) {
            if (!j || !j.repos) throw new Error('bad payload');
            return j; // parsed JSON object — return directly, do NOT r.ok / r.json() again
          });
        })
        .catch(function (e) { if (i + 1 < urls.length) return tryFetch(i + 1); throw e; });
    }
    tryFetch(0)
      .then(function (j) {
        if (j && j.repos) {
          Object.keys(j.repos).forEach(function (k) {
            if (j.repos[k] && typeof j.repos[k].stars === 'number') starsMap[k] = j.repos[k];
          });
          applyStars();
        }
      })
      .catch(function () {});
  }

  function start() {
    watchWritingRerender();
    setTimeout(fetchStars, 1200);
    // Sync UI gently every 60s so re-rendered lists keep real numbers
    setInterval(function () { applyStars(); }, 60000);
    // Refresh from network every 5 minutes (was mistakenly 30s)
    setInterval(fetchStars, 300000);
    // Clicking Writing tab re-renders list -> apply after short delay via one-shot timeout
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-view="writing"], .nav-item') : null;
      if (t) setTimeout(applyStars, 1200);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
