// Simple non-blocking real-time GitHub stars sync (no MutationObserver, never blocks load)
(function () {
  var SLUGS = [
    'Linmord/ypm-plugin-lingaiyuelx',
    'Linmord/teleai-maas-magpie-plugin',
    'Linmord/fanqie-desktop-enhanced'
  ];
  var LANG_SHORT = { JavaScript: 'JS', TypeScript: 'TS', Go: 'Go', CSS: 'CSS', HTML: 'HTML' };
  var starsMap = {};

  function applyStars() {
    if (!Object.keys(starsMap).length) return;
    // Update desk panel metas in order
    var metas = document.querySelectorAll('.desk-proj .dp-meta');
    SLUGS.forEach(function (slug, i) {
      var m = metas[i];
      if (m && starsMap[slug]) {
        var ls = LANG_SHORT[starsMap[slug].lang] || 'JS';
        m.textContent = ls + ' · ★' + starsMap[slug].stars;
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
        tag.textContent = txt.replace(/★\s*\d+/, '★' + starsMap[slug].stars);
      }
    });
  }

  function fetchStars() {
    var urls = ['/api/stars', 'https://aitsuki-presence.w2638301509.workers.dev/stars'];
    function tryFetch(i) {
      return fetch(urls[i] + '?_=' + Date.now(), { signal: AbortSignal.timeout(9000), cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
        .catch(function (e) { if (i + 1 < urls.length) return tryFetch(i + 1); throw e; });
    }
    tryFetch(0)
      .then(function (r) { return r.ok ? r.json() : null; })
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
    setTimeout(fetchStars, 1500);
    // Sync UI gently every 60s so re-rendered lists keep real numbers
    setInterval(function () { applyStars(); }, 60000);
    // Refresh from network every 10 minutes
    setInterval(fetchStars, 600000);
    // Clicking Writing tab re-renders list -> apply after short delay via one-shot timeout
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-view="writing"], .nav-item') : null;
      if (t) setTimeout(applyStars, 1200);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
