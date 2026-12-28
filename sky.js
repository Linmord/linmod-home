/* sky.js — Sky「极光天幕 · 字星」交互层
 * 替代旧月相：背景极光丝带由全站 FlowField（flow.js）呈现，本模块负责天幕上漂浮的「字星」
 * 与悬停诗句显影、点击星尘绽放。保持 window.AiyukiSky 接口（app.js 已按此接口调用）不变。
 */
(function () {
  'use strict';

  var WORDS = [
    { w: { zh: '月光', en: 'Moonlight', ja: '月光' }, line: { zh: '月光落在键盘上，像一封没有署名的信。', en: 'Moonlight rests on the keyboard like an unsigned letter.', ja: '月光がキーボードに降りて、差出人のない手紙みたいだ。' } },
    { w: { zh: '晚风', en: 'Breeze', ja: '晚風' }, line: { zh: '晚风穿过半个城市，把白天的喧嚣吹淡了。', en: 'The evening breeze crosses half the city and softens the noise.', ja: '夜風が街を半分渡って、昼のざわめきを薄めてゆく。' } },
    { w: { zh: '代码', en: 'Code', ja: 'コード' }, line: { zh: '把混乱的世界写成几行清楚的指令。', en: 'Writing a messy world into a few clear lines of logic.', ja: 'ごちゃついた世界を、数行のすっきりした命令に書き換える。' } },
    { w: { zh: '终端', en: 'Terminal', ja: '端末' }, line: { zh: '凌晨三点，最后一盏机房的灯还亮在终端里。', en: 'At 3 a.m., the last server room light still glows in my terminal.', ja: '午前三時、最後のサーバー室の灯りがまだ端末に灯っている。' } },
    { w: { zh: '橘子汽水', en: 'Tangerine', ja: 'みかんソーダ' }, line: { zh: '光之我的味道：橘子汽水、杏色晚霞与一点甜。', en: 'The taste of my light side: tangerine soda and apricot dusk.', ja: '光の私の味：みかんソーダと杏色の夕焼け。' } },
    { w: { zh: '深海', en: 'Deep Sea', ja: '深海' }, line: { zh: '暗之我的颜色：往深处走，反而更安静。', en: 'The color of my night side: the deeper it gets, the quieter it becomes.', ja: '影の私の色：深く沈むほど、静けさが増してゆく。' } },
    { w: { zh: '猫咪', en: 'Cat', ja: '猫' }, line: { zh: '黑猫不说话，只把琥珀色的眼睛睁给你看。', en: 'The black cat says nothing, only opens its amber eyes to you.', ja: '黒猫は何も言わず、琥珀色の目を開けるだけ。' } },
    { w: { zh: '星轨', en: 'Orbit', ja: '星軌' }, line: { zh: '每一颗星星都在自己的轨道上慢慢走。', en: 'Every star takes its time along its own orbit.', ja: 'どの星も、自分の軌道の上をゆっくり歩いてゆく。' } },
    { w: { zh: '白雾', en: 'Mist', ja: '白霧' }, line: { zh: '远处的卫星天线站在雾里，像在听一句很远的话。', en: 'A distant antenna stands in mist, listening to a faraway voice.', ja: '遠くのアンテナが霧の中に立ち、遠い声を聞いている。' } },
    { w: { zh: 'Linux', en: 'Linux', ja: 'Linux' }, line: { zh: 'Linux 和日志给了我一种安心的秩序。', en: 'Linux and quiet logs give me a sense of order I can trust.', ja: 'Linux と静かなログが、安心できる秩序をくれる。' } },
    { w: { zh: '茶', en: 'Tea', ja: 'お茶' }, line: { zh: '写累了就泡杯热茶，等思路自己浮上来。', en: 'Brew something warm when tired, and let ideas surface on their own.', ja: '疲れたら温かいお茶を淹れて、考えが浮かぶのを待つ。' } },
    { w: { zh: '雪', en: 'Snow', ja: '雪' }, line: { zh: '雪落下来的时候，世界的音量被调低了一格。', en: 'When snow falls, the volume of the whole world turns down.', ja: '雪が降ると、世界の音量がひとつ下がる。' } },
    { w: { zh: '终端绿', en: 'Cyan', ja: 'シアン' }, line: { zh: '黑蓝色的夜里，屏幕的光是最小的一座灯塔。', en: 'In a midnight-blue night, a screen is the smallest lighthouse.', ja: '紺碧の夜に、画面の光はいちばん小さな灯台。' } },
    { w: { zh: '自由', en: 'Freedom', ja: '自由' }, line: { zh: '给自己写一个小工具，像给自己造一把钥匙。', en: 'Writing a tool for yourself is like forging your own key.', ja: '自分のための道具を作ることは、自分の鍵を鍛えること。' } },
    { w: { zh: '梦境', en: 'Dream', ja: '夢' }, line: { zh: '梦里没有报错，只有粉色的云慢慢漂移。', en: 'In dreams there are no stack traces, only pink clouds drifting.', ja: '夢の中にエラーはなく、桃色の雲が流れてゆくだけ。' } },
    { w: { zh: '星光', en: 'Starlight', ja: '星光' }, line: { zh: '收集一点光，留着照亮回家的路。', en: 'Gather a little light and save it for the walk home.', ja: '小さな光を集めて、帰り道の明かりにとっておく。' } }
  ];

  var container = null;
  var nodes = []; // { el, x, y, vx, vy, size, idx, curX, curY }
  var active = false;
  var rafId = 0;
  var lang = 'zh';
  var theme = 'day';
  var mx = -9999, my = -9999;
  var selectedIdx = -1;

  var HEADERS = {
    zh: { day: '晴昼流光', night: '星夜极光', kickerDay: 'LIGHT · PEACH SKY', kickerNight: 'NIGHT · DEEP BLUE SKY', sub: '把鼠标停在天上的字星上，读一句只有这里能看到的短句；点空白处撒一把光尘。' },
    en: { day: 'Daylight Ribbons', night: 'Midnight Aurora', kickerDay: 'LIGHT · PEACH SKY', kickerNight: 'NIGHT · DEEP BLUE SKY', sub: 'Hover over a drifting word to read a line; click anywhere to scatter stardust.' },
    ja: { day: '晴昼の流光', night: '星夜のオーロラ', kickerDay: 'LIGHT · PEACH SKY', kickerNight: 'NIGHT · DEEP BLUE SKY', sub: '言葉の星にマウスを重ねると短い詩が現れます。空をクリックして星屑を。' }
  };

  function rand(a, b) { return a + Math.random() * (b - a); }

  function buildWords() {
    if (!container || nodes.length) return;
    container.innerHTML = '';
    var W = container.clientWidth || 1200;
    var H = container.clientHeight || 700;
    for (var i = 0; i < WORDS.length; i++) {
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'sky-word';
      el.setAttribute('data-idx', String(i));
      el.style.fontSize = (i % 3 === 0 ? 28 : (i % 3 === 1 ? 23 : 20)) + 'px';
      el.textContent = WORDS[i].w[lang] || WORDS[i].w.zh;
      // 均匀网格分布加微抖动，避免字星互相重叠
      var cols = W < 768 ? 3 : 4;
      var rows = Math.ceil(WORDS.length / cols);
      var col = i % cols, row = Math.floor(i / cols);
      var leftPad = W < 768 ? 0.04 : 0.22;
      var spanW = W < 768 ? 0.92 : 0.72;
      var spanH = H * 0.64;
      var topPad = H * 0.11;
      var cellW = (W * spanW) / cols;
      var cellH = spanH / rows;
      var x = W * leftPad + col * cellW + rand(0.12, 0.72) * cellW;
      var y = topPad + row * cellH + rand(0.12, 0.78) * cellH;
      if (x < W * 0.42 && y > H * 0.50) x += W * 0.24; // 避开左下诗句卡片
      var obj = {
        el: el,
        baseX: x, baseY: y,
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.4, 0.9),
        ampX: rand(14, 34), ampY: rand(12, 28),
        dx: 0, dy: 0,
        idx: i
      };
      (function (o) {
        o.el.addEventListener('pointerenter', function (e) {
          showWord(o.idx, false);
        });
        o.el.addEventListener('click', function (e) {
          e.stopPropagation();
          selectedIdx = o.idx;
          showWord(o.idx, true);
          if (window.FlowField && window.FlowField.burstAt) window.FlowField.burstAt(e.clientX, e.clientY);
          highlightSelected();
        });
      })(obj);
      container.appendChild(el);
      nodes.push(obj);
    }
    container.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', function () {});
  }

  function highlightSelected() {
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].el.classList.toggle('is-active', nodes[i].idx === selectedIdx);
    }
  }

  function showWord(idx, isClick) {
    selectedIdx = idx;
    highlightSelected();
    var item = WORDS[idx];
    var dateEl = document.getElementById('sky-date');
    var descEl = document.getElementById('sky-desc');
    if (dateEl) dateEl.textContent = (lang === 'ja' ? '「' : '「') + (item.w[lang] || item.w.zh) + '」';
    if (descEl) {
      descEl.style.transition = 'opacity .25s ease, filter .3s ease';
      descEl.style.opacity = '0';
      descEl.style.filter = 'blur(6px)';
      setTimeout(function () {
        descEl.textContent = item.line[lang] || item.line.zh;
        descEl.style.opacity = '1';
        descEl.style.filter = 'blur(0)';
      }, 220);
    }
  }

  function resetHeader() {
    selectedIdx = -1;
    highlightSelected();
    var h = HEADERS[lang] || HEADERS.zh;
    var isDark = theme === 'night';
    var kicker = document.getElementById('sky-kicker');
    var dateEl = document.getElementById('sky-date');
    var descEl = document.getElementById('sky-desc');
    var subEl = document.getElementById('sky-sub');
    if (kicker) kicker.textContent = isDark ? h.kickerNight : h.kickerDay;
    if (dateEl) dateEl.textContent = isDark ? h.night : h.day;
    if (descEl) {
      descEl.textContent = (lang === 'en' ? 'Where light meets dark, both halves belong to me.' : (lang === 'ja' ? '光と闇のあいだに、どちらの私もいる。' : '光与暗交汇处，两个我都住在这里。'));
      descEl.style.opacity = '1';
      descEl.style.filter = 'none';
    }
    if (subEl) subEl.textContent = h.sub;
  }

  function onMove(e) {
    if (!container) return;
    var r = container.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  }

  function tick() {
    if (!active) return;
    rafId = requestAnimationFrame(tick);
    var t = performance.now() * 0.001;
    var W = container ? container.clientWidth : 1200;
    var H = container ? container.clientHeight : 700;
    if (!W || !H) return;

    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var bx = n.baseX + Math.sin(t * n.speed + n.phase) * n.ampX;
      var by = n.baseY + Math.cos(t * n.speed * 0.8 + n.phase) * n.ampY;

      // 鼠标靠近轻柔排斥
      var ddx = bx - mx, ddy = by - my;
      var dist = Math.sqrt(ddx * ddx + ddy * ddy);
      var pushX = 0, pushY = 0;
      if (dist < 110 && dist > 0.1) {
        var f = (110 - dist) / 110 * 34;
        pushX = (ddx / dist) * f;
        pushY = (ddy / dist) * f;
      }
      n.dx += (pushX - n.dx) * 0.12;
      n.dy += (pushY - n.dy) * 0.12;
      n.el.style.transform = 'translate3d(' + (bx + n.dx).toFixed(1) + 'px,' + (by + n.dy).toFixed(1) + 'px,0)';
    }
  }

  var api = {
    enter: function (l, th) {
      lang = l || lang || 'zh';
      theme = th || theme || 'day';
      container = document.getElementById('star-words');
      if (!container) return;
      buildWords();
      for (var i = 0; i < nodes.length; i++) nodes[i].el.textContent = WORDS[nodes[i].idx].w[lang] || WORDS[nodes[i].idx].w.zh;
      resetHeader();
      active = true;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    },
    leave: function () {
      active = false;
      cancelAnimationFrame(rafId);
    },
    setLang: function (l) {
      lang = l || lang;
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].el.textContent = WORDS[nodes[i].idx].w[lang] || WORDS[nodes[i].idx].w.zh;
      }
      resetHeader();
    },
    setTheme: function (th) {
      theme = th || theme;
      resetHeader();
    }
  };

  window.AiyukiSky = api;
})();
