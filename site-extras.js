/* site-extras.js — GitHub 实时星数、移动端 Sky 特效画布挂载、首页指尖粒子与月光签互动 */
(function () {
  function lang() {
    var l = document.body ? document.body.dataset.lang : 'zh';
    return (l === 'en' || l === 'ja') ? l : 'zh';
  }

  /* ============ 1. GitHub 实时 Star 数（1 小时缓存 + 失败兜底） ============ */
  var REPOS = [
    { key: 'proj1', slug: 'Linmord/ypm-plugin-lingaiyuelx', langShort: { JavaScript: 'JS', TypeScript: 'TS' } },
    { key: 'proj2', slug: 'Linmord/teleai-maas-magpie-plugin', langShort: { JavaScript: 'JS', TypeScript: 'TS' } },
    { key: 'proj3', slug: 'Linmord/fanqie-desktop-enhanced', langShort: { JavaScript: 'JS', TypeScript: 'TS' } }
  ];
  var CACHE_KEY = 'aiyuki-gh-stars-v1';
  var starData = {};

  var REPO_BY_INDEX = [
    'Linmord/ypm-plugin-lingaiyuelx',
    'Linmord/teleai-maas-magpie-plugin',
    'Linmord/fanqie-desktop-enhanced'
  ];
  function syncWritingTags() {
    // Project entries in writing list carry w-entry-tag containing '★' - match by their repo name or order among project cards
    var projCards = Array.prototype.slice.call(document.querySelectorAll('#writing-stream .w-entry[data-kind="project"]'));
    if (!projCards.length) {
      projCards = Array.prototype.slice.call(document.querySelectorAll('#writing-stream .w-entry')).filter(function (el) {
        return el.innerText.indexOf('★') !== -1 || el.innerText.indexOf('项目 ↗') !== -1 || el.innerText.indexOf('Project') !== -1;
      });
    }
    projCards.forEach(function (card, i) {
      // match slug from card text if present
      var slug = REPO_BY_INDEX[i] || REPO_BY_INDEX[0];
      REPO_BY_INDEX.forEach(function (s2) {
        var shortName = s2.split('/')[1];
        if (card.innerText.indexOf(shortName) !== -1) slug = s2;
      });
      var d = starData[slug];
      if (!d || typeof d.stars !== 'number') return;
      var tag = card.querySelector('.w-entry-tag');
      if (tag && tag.textContent.indexOf('★') !== -1) {
        var nextTxt = tag.textContent.replace(/★\s*\d+/, '★' + d.stars);
        if (tag.textContent !== nextTxt) tag.textContent = nextTxt;
      }
    });
  }

  function renderStarMeta() {
    syncWritingTags();
    var metas = document.querySelectorAll('.desk-proj .dp-meta');
    REPOS.forEach(function (r, i) {
      var el = metas[i];
      if (!el) return;
      var d = starData[r.slug];
      if (d && typeof d.stars === 'number') {
        var ls = d.lang || 'JS';
        ls = r.langShort[ls] || (ls.length > 3 ? ls.slice(0, 2) : ls);
        el.textContent = ls + ' · ★' + d.stars;
      }
    });
  }

  function loadStars() {
    var cache = null;
    try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
    if (cache && cache.data && Object.keys(cache.data).length >= 3) {
      starData = cache.data;
      renderStarMeta();
      if (Date.now() - (cache.ts || 0) < 60 * 60 * 1000) return; // fresh within 1 hour
    }
    fetch('https://aitsuki-presence.w2638301509.workers.dev/stars', { signal: AbortSignal.timeout(10000) })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (j) {
        if (j && j.repos) {
          var merged = {};
          Object.keys(starData).forEach(function (k) { merged[k] = starData[k]; });
          Object.keys(j.repos).forEach(function (k) {
            if (j.repos[k] && typeof j.repos[k].stars === 'number') merged[k] = j.repos[k];
          });
          starData = merged;
          renderStarMeta();
          try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: merged })); } catch (e) {}
        }
      })
      .catch(function () {});
  }

  /* ============ 2. 移动端 Sky 特效画布挂载（脱离父容器高度坍塌） ============ */
  var flowCanvasOrigParent = null, flowCanvasOrigNext = null;
  var isSkyDocked = false;

  function syncSkyCanvas() {
    var isMobile = window.innerWidth <= 820;
    var inSky = document.body.classList.contains('in-sky-view') && isMobile;
    var c = document.getElementById('flow-canvas');
    if (!c) return;

    if (inSky && !isSkyDocked) {
      flowCanvasOrigParent = c.parentElement;
      flowCanvasOrigNext = c.nextSibling;
      document.body.appendChild(c);
      c.classList.add('m-sky-fixed');
      isSkyDocked = true;
      requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); });
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 200);
      // Ensure flow field is running at full presence
      if (window.FlowField) {
        window.FlowField.setPaused && window.FlowField.setPaused(false);
        window.FlowField.setPresence && window.FlowField.setPresence(1);
      }
    } else if (!inSky && isSkyDocked) {
      c.classList.remove('m-sky-fixed');
      if (flowCanvasOrigParent) {
        if (flowCanvasOrigNext && flowCanvasOrigNext.parentElement === flowCanvasOrigParent) {
          flowCanvasOrigParent.insertBefore(c, flowCanvasOrigNext);
        } else {
          flowCanvasOrigParent.insertBefore(c, flowCanvasOrigParent.firstChild);
        }
      }
      isSkyDocked = false;
      window.dispatchEvent(new Event('resize'));
    }
  }

  /* ============ 3. 首页指尖星尘粒子特效（移动端可玩交互） ============ */
  var fxCanvas, fxCtx, particles = [], fxRunning = false;

  function initFx() {
    fxCanvas = document.getElementById('m-touch-fx');
    if (!fxCanvas) return;
    fxCtx = fxCanvas.getContext('2d');
    resizeFx();
    window.addEventListener('resize', resizeFx);

    var lastSpawn = 0;
    window.addEventListener('pointermove', function (e) {
      if (window.innerWidth > 820 || !document.body.classList.contains('on-home')) return;
      if (e.pointerType === 'mouse') return; // touch-focused
      var now = Date.now();
      if (now - lastSpawn < 35) return;
      lastSpawn = now;
      spawnBurst(e.clientX, e.clientY, 3, true);
    }, { passive: true });

    window.addEventListener('pointerdown', function (e) {
      if (window.innerWidth > 820 || !document.body.classList.contains('on-home')) return;
      // spawn anywhere on home (including around cards for delightful touch feedback)
      spawnBurst(e.clientX, e.clientY, 24, false);
    }, { passive: true });

    startFxLoop();
  }

  function resizeFx() {
    if (!fxCanvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = window.innerWidth * dpr;
    fxCanvas.height = window.innerHeight * dpr;
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnBurst(x, y, count, gentle) {
    var isNight = document.body.dataset.theme === 'night';
    var palette = isNight
      ? ['#a8d8ff', '#e3f1ff', '#7fc0ff', '#ffe3a8', '#9ff2e2']
      : ['#ff8a6b', '#ffb08a', '#ffcf8b', '#ff7ba2', '#ffd9c8'];
    for (var i = 0; i < count; i++) {
      var ang = gentle ? Math.random() * Math.PI * 2 : Math.random() * Math.PI * 2;
      var sp = gentle ? (0.3 + Math.random() * 0.9) : (1.2 + Math.random() * 3.6);
      particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - (gentle ? 0.2 : 1.0),
        r: gentle ? (1.5 + Math.random() * 2) : (2 + Math.random() * 3.4),
        life: 1,
        decay: gentle ? (0.022 + Math.random() * 0.015) : (0.016 + Math.random() * 0.012),
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
    if (particles.length > 320) particles.splice(0, particles.length - 320);
  }

  function startFxLoop() {
    if (fxRunning) return;
    fxRunning = true;
    var lastT = performance.now();
    function loop(now) {
      requestAnimationFrame(loop);
      var dt = Math.min(2.2, (now - lastT) / 16.67);
      lastT = now;
      if (!fxCtx) return;
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!particles.length || window.innerWidth > 820) return;
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.045 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, p.life);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r * (0.5 + p.life * 0.5), 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
    }
    requestAnimationFrame(loop);
  }

  /* ============ 4. 月光签互动签卡（点击换句、三语随语言切换） ============ */
  var FORTUNE = [
    { zh: '今晚的努力不算白费，每一行代码都在替未来铺路。', en: 'Tonight’s effort is never wasted; every line paves a small road.', ja: '今夜の努力は無駄じゃない。一行ごとに未来の道をひいている。' },
    { zh: '允许自己慢一点，月亮也不是一夜之间变圆的。', en: 'It’s okay to slow down — even the moon doesn’t turn full overnight.', ja: 'ゆっくりでいい。月だって一夜で満ちるわけじゃない。' },
    { zh: '去喝一杯热茶吧，服务器有人替你看着。', en: 'Go brew a warm cup of tea; let someone else watch the servers for a bit.', ja: '温かいお茶を一杯どうぞ。サーバーのことは少しお休み。' },
    { zh: '你担心的那件事，明天早上会有新的解法。', en: 'The thing on your mind will meet a new answer by morning.', ja: '心配なことも、朝になれば新しい解決が見つかる。' },
    { zh: '今天也辛苦啦，抱一抱鲨鱼再去面对世界。', en: 'You did enough today. Hug the shark before facing the world again.', ja: '今日もおつかれさま。サメをぎゅっとしてから世界に戻ろう。' },
    { zh: '风吹过终端的光标，下一个字符是好运气。', en: 'A breeze passes the cursor; the next character is good luck.', ja: '風がカーソルを通り過ぎる。次の一文字は幸運だ。' },
    { zh: '不必一直发光，偶尔做一片安静的夜空也很好。', en: 'You don’t have to shine all the time; being a quiet night sky is fine too.', ja: 'いつも光らなくていい。静かな夜空のままでもいい。' },
    { zh: '好好吃饭，好好睡觉，比任何优化都重要。', en: 'Eat well and sleep well — more important than any optimization.', ja: 'よく食べてよく寝ること。どんな最適化より大切。' },
    { zh: '此刻的安静，是生活在偷偷给你充电。', en: 'This quiet moment is life recharging you in secret.', ja: 'この静けさは、生活がこっそり充電してくれている時間。' },
    { zh: '下一个 PR 会顺利合并的，就像明天会放晴。', en: 'The next PR will merge cleanly, just as tomorrow clears up.', ja: '次のPRはきっと通る。明日の空が晴れるように。' }
  ];
  var fortuneIdx = Math.floor(Math.random() * FORTUNE.length);
  var fcBtn, fcCard;

  function renderFortune() {
    if (!fcCard) return;
    var item = FORTUNE[fortuneIdx % FORTUNE.length];
    var tag = fcCard.querySelector('.m-fc-tag');
    var txt = fcCard.querySelector('.m-fc-text');
    var foot = fcCard.querySelector('.m-fc-foot');
    var l = lang();
    tag.textContent = l === 'en' ? 'MOON NOTE' : (l === 'ja' ? '月 の 短 歌' : '月 光 签');
    txt.textContent = item[l] || item.zh;
    foot.textContent = l === 'en' ? 'Tap to draw another' : (l === 'ja' ? 'タップして引き直す' : '轻点卡片换一句');
    fcBtn.textContent = l === 'en' ? '✦ Note' : (l === 'ja' ? '✦ 短歌' : '✦ 月光签');
  }

  function initFortune() {
    fcBtn = document.getElementById('m-fortune-btn');
    fcCard = document.getElementById('m-fortune-card');
    if (!fcBtn || !fcCard) return;

    fcBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      fortuneIdx = (fortuneIdx + 1) % FORTUNE.length;
      renderFortune();
      fcCard.classList.remove('is-pop');
      fcCard.hidden = false;
      void fcCard.offsetWidth;
      fcCard.classList.add('is-pop');
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.34, 18, false);
    });
    fcCard.addEventListener('click', function (e) {
      e.stopPropagation();
      fortuneIdx = (fortuneIdx + 1) % FORTUNE.length;
      renderFortune();
      fcCard.classList.remove('is-pop');
      void fcCard.offsetWidth;
      fcCard.classList.add('is-pop');
    });
    document.addEventListener('click', function (e) {
      if (!fcCard.hidden && e.target !== fcBtn) {
        fcCard.hidden = true;
      }
    });

    renderFortune();
    // Language sync for fortune card
    if (window.MutationObserver && document.body) {
      new MutationObserver(function () { renderFortune(); }).observe(document.body, { attributes: true, attributeFilter: ['data-lang'] });
    }
  }

  /* Boot */
  function boot() {
    loadStars();
    if (window.MutationObserver) {
      var ws = document.getElementById('writing-stream');
      if (ws) new MutationObserver(function () { setTimeout(syncWritingTags, 60); }).observe(ws, { childList: true, subtree: true });
      if (document.body) new MutationObserver(function () { setTimeout(syncWritingTags, 80); }).observe(document.body, { attributes: true, attributeFilter: ['data-lang'] });
    }
    initFx();
    initFortune();

    // Watch Sky state changes for canvas docking
    if (window.MutationObserver && document.body) {
      new MutationObserver(syncSkyCanvas).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('hashchange', function () { setTimeout(syncSkyCanvas, 50); });
    setTimeout(syncSkyCanvas, 200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
