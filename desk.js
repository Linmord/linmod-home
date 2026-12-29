/* desk.js — AiTsuki 首屏工作台：实时前台软件组件 + 三语适配 + 时钟与快捷跳转 */
(function () {
  var PRESENCE_URLS = ['/api/presence', 'https://aitsuki-presence.w2638301509.workers.dev/presence'];

  function fetchPresence() {
    function tryAt(i) {
      return fetch(PRESENCE_URLS[i] + '?_=' + Date.now(), { cache: 'no-store', mode: 'cors' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .catch(function (err) { if (i + 1 < PRESENCE_URLS.length) return tryAt(i + 1); throw err; });
    }
    return tryAt(0);
  }

  var I18N = {
    zh: {
      boardTitle: '此刻 · 工作台',
      projectsSub: '最近在折腾',
      proj1: '音源扩展插件',
      proj2: '天翼 MaaS 接入插件',
      proj3: '番茄小说桌面版',
      nowUsing: '正在使用',
      navWriting: '手札',
      navFriends: '友链',
      navAbout: '关于',
      navGithub: 'GitHub',
      running: '正在运行中',
      awayApp: '离开中',
      offlineApp: '暂时不在线',
      offlineSub: '离开电脑休息中，稍后再来看看'
    },
    en: {
      boardTitle: 'Desk · Live',
      projectsSub: 'Currently hacking',
      proj1: 'Audio Source Plugin',
      proj2: 'TeleAI MaaS Plugin',
      proj3: 'Fanqie Desktop',
      nowUsing: 'Currently using',
      navWriting: 'Writing',
      navFriends: 'Friends',
      navAbout: 'About',
      navGithub: 'GitHub',
      running: 'Running right now',
      awayApp: 'Away for now',
      offlineApp: 'Away for a bit',
      offlineSub: 'Stepping away from the screen'
    },
    ja: {
      boardTitle: 'いま · 机の上',
      projectsSub: '最近の制作',
      proj1: '音源拡張プラグイン',
      proj2: 'TeleAI プラグイン',
      proj3: '番茄小説アプリ',
      nowUsing: '使用中のソフト',
      navWriting: '手札',
      navFriends: '友達',
      navAbout: '概要',
      navGithub: 'GitHub',
      running: '起動中です',
      awayApp: 'お出かけ中',
      offlineApp: '一時離席中',
      offlineSub: '画面の前を離れています'
    }
  };

  var currentLang = 'zh';
  var lastAppKey = null; // tracks which software icon is shown
  var lastStateSig = '';
  var onlineNow = false;
  var currentData = null;

  function curT() { return I18N[currentLang] || I18N.zh; }

  function readLang() {
    var l = document.body ? document.body.dataset.lang : 'zh';
    if (l !== 'zh' && l !== 'en' && l !== 'ja') l = 'zh';
    return l;
  }

  function applyTexts() {
    currentLang = readLang();
    var t = curT();
    document.querySelectorAll('[data-i18n-desk]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-desk');
      if (t[key] !== undefined) el.textContent = t[key];
    });
    renderPresenceText();
  }

  function renderPresenceText() {
    var appEl = document.getElementById('now-app');
    var titleEl = document.getElementById('now-title');
    var iconEl = document.getElementById('now-icon');
    var fbEl = document.getElementById('now-fallback-icon');
    var dotEl = document.getElementById('now-dot');
    if (!appEl || !titleEl) return;

    var t = curT();
    if (onlineNow && currentData) {
      appEl.textContent = currentData.app || 'App';
      var rawTitle = (currentData.title || '').trim();
      titleEl.textContent = rawTitle || t.running;
      // full title on hover (or app name when title hidden for privacy)
      titleEl.setAttribute('title', rawTitle || t.running);
      appEl.setAttribute('title', currentData.app || '');
      if (dotEl) { dotEl.classList.add('is-online'); dotEl.classList.remove('is-away'); }

      if (currentData.away) {
        appEl.textContent = t.awayApp || '离开中';
        var awayTitle = (currentData.title || '').trim() || t.offlineSub;
        titleEl.textContent = awayTitle;
        titleEl.setAttribute('title', awayTitle);
        iconEl.hidden = true;
        if (fbEl) { fbEl.style.display = 'flex'; fbEl.textContent = '☾'; }
        if (dotEl) { dotEl.classList.remove('is-online'); dotEl.classList.add('is-away'); }
        return;
      }

      var ic = currentData.icon || '';
      if (ic) {
        if (iconEl.getAttribute('src') !== ic) iconEl.setAttribute('src', ic);
        iconEl.hidden = false;
        if (fbEl) fbEl.style.display = 'none';
      } else {
        iconEl.hidden = true;
        if (fbEl) {
          fbEl.style.display = 'flex';
          fbEl.textContent = (currentData.app || 'A').trim().charAt(0).toUpperCase();
        }
      }
    } else {
      appEl.textContent = t.offlineApp;
      titleEl.textContent = t.offlineSub;
      titleEl.setAttribute('title', t.offlineSub);
      iconEl.hidden = true;
      if (fbEl) { fbEl.style.display = 'flex'; fbEl.textContent = '☾'; }
      if (dotEl) { dotEl.classList.remove('is-online'); dotEl.classList.remove('is-away'); }
    }
  }

  function triggerSwap(newData) {
    var wrap = document.getElementById('now-icon-wrap');
    var texts = document.getElementById('now-texts');
    // Text gentle transition
    if (texts) {
      texts.classList.remove('is-text-in');
      void texts.offsetWidth;
      texts.classList.add('is-text-in');
    }
    if (!wrap) return;
    // Icon flip-out -> swap -> spring pop-in
    wrap.classList.remove('is-out', 'is-in');
    void wrap.offsetWidth;
    wrap.classList.add('is-out');
    setTimeout(function () {
      currentData = newData;
      onlineNow = true;
      renderPresenceText();
      wrap.classList.remove('is-out');
      wrap.classList.add('is-in');
      setTimeout(function () { wrap.classList.remove('is-in'); }, 520);
    }, 190);
  }

  function applyPresence(d, forceNoAnim) {
    var valid = !!(d && ((d.away && d.online) || (d.online && d.app && (Date.now() - (d.ts || 0) < 5 * 60 * 1000))));
    if (valid) {
      var appKey = (d.away ? 'AWAY|' : '') + (d.app || '') + '|' + (d.process || '');
      var sig = appKey + '||' + (d.title || '');
      if (sig === lastStateSig) return; // nothing changed

      var appChanged = lastAppKey !== null && appKey !== lastAppKey;
      lastStateSig = sig;
      lastAppKey = appKey;

      if (appChanged && !forceNoAnim) {
        triggerSwap(d);
      } else {
        onlineNow = true;
        currentData = d;
        // Title-only update: tiny fade only on title text, icon stays still
        renderPresenceText();
        if (lastAppKey !== null && !forceNoAnim) {
          var titleEl = document.getElementById('now-title');
          if (titleEl) {
            titleEl.classList.remove('now-title-fade');
            void titleEl.offsetWidth;
            titleEl.classList.add('now-title-fade');
          }
        }
      }
    } else {
      var changed = onlineNow || lastStateSig !== 'OFFLINE';
      lastStateSig = 'OFFLINE';
      lastAppKey = null;
      onlineNow = false;
      currentData = null;
      if (changed) renderPresenceText();
    }
  }

  var pollTimer = null;
  function pollPresence() {
    fetchPresence()
            .then(function (d) {
        applyPresence(d, false);
        // schedule next poll normally (10s)
        scheduleNext(3500);
      })
      .catch(function () {
        // Network unreachable: keep last state briefly; only mark offline if already stale beyond 5min threshold
        if (!onlineNow || (currentData && Date.now() - (currentData.ts || 0) > 5 * 60 * 1000)) {
          applyPresence({ online: false }, true);
        }
        scheduleNext(8000);
      });
  }

  function scheduleNext(ms) {
    if (pollTimer) clearTimeout(pollTimer);
    pollTimer = setTimeout(function () {
      if (!document.hidden) pollPresence();
      else scheduleNext(8000);
    }, ms);
  }

  function tickClock() {
    var el = document.getElementById('desk-clock');
    if (!el) return;
    var d = new Date();
    var p = function (n) { return n < 10 ? '0' + n : '' + n; };
    el.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  function init() {
    tickClock();
    setInterval(tickClock, 1000);

    document.querySelectorAll('[data-go-view]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var v = a.getAttribute('data-go-view');
        var btn = document.querySelector('.nav-item[data-view="' + v + '"]');
        if (btn) btn.click();
      });
    });

    // Language sync: watch body[data-lang] changes from app.js
    applyTexts();
    if (window.MutationObserver && document.body) {
      var mo = new MutationObserver(function () {
        if (readLang() !== currentLang) applyTexts();
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['data-lang'] });
    }

    // Refresh immediately when user returns to tab/window (avoid stale state after background timer throttling)
    var lastVisiblePoll = 0;
    function onBecomeVisible() {
      if (document.hidden) return;
      var nowT = Date.now();
      if (nowT - lastVisiblePoll < 2000) return;
      lastVisiblePoll = nowT;
      pollPresence();
    }
    document.addEventListener('visibilitychange', onBecomeVisible);
    window.addEventListener('focus', onBecomeVisible);

    // Initial fetch then loop
    fetchPresence()
            .then(function (d) {
        applyPresence(d, true); // first load no flip animation
        scheduleNext(3500);
      })
      .catch(function () { scheduleNext(8000); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
