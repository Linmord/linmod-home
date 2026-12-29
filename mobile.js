/* mobile.js — AiTsuki 移动端独立导航与交互模块（桌面端不注入可见 UI，零干扰桌面） */
(function () {
  var TABS = [
    { view: 'home', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/></svg>',
      label: { zh: '首页', en: 'Home', ja: 'ホーム' } },
    { view: 'writing', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h9.5L19 7v13.5H6z"/><path d="M14.5 3.5V8H19"/><path d="M9 12h6M9 16h5"/></svg>',
      label: { zh: '手札', en: 'Notes', ja: '手札' } },
    { view: 'friends', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M3.5 19.5c.5-3.2 2.5-5 5-5s4.5 1.8 5 5"/><path d="M14.5 14.5c2.2.1 3.8 1.8 4.2 4.5"/></svg>',
      label: { zh: '友链', en: 'Links', ja: '友達' } },
    { view: 'sky', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M17 4.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/></svg>',
      label: { zh: '星空', en: 'Sky', ja: '星空' } },
    { view: 'about', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.5-5.6 7-5.6s6.2 1.8 7 5.6"/></svg>',
      label: { zh: '关于', en: 'About', ja: '私について' } },
  ];

  var VIEW_TITLES = {
    zh: { home: '爱月 AiTsuki', writing: '手札与作品', friends: '友链与角落', sky: '星空 · 极光', about: '关于爱月' },
    en: { home: 'AiTsuki', writing: 'Notes & Works', friends: 'Friends & Links', sky: 'Sky · Aurora', about: 'About Aiyue' },
    ja: { home: '愛月 AiTsuki', writing: '手札と作品', friends: '友達のリンク', sky: '星空', about: '私について' },
  };

  var currentView = 'home';

  function getLang() {
    var l = document.body ? document.body.dataset.lang : 'zh';
    return (l === 'en' || l === 'ja') ? l : 'zh';
  }

  function buildUI() {
    if (document.getElementById('m-tabbar')) return;

    var top = document.createElement('div');
    top.id = 'm-topbar';
    top.innerHTML =
      '<div class="m-brand"><span class="m-brand-dot"></span><span id="m-view-title">爱月 AiTsuki</span></div>' +
      '<div class="m-actions">' +
      '  <button type="button" class="m-icon-btn" id="m-theme-btn" aria-label="切换光暗">☀ 光</button>' +
      '  <button type="button" class="m-icon-btn" id="m-lang-btn" aria-label="切换语言">中文</button>' +
      '</div>';
    document.body.appendChild(top);

    var nav = document.createElement('nav');
    nav.id = 'm-tabbar';
    nav.setAttribute('aria-label', '移动端底部导航');
    nav.innerHTML = TABS.map(function (t) {
      return '<button type="button" class="m-tab" data-m-view="' + t.view + '">' + t.icon + '<span class="m-tab-text"></span></button>';
    }).join('');
    document.body.appendChild(nav);

    nav.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.m-tab') : null;
      if (!btn) return;
      var v = btn.getAttribute('data-m-view');
      goView(v);
    });

    document.getElementById('m-theme-btn').addEventListener('click', function () {
      var next = document.body.dataset.theme === 'night' ? 'day' : 'night';
      var btn = document.querySelector('.theme-btn[data-theme="' + next + '"]');
      if (btn) btn.click();
    });
    document.getElementById('m-lang-btn').addEventListener('click', function () {
      var b = document.getElementById('lang-btn');
      if (b) b.click();
    });

    // Sync when view changes (MutationObserver on view sections class attr)
    var obs = new MutationObserver(syncViewState);
    document.querySelectorAll('[data-view-section]').forEach(function (sec) {
      obs.observe(sec, { attributes: true, attributeFilter: ['class'] });
    });

    // Sync on language & theme changes on body
    var bodyObs = new MutationObserver(syncLabels);
    bodyObs.observe(document.body, { attributes: true, attributeFilter: ['data-lang', 'data-theme'] });

    // Watch essay reader open/close to lock background scroll
    var reader = document.getElementById('essay-reader');
    if (reader) {
      var rObs = new MutationObserver(function () {
        var isOpen = !reader.hasAttribute('hidden');
        if (window.innerWidth <= 820) {
          document.documentElement.style.overflow = isOpen ? 'hidden' : '';
          document.body.style.overflow = isOpen ? 'hidden' : '';
          document.body.classList.toggle('m-reader-open', isOpen);
          if (isOpen) { updateBackButton(); }
        }
      });
      rObs.observe(reader, { attributes: true, attributeFilter: ['hidden'] });
    }

    window.addEventListener('resize', function () {
      if (window.innerWidth > 820) {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
      }
    });

    syncLabels();
    syncViewState();
    updateBackButton();
  }

  function resetPageScroll() {
    try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
  }

  function goView(v) {
    if (v === currentView && document.body.classList.contains('on-' + v)) { resetPageScroll(); return; }
    setTimeout(resetPageScroll, 60);
    setTimeout(resetPageScroll, 260);
    // Use app's own navigation buttons so SPA state/i18n/hash stay in sync
    if (v === 'home') {
      var brand = document.getElementById('brand-link');
      if (brand) { brand.click(); return; }
    }
    var btn = document.querySelector('.nav-item[data-view="' + v + '"]');
    if (btn) btn.click();
    else window.location.hash = v;
  }

  function syncViewState() {
    var activeSec = document.querySelector('.view.is-active[data-view-section]');
    if (activeSec) currentView = activeSec.getAttribute('data-view-section');
    else if (document.body.classList.contains('on-home')) currentView = 'home';
    document.querySelectorAll('.m-tab').forEach(function (t) {
      t.classList.toggle('is-active', t.getAttribute('data-m-view') === currentView);
    });
    // On mobile non-home views, give glass panel the reading background class
    var gp = document.getElementById('glass-panel');
    if (gp) gp.classList.toggle('on-light-bg', currentView !== 'home');
    syncLabels();
  }


  function updateBackButton() {
    var rb = document.getElementById('reader-close');
    if (!rb) return;
    var lang = getLang();
    var txt = lang === 'en' ? 'Back' : (lang === 'ja' ? '戻る' : '返回');
    rb.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg><span class="m-back-label">' + txt + '</span>';
  }

  function syncLabels() {
    var bl = document.querySelector('.m-back-label');
    if (bl) { var gl = getLang(); bl.textContent = gl === 'en' ? 'Back' : (gl === 'ja' ? '戻る' : '返回'); }
    var lang = getLang();
    document.querySelectorAll('.m-tab').forEach(function (btn) {
      var v = btn.getAttribute('data-m-view');
      var t = TABS.find(function (x) { return x.view === v; });
      var span = btn.querySelector('.m-tab-text');
      if (t && span) span.textContent = t.label[lang] || t.label.zh;
    });
    var vt = document.getElementById('m-view-title');
    if (vt) vt.textContent = (VIEW_TITLES[lang] && VIEW_TITLES[lang][currentView]) || 'AiTsuki';

    var themeBtn = document.getElementById('m-theme-btn');
    if (themeBtn) {
      var isNight = document.body.dataset.theme === 'night';
      themeBtn.textContent = lang === 'en' ? (isNight ? '☀ Light' : '☾ Dark') : (lang === 'ja' ? (isNight ? '☀ 昼' : '☾ 夜') : (isNight ? '☀ 光' : '☾ 暗'));
    }
    var langBtn = document.getElementById('m-lang-btn');
    if (langBtn) {
      langBtn.textContent = lang === 'en' ? 'EN' : (lang === 'ja' ? '日' : '中文');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUI);
  else buildUI();
})();
