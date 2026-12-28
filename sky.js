/* sky.js — AiTsuki 深夜天文台 · Sky 视图专属模块
 * 暴露 window.AiyukiSky：enter(lang, theme) / leave() / setLang(lang) / setTheme(theme)
 * 零外部依赖，纯 Canvas 2D 实时球面光照月相渲染 + 深空星群 + 流星 + 月相拨盘交互。
 */
(function () {
  'use strict';

  var TW = 1024, TH = 512;
  var N = 256; // 离屏球面渲染分辨率（平滑放大到画布，兼顾 60fps 与细腻度）
  var albedo = null;
  var lut = null; // { count, dataIdx, nx, ny, nz, imgX, imgY }
  var offCanvas = null, offCtx = null, offImage = null;

  var canvas = null, ctx = null;
  var active = false;
  var rafId = 0;
  var lastT = 0;
  var elapsed = 0;

  var lang = 'zh';
  var theme = 'day';

  // 月相状态：phase ∈ [0,1)，0=新月 0.25=上弦 0.5=满月 0.75=下弦
  function computeRealPhase() {
    var ref = Date.UTC(2000, 0, 6, 18, 14, 0); // J2000 新月历元
    var synodic = 29.530588853;
    var days = (Date.now() - ref) / 86400000;
    var p = (days / synodic) % 1;
    return p < 0 ? p + 1 : p;
  }

  var realPhase = computeRealPhase();
  var phase = realPhase;
  var manualPhase = null;      // null=今夜模式，数值=手动选定月相
  var animFrom = realPhase;    // 回归今夜动画起点
  var animTarget = realPhase;
  var animT = 1;              // 1 表示不在动画中
  var animStartMs = 0;

  var lonRot = 0.25;
  var latTilt = -0.12;
  var targetLon = 0.25;
  var targetLat = -0.12;
  var autoSpin = true;
  var draggingMoon = false;
  var dragStart = null;

  var mouseX = 0.5, mouseY = 0.5;
  var smoothMX = 0.5, smoothMY = 0.5;

  var stars = [];
  var meteors = [];
  var nextMeteorAt = 2.5;
  var moonGeom = { cx: 0, cy: 0, r: 0 }; // CSS 像素坐标

  // ---------------- 噪声与月球纹理生成 ----------------
  function hash2(x, y) {
    var h = x * 374761393 + y * 668265263;
    h = (h ^ (h >> 13)) * 1274126177;
    h = h ^ (h >> 16);
    return (h >>> 0) / 4294967295;
  }
  function valueNoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf);
    var v = yf * yf * (3 - 2 * yf);
    var a = hash2(xi, yi), b = hash2(xi + 1, yi);
    var c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    var v = 0, amp = 0.5, freq = 1, norm = 0;
    for (var i = 0; i < 5; i++) {
      v += amp * valueNoise(x * freq, y * freq);
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return v / norm;
  }

  function buildLunarTexture() {
    if (albedo) return;
    albedo = new Float32Array(TW * TH);

    // 月海（暗色玄武岩平原）锚点：[经度角度偏移rad, 纬度rad, 半径角rad, 深度]
    var maria = [
      [0.15, 0.28, 0.34, 0.30],   // 雨海附近
      [0.46, 0.16, 0.28, 0.30],   // 静海
      [0.68, 0.24, 0.20, 0.26],
      [-0.35, 0.12, 0.30, 0.24],  // 风暴洋方向
      [-0.62, 0.26, 0.24, 0.22],
      [0.30, -0.12, 0.26, 0.27],
      [0.02, -0.30, 0.23, 0.22],
      [-0.20, 0.42, 0.18, 0.20],
      [0.85, -0.05, 0.16, 0.18],
      [0.08, 0.02, 0.34, 0.18]
    ];

    // 陨石坑列表（固定随机种子可复现）
    var craters = [];
    var seed = 1234567;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (var k = 0; k < 95; k++) {
      craters.push({
        lon: (rnd() - 0.5) * Math.PI * 2,
        lat: (rnd() - 0.5) * 2.4,
        r: 0.012 + rnd() * 0.042,
        depth: 0.035 + rnd() * 0.065
      });
    }
    // 两个明亮辐射纹大坑（第谷、哥白尼风格）
    var rayCraters = [
      { lon: 0.06, lat: -0.52, r: 0.042, rays: 15 },
      { lon: -0.34, lat: 0.04, r: 0.032, rays: 11 }
    ];

    for (var y = 0; y < TH; y++) {
      var lat = (0.5 - (y + 0.5) / TH) * Math.PI; // -pi/2..pi/2
      var cosLat = Math.max(0.18, Math.cos(lat));
      for (var x = 0; x < TW; x++) {
        var lon = ((x + 0.5) / TW - 0.5) * Math.PI * 2; // -pi..pi

        var base = 0.76 + (fbm(x * 0.018 + 31, y * 0.036 + 17) - 0.5) * 0.34;
        base += (valueNoise(x * 0.11, y * 0.11) - 0.5) * 0.06;

        // 叠加月海暗斑（按球面角距衰减）
        for (var m = 0; m < maria.length; m++) {
          var mm = maria[m];
          var dlon = lon - mm[0];
          if (dlon > Math.PI) dlon -= Math.PI * 2;
          if (dlon < -Math.PI) dlon += Math.PI * 2;
          var dlat = lat - mm[1];
          var dist = Math.sqrt(dlon * dlon * cosLat * cosLat + dlat * dlat);
          if (dist < mm[2] * 1.6) {
            var w = 1 - Math.min(1, Math.max(0, (dist - mm[2] * 0.45) / (mm[2] * 1.15)));
            var edgeNoise = (fbm(x * 0.05, y * 0.05) - 0.5) * 0.35;
            var smoothW = Math.min(1, Math.max(0, w + edgeNoise));
            base -= mm[3] * smoothW;
          }
        }

        // 陨石坑：亮环 + 暗坑底
        for (var c = 0; c < craters.length; c++) {
          var cr = craters[c];
          var cdLon = lon - cr.lon;
          if (cdLon > Math.PI) cdLon -= Math.PI * 2;
          if (cdLon < -Math.PI) cdLon += Math.PI * 2;
          var cdLat = lat - cr.lat;
          if (Math.abs(cdLat) > cr.r * 2) continue;
          var cd = Math.sqrt(cdLon * cdLon * cosLat * cosLat + cdLat * cdLat) / cr.r;
          if (cd < 1.45) {
            if (cd < 0.85) base -= cr.depth * (1 - cd * 0.6);
            base += Math.exp(-Math.pow((cd - 0.95) * 3.2, 2)) * cr.depth * 1.1;
          }
        }

        // 辐射纹大坑
        for (var rc = 0; rc < rayCraters.length; rc++) {
          var rr = rayCraters[rc];
          var rLon = lon - rr.lon;
          if (rLon > Math.PI) rLon -= Math.PI * 2;
          if (rLon < -Math.PI) rLon += Math.PI * 2;
          var rLat = lat - rr.lat;
          var rd = Math.sqrt(rLon * rLon * cosLat * cosLat + rLat * rLat);
          if (rd < rr.r * 1.4) {
            base += Math.max(0, 1 - rd / (rr.r * 1.4)) * 0.16;
          } else if (rd < 0.75) {
            var ang = Math.atan2(rLat, rLon);
            var spokes = Math.pow(Math.abs(Math.sin(ang * rr.rays * 0.5 + rc)), 24);
            base += spokes * 0.075 * Math.exp(-rd * 4.2) * (1 - Math.min(1, rd / 0.75));
          }
        }

        if (base < 0.18) base = 0.18;
        if (base > 1.0) base = 1.0;
        albedo[y * TW + x] = base;
      }
    }
  }

  function buildLUT() {
    var half = N / 2;
    var radius = N * 0.47;
    var idxList = [], nxList = [], nyList = [], nzList = [];
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var nx = (x + 0.5 - half) / radius;
        var ny = -(y + 0.5 - half) / radius;
        var r2 = nx * nx + ny * ny;
        if (r2 <= 0.985) {
          var nz = Math.sqrt(1 - r2);
          idxList.push((y * N + x) * 4);
          nxList.push(nx);
          nyList.push(ny);
          nzList.push(nz);
        }
      }
    }
    lut = {
      count: idxList.length,
      dataIdx: new Int32Array(idxList),
      nx: new Float32Array(nxList),
      ny: new Float32Array(nyList),
      nz: new Float32Array(nzList)
    };
  }

  function sampleAlbedo(u, v) {
    var fx = u * TW - 0.5;
    var fy = v * TH - 0.5;
    var x0 = Math.floor(fx), y0 = Math.floor(fy);
    var tx = fx - x0, ty = fy - y0;
    x0 = ((x0 % TW) + TW) % TW;
    var x1 = (x0 + 1) % TW;
    if (y0 < 0) y0 = 0;
    if (y0 > TH - 2) y0 = TH - 2;
    var y1 = y0 + 1;
    var a = albedo[y0 * TW + x0], b = albedo[y0 * TW + x1];
    var c = albedo[y1 * TW + x0], d = albedo[y1 * TW + x1];
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  }

  function renderMoonPixels() {
    if (!offImage || !lut || !albedo) return;
    var data = offImage.data;
    // 先清空透明背景
    data.fill(0);

    // 光照方向：phi=0 新月（背光），phi=pi/2 上弦右半亮，phi=pi 满月全亮
    var phi = phase * Math.PI * 2;
    var sx = Math.sin(phi), sy = 0.12, sz = -Math.cos(phi);
    var sl = Math.sqrt(sx * sx + sy * sy + sz * sz);
    sx /= sl; sy /= sl; sz /= sl;

    // 月球姿态旋转矩阵（先绕 Y 轴 lonRot 自转，再绕 X 轴 latTilt 倾角）
    var cy = Math.cos(lonRot), sn = Math.sin(lonRot);
    var ct = Math.cos(latTilt), st = Math.sin(latTilt);

    for (var i = 0; i < lut.count; i++) {
      var nx = lut.nx[i], ny = lut.ny[i], nz = lut.nz[i];
      // 逆变换：屏幕法线 → 月球局部法线（先绕 X 轴 -tilt，再绕 Y 轴 -lonRot）
      var y1 = ny * ct + nz * st;
      var z1 = -ny * st + nz * ct;
      var x2 = nx * cy - z1 * sn;
      var z2 = nx * sn + z1 * cy;

      var lon = Math.atan2(x2, z2);
      var lat = Math.asin(Math.max(-1, Math.min(1, y1)));
      var u = (lon / (Math.PI * 2)) + 0.5;
      var v = 0.5 - (lat / Math.PI);
      var tex = sampleAlbedo(u, v);

      // 漫反射 + 边缘柔化 + 暗部地照（地球反光）
      var diff = nx * sx + ny * sy + nz * sz;
      if (diff < 0) diff = 0;
      // 柔和晨昏线
      var terminator = Math.min(1, diff * 4.5);
      var light = 0.035 + Math.pow(diff, 0.85) * 1.12 * (0.35 + 0.65 * terminator) + 0.028 * (1 - diff);
      var val = tex * light;
      if (val > 1) val = 1;
      if (val < 0) val = 0;

      var di = lut.dataIdx[i];
      data[di] = Math.round(val * 250);
      data[di + 1] = Math.round(val * 248);
      data[di + 2] = Math.round(val * 244);
      data[di + 3] = 255;
    }
    offCtx.putImageData(offImage, 0, 0);
  }

  // ---------------- 深空星群 ----------------
  function buildStars() {
    stars = [];
    var s = 987654;
    function r() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = 0; i < 1050; i++) {
      stars.push({
        x: r(), y: r(),
        z: 0.25 + r() * 0.75,
        size: r() < 0.06 ? (1.4 + r() * 1.2) : (0.5 + r() * 0.8),
        alpha: 0.22 + r() * 0.65,
        speed: 0.6 + r() * 2.2,
        phase: r() * Math.PI * 2,
        tint: r()
      });
    }
  }

  function drawBackground(W, H) {
    var g = ctx.createRadialGradient(W * 0.63, H * 0.42, 10, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    g.addColorStop(0, '#182849');
    g.addColorStop(0.45, '#0e1932');
    g.addColorStop(1, '#060b18');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 银河薄雾光带（柔和冷蓝紫）
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var m1 = ctx.createRadialGradient(W * 0.28, H * 0.25, 0, W * 0.35, H * 0.3, W * 0.48);
    m1.addColorStop(0, 'rgba(70, 95, 165, 0.13)');
    m1.addColorStop(0.5, 'rgba(50, 70, 130, 0.06)');
    m1.addColorStop(1, 'rgba(20, 30, 60, 0)');
    ctx.fillStyle = m1;
    ctx.fillRect(0, 0, W, H);

    var m2 = ctx.createRadialGradient(W * 0.78, H * 0.76, 0, W * 0.76, H * 0.75, W * 0.42);
    m2.addColorStop(0, 'rgba(95, 75, 150, 0.10)');
    m2.addColorStop(1, 'rgba(20, 30, 60, 0)');
    ctx.fillStyle = m2;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawStars(W, H, t) {
    var dx = (smoothMX - 0.5) * 36;
    var dy = (smoothMY - 0.5) * 24;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var x = ((s.x * W + dx * s.z) % W + W) % W;
      var y = ((s.y * H + dy * s.z) % H + H) % H;
      var tw = 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
      var a = s.alpha * tw;
      ctx.fillStyle = s.tint > 0.86 ? 'rgba(255,232,205,' + a.toFixed(3) + ')' : (s.tint > 0.6 ? 'rgba(205,225,255,' + a.toFixed(3) + ')' : 'rgba(242,246,255,' + a.toFixed(3) + ')');
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fill();

      if (s.size > 2.0) {
        ctx.strokeStyle = 'rgba(210,228,255,' + (a * 0.28).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - s.size * 3.2, y); ctx.lineTo(x + s.size * 3.2, y);
        ctx.moveTo(x, y - s.size * 3.2); ctx.lineTo(x, y + s.size * 3.2);
        ctx.stroke();
      }
    }

    // 极细星座连线（北斗七星勺形 + 仙后座 W，用相对坐标锚定在右上天区）
    var ox = W * 0.83 + dx * 0.5, oy = H * 0.17 + dy * 0.5;
    var unit = Math.min(W, H) * 0.09;
    var dipper = [[0, 0], [0.7, 0.2], [1.4, 0.05], [2.1, -0.35], [2.75, -0.15], [2.9, 0.5], [2.25, 0.45]];
    ctx.strokeStyle = 'rgba(165, 195, 245, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var d = 0; d < dipper.length; d++) {
      var px = ox + dipper[d][0] * unit, py = oy + dipper[d][1] * unit;
      if (d === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function drawMeteors(W, H, dt, t) {
    nextMeteorAt -= dt;
    if (nextMeteorAt <= 0) {
      nextMeteorAt = 4 + Math.random() * 6;
      meteors.push({
        x: W * (0.15 + Math.random() * 0.75),
        y: H * (0.08 + Math.random() * 0.3),
        vx: -(340 + Math.random() * 220),
        vy: 150 + Math.random() * 110,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.45
      });
    }
    for (var i = meteors.length - 1; i >= 0; i--) {
      var m = meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      var p = m.life / m.maxLife;
      if (p >= 1) { meteors.splice(i, 1); continue; }
      var alpha = Math.sin(p * Math.PI) * 0.85;
      var tailX = m.x - m.vx * 0.34;
      var tailY = m.y - m.vy * 0.34;
      var lg = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      lg.addColorStop(0, 'rgba(235,244,255,' + alpha.toFixed(3) + ')');
      lg.addColorStop(0.3, 'rgba(170,205,255,' + (alpha * 0.55).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(170,205,255,0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  }

  // ---------------- 文案 ----------------
  var PHASE_NAMES = {
    zh: ['新月', '娥眉月', '上弦月', '盈凸月', '满月', '亏凸月', '下弦月', '残月'],
    en: ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'],
    ja: ['新月', '三日月', '上弦の月', '十三夜の月', '満月', '十六夜の月', '下弦の月', '更待月']
  };
  var UI_TEXT = {
    zh: { label: '月相拨盘 · 拖动月球自转', live: '今夜月亮', dateSuffix: '', phaseLine: '当前月相：', illum: '亮面比例', moonNote: '拖动月亮可以自转，拨动下方滑块看月相流转。点击「今夜月亮」回到今晚。' },
    en: { label: 'Phase dial · Drag moon to rotate', live: 'Tonight', dateSuffix: '', phaseLine: 'Phase: ', illum: 'illuminated', moonNote: 'Drag the moon to rotate. Use the dial below to explore lunar phases.' },
    ja: { label: '月相ダイヤル · ドラッグで自転', live: '今夜の月', dateSuffix: '', phaseLine: '現在の月相：', illum: '輝面比', moonNote: 'ドラッグで月が自転します。下のダイヤルで満ち欠けを動かせます。' }
  };

  function phaseIndex(p) {
    // 将 0..1 映射到 8 段月相名：以 0(新月)、0.25(上弦)、0.5(满月)、0.75(下弦) 为中心偏移
    var seg = Math.floor(((p + 0.0625) % 1) * 8);
    return Math.min(7, Math.max(0, seg));
  }

  function moonIllumination(p) {
    return (1 - Math.cos(p * Math.PI * 2)) * 0.5;
  }

  function updateText() {
    var t = UI_TEXT[lang] || UI_TEXT.zh;
    var now = new Date();
    var dateStr = '';
    if (lang === 'en') {
      var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      dateStr = now.getDate() + ' ' + months[now.getMonth()];
    } else {
      dateStr = (now.getMonth() + 1) + '月' + now.getDate() + '日';
    }

    var pi = phaseIndex(phase);
    var pName = (PHASE_NAMES[lang] || PHASE_NAMES.zh)[pi];
    var pct = Math.round(moonIllumination(phase) * 100);

    var kicker = document.getElementById('sky-kicker');
    if (kicker) kicker.textContent = (lang === 'en') ? 'LUNAR OBSERVATORY' : (lang === 'ja' ? '月の観測所' : '月光观测台');

    var labelEl = document.getElementById('phase-label');
    if (labelEl) labelEl.textContent = t.label;
    var btn = document.getElementById('phase-live-btn');
    if (btn) btn.textContent = t.live;

    var dEl = document.getElementById('sky-date');
    if (dEl) dEl.textContent = dateStr;

    var descEl = document.getElementById('sky-desc');
    if (descEl) {
      if (lang === 'en') {
        descEl.textContent = 'Tonight: ' + pName + ' (' + pct + '% lit).\n' + t.moonNote;
      } else if (lang === 'ja') {
        descEl.textContent = '今夜の月は「' + pName + '」、輝面比は約 ' + pct + '%。\n' + t.moonNote;
      } else {
        descEl.textContent = '今晚的月亮是' + pName + '，亮面约 ' + pct + '%。\n' + t.moonNote;
      }
      // 如果是手动拨动状态（与今夜差距大），显示拨动后的月相信息
      if (Math.abs(((phase - realPhase + 1.5) % 1) - 0.5) > 0.012) {
        descEl.textContent = (lang === 'en'
          ? 'Now viewing: ' + pName + ' · ' + pct + '% illuminated.\n'
          : (lang === 'ja'
            ? '表示中：' + pName + '（輝面比 ' + pct + '%）\n'
            : '拨动中：' + pName + ' · 亮面 ' + pct + '%\n')) + t.moonNote;
      }
    }

    var subEl = document.getElementById('sky-sub');
    if (subEl) {
      subEl.textContent = (lang === 'en')
        ? 'Every phase is a tide of light; click the moon to spin it.'
        : (lang === 'ja' ? '月の満ち欠けは光の潮。いつも満月でなくていい。' : '月有阴晴圆缺，Code 与月光都不必时刻圆满。');
    }
  }

  // ---------------- 渲染主循环 ----------------
  function resizeCanvas() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(rect.width * dpr));
    var h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function frame(nowMs) {
    if (!active) return;
    if (!canvas || !ctx) return;
    var dt = lastT ? Math.min(0.05, (nowMs - lastT) / 1000) : 0.016;
    lastT = nowMs;
    elapsed += dt;

    resizeCanvas();
    var dpr = canvas.width / Math.max(1, canvas.getBoundingClientRect().width || 1);
    var W = canvas.width / dpr, H = canvas.height / dpr;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    smoothMX += (mouseX - smoothMX) * 0.06;
    smoothMY += (mouseY - smoothMY) * 0.06;

    // 更新月球角度平滑
    if (autoSpin && !draggingMoon) targetLon += dt * 0.07;
    lonRot += (targetLon - lonRot) * 0.12;
    latTilt += (targetLat - latTilt) * 0.12;

    // 月相平滑：今夜模式直接取 realPhase；手动模式取 manualPhase；回归动画平滑插值
    if (animT < 1) {
      animT = Math.min(1, (nowMs - animStartMs) / 1250);
      var ease = 1 - Math.pow(1 - animT, 3);
      var diff = animTarget - animFrom;
      if (diff > 0.5) diff -= 1;
      if (diff < -0.5) diff += 1;
      phase = (animFrom + diff * ease + 1) % 1;
    } else {
      phase = (manualPhase === null) ? computeRealPhase() : manualPhase;
    }

    drawBackground(W, H);
    drawStars(W, H, elapsed);
    drawMeteors(W, H, dt, elapsed);

    // 绘制月球位置与柔光晕
    var isMobile = W < 768;
    var cx, cy, r;
    if (isMobile) {
      r = Math.min(W, H * 0.5) * 0.21;
      cx = W * 0.62;
      cy = H * 0.27;
    } else {
      r = Math.min(W, H) * 0.255;
      cx = W * 0.68;
      cy = H * 0.43;
    }
    moonGeom.cx = cx; moonGeom.cy = cy; moonGeom.r = r;

    // 外层月晕
    var glowR = r * (1.55 + 0.25 * moonIllumination(phase));
    var gg = ctx.createRadialGradient(cx, cy, r * 0.86, cx, cy, glowR);
    var glowA = 0.12 + 0.14 * moonIllumination(phase);
    gg.addColorStop(0, 'rgba(178, 204, 255, ' + glowA.toFixed(3) + ')');
    gg.addColorStop(0.45, 'rgba(130, 168, 240, ' + (glowA * 0.35).toFixed(3) + ')');
    gg.addColorStop(1, 'rgba(100, 140, 230, 0)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 月球本体
    if (!albedo || !lut) {
      buildLunarTexture();
      buildLUT();
    }
    renderMoonPixels();
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 0.8, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(offCanvas, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    // 更新文案（约每 0.12s 节流一次，滑块拖动时也及时）
    if (!frame._lastTextT || elapsed - frame._lastTextT > 0.12) {
      frame._lastTextT = elapsed;
      updateText();
      var range = document.getElementById('phase-range');
      if (range && document.activeElement !== range) range.value = (phase * 100).toFixed(1);
    }

    ctx.restore();
  }

  function bindEvents() {
    var range = document.getElementById('phase-range');
    if (range) {
      range.addEventListener('input', function () {
        animT = 1;
        manualPhase = parseFloat(range.value) / 100;
        phase = manualPhase;
      });
    }
    var liveBtn = document.getElementById('phase-live-btn');
    if (liveBtn) {
      liveBtn.addEventListener('click', function () {
        manualPhase = null;
        animFrom = phase;
        animTarget = computeRealPhase();
        animStartMs = performance.now();
        animT = 0;
      });
    }

    if (canvas) {
      canvas.addEventListener('pointerdown', function (e) {
        var rect = canvas.getBoundingClientRect();
        var x = e.clientX - rect.left, y = e.clientY - rect.top;
        var dx = x - moonGeom.cx, dy = y - moonGeom.cy;
        if (Math.sqrt(dx * dx + dy * dy) <= moonGeom.r * 1.15) {
          draggingMoon = true;
          dragStart = { x: e.clientX, y: e.clientY, lon: targetLon, lat: targetLat };
          canvas.classList.add('is-dragging');
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault();
        }
      });
      window.addEventListener('pointermove', function (e) {
        if (!active || !canvas) return;
        var rect = canvas.getBoundingClientRect();
        mouseX = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        mouseY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
        if (draggingMoon && dragStart) {
          targetLon = dragStart.lon + (e.clientX - dragStart.x) * 0.009;
          targetLat = Math.max(-0.8, Math.min(0.8, dragStart.lat + (e.clientY - dragStart.y) * 0.007));
        }
      });
      window.addEventListener('pointerup', function () {
        if (draggingMoon) {
          draggingMoon = false;
          if (canvas) canvas.classList.remove('is-dragging');
        }
      });
    }
  }

  var api = {
    enter: function (l, th) {
      lang = l || lang || 'zh';
      theme = th || theme || 'day';
      if (!canvas) canvas = document.getElementById('sky-canvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');
      if (!offCanvas) {
        offCanvas = document.createElement('canvas');
        offCanvas.width = N;
        offCanvas.height = N;
        offCtx = offCanvas.getContext('2d');
        offImage = offCtx.createImageData(N, N);
      }
      if (!stars.length) buildStars();
      active = true;
      lastT = 0;
      resizeCanvas();
      updateText();
      var selfLoop = function (t) {
        if (!active) return;
        frame(t);
        rafId = requestAnimationFrame(selfLoop);
      };
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(selfLoop);
    },
    leave: function () {
      active = false;
      cancelAnimationFrame(rafId);
    },
    setLang: function (l) {
      lang = l || lang;
      if (active) updateText();
    },
    setTheme: function (th) {
      theme = th || theme;
    }
  };

  function bootInit() {
    bindEvents();
    setTimeout(function () {
      try { buildLunarTexture(); buildLUT(); } catch (e) {}
    }, 800);
  }

  window.AiyukiSky = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootInit);
  else bootInit();
})();
