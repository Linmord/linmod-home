/* scene.js — v4-plus 极光丝带 · 星尘 · 点击星光/爱心喷泉 背景引擎 (Three.js r160 UMD)
 * 暴露 window.AuroraScene，供 app.js 调用：
 *   setPalette(index) / setNightMode(isNight) / burstAt(clientX, clientY, kind) / pulse(strength) / setPaused(isPaused)
 * 所有 WebGL 初始化均做兜底，失败时接口仍然存在且可安全空转。
 */
(function () {
  'use strict';

  var PALETTES = [
    { a: '#ff8ec6', b: '#b58cff', c: '#9de8df' }, // 0 粉紫极光
    { a: '#6ee7cf', b: '#7cc8ff', c: '#b5a6ff' }, // 1 薄荷极光
    { a: '#ff9a8b', b: '#ffbe7d', c: '#e59bff' }, // 2 蜜桃落日
    { a: '#c084fc', b: '#818cf8', c: '#f0abfc' }  // 3 薰衣草星夜
  ];

  var STAR_COUNT = 550;
  var BURST_COUNT = 36;
  var BURST_LIFE = 1.2;
  var BURST_GRAVITY = 2.5;

  var state = {
    paletteIndex: 0,
    targetNight: 0,
    nightVal: 0,
    pulseVal: 0,
    paused: false,
    ready: false
  };

  // ---------- 内部引用 ----------
  var THREE = null;
  var renderer = null;
  var scene = null;
  var camera = null;
  var ribbonGroup = null;
  var layers = [];
  var shared = null;
  var targetA = null;
  var targetB = null;
  var targetC = null;

  var stars = null;
  var starGeometry = null;
  var starMaterial = null;
  var starPositions = null;
  var starDrift = null;
  var starTexture = null;
  var burstStarTexture = null;
  var burstHeartTexture = null;

  var bursts = [];

  var mouse = { x: 0, y: 0 };
  var targetMouse = { x: 0, y: 0 };
  var mouseUv = { x: 0.5, y: 0.5 };
  var targetMouseUv = { x: 0.5, y: 0.5 };

  var rafId = 0;
  var lastTime = 0;
  var elapsed = 0;
  var width = 1;
  var height = 1;

  function safeWarn(message, error) {
    if (window.console && window.console.warn) {
      window.console.warn('[AuroraScene] ' + message, error || '');
    }
  }

  // ---------- 公开接口（脚本同步执行时立即挂载） ----------
  var api = {
    setPalette: function (index) {
      var i = parseInt(index, 10);
      if (!isFinite(i)) i = 0;
      i = ((i % PALETTES.length) + PALETTES.length) % PALETTES.length;
      state.paletteIndex = i;
      if (targetA && targetB && targetC && THREE) {
        targetA.set(PALETTES[i].a);
        targetB.set(PALETTES[i].b);
        targetC.set(PALETTES[i].c);
      }
    },

    setNightMode: function (isNight) {
      state.targetNight = isNight ? 1 : 0;
    },

    burstAt: function (clientX, clientY, kind) {
      try {
        spawnBurst(clientX, clientY, kind);
      } catch (e) {
        safeWarn('burstAt failed', e);
      }
    },

    pulse: function (strength) {
      var s = (typeof strength === 'number' && isFinite(strength)) ? strength : 1.0;
      s = Math.max(0.25, Math.min(2.0, s));
      state.pulseVal = Math.max(state.pulseVal, s);
      if (shared) shared.uPulse.value = state.pulseVal;
    },

    setPaused: function (isPaused) {
      state.paused = !!isPaused;
      if (!state.paused) {
        lastTime = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
      }
    }
  };

  window.AuroraScene = api;

  // ---------- 着色器 ----------
  var VERTEX_SHADER = [
    'uniform float uTime;',
    'uniform vec2 uMouse;',
    'uniform vec2 uMouseUv;',
    'uniform float uPulse;',
    'uniform float uLayer;',
    'varying vec2 vUv;',
    'varying float vElev;',
    'void main() {',
    '  vUv = uv;',
    '  vec3 pos = position;',
    '  float t = uTime;',
    '  float elev = 0.0;',
    // 多组 sin/cos 波浪叠加：频率 0.34~0.88，振幅 0.62~1.20
    '  elev += sin(pos.x * 0.38 + t * 0.55 + uLayer * 1.7) * 1.20;',
    '  elev += cos(pos.y * 0.52 - t * 0.42 + uLayer * 0.9) * 0.95;',
    '  elev += sin((pos.x * 0.34 + pos.y * 0.46) + t * 0.33 + uLayer * 2.1) * 0.78;',
    '  elev += cos((pos.x * 0.71 - pos.y * 0.37) - t * 0.61 + uLayer) * 0.64;',
    '  elev += sin((pos.x * 0.88 + pos.y * 0.35) + t * 0.27 + uLayer * 1.3) * 0.62;',
    // 鼠标涟漪：靠近 uMouseUv 的顶点按 exp(-dist*dist*10.0) 波起
    '  float mDist = distance(uv, uMouseUv);',
    '  float mRipple = exp(-mDist * mDist * 10.0) * sin(mDist * 26.0 - t * 5.0);',
    '  elev += mRipple * (1.45 + uMouse.y * 0.35);',
    '  pos.z += elev;',
    // 音符冲击波 uPulse
    '  float r = length(vUv - vec2(0.5));',
    '  pos.z += uPulse * 1.6 * sin(r * 22.0 - uTime * 10.0) * exp(-r * 2.5);',
    '  vElev = pos.z;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);',
    '}'
  ].join('\n');

  var FRAGMENT_SHADER = [
    'uniform float uTime;',
    'uniform vec3 uColorA;',
    'uniform vec3 uColorB;',
    'uniform vec3 uColorC;',
    'uniform float uNight;',
    'uniform float uLayer;',
    'varying vec2 vUv;',
    'varying float vElev;',
    'void main() {',
    // 流动相位
    '  float phase = vUv.x * 2.5 + vElev * 0.3 + uTime * 0.08 + uLayer * 0.7;',
    // 三色平滑循环 mix（A -> B -> C -> A）
    '  float k = fract(phase / 3.0);',
    '  vec3 col;',
    '  if (k < 0.333333) {',
    '    col = mix(uColorA, uColorB, smoothstep(0.0, 0.333333, k));',
    '  } else if (k < 0.666667) {',
    '    col = mix(uColorB, uColorC, smoothstep(0.333333, 0.666667, k));',
    '  } else {',
    '    col = mix(uColorC, uColorA, smoothstep(0.666667, 1.0, k));',
    '  }',
    // 柔白珠光高光
    '  float sheen = pow(0.5 + 0.5 * sin(phase * 1.7 + vUv.y * 6.0 + uTime * 0.21), 5.0);',
    '  float shimmer = pow(max(0.0, 0.5 + 0.5 * sin(vUv.x * 34.0 + vElev * 5.0 - uTime * 0.8)), 14.0);',
    '  vec3 pearl = vec3(1.0, 0.96, 1.0);',
    '  col = mix(col, pearl, clamp(sheen * (0.34 + uNight * 0.12) + shimmer * 0.18, 0.0, 0.62));',
    // 边缘羽化：只使用 smoothstep(0.0, x, ...) 与 1.0 - smoothstep(...) 形式
    '  float border = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));',
    '  border *= smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));',
    // 流动的极光带遮罩，让三层大平面呈现丝带般的明暗起伏
    '  float flow = 0.5 + 0.5 * sin(vUv.x * 5.2 + vElev * 1.1 + uTime * 0.19 + uLayer * 1.7);',
    '  float folds = 0.5 + 0.5 * sin(vUv.y * 6.5 + vUv.x * 2.1 - uTime * 0.13 + uLayer * 0.9);',
    '  float ribbons = smoothstep(0.28, 0.82, flow * 0.62 + folds * 0.38);',
    '  float edge = border * (0.16 + 0.84 * ribbons);',
    // 夜晚：与 #1a1033（线性空间）做 0.15 比例混合，并叠加主色提亮出霓虹荧光感
    '  vec3 nightBase = vec3(0.0103, 0.0052, 0.0331);',
    '  col = mix(col, nightBase, uNight * 0.15);',
    '  col += uColorA * uNight * 0.18;',
    '  float alpha = (0.62 + uNight * 0.22) * edge;',
    '  gl_FragColor = vec4(col, alpha);',
    '#include <colorspace_fragment>',
    '}'
  ].join('\n');

  // ---------- Canvas 程序化贴图 ----------
  function finishTexture(canvas) {
    var tex = new THREE.CanvasTexture(canvas);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function makeDotTexture() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    if (!ctx) return null;
    // 粉紫色径向渐变柔光星点
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.16, 'rgba(255,242,255,0.98)');
    g.addColorStop(0.38, 'rgba(242,186,255,0.68)');
    g.addColorStop(0.68, 'rgba(214,150,255,0.26)');
    g.addColorStop(1.0, 'rgba(196,132,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return finishTexture(c);
  }

  function makeStarTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    if (!ctx) return null;

    var glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 62);
    glow.addColorStop(0.0, 'rgba(255,255,255,0.98)');
    glow.addColorStop(0.22, 'rgba(255,236,255,0.72)');
    glow.addColorStop(0.52, 'rgba(255,176,244,0.26)');
    glow.addColorStop(1.0, 'rgba(255,150,235,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);

    ctx.save();
    ctx.translate(64, 64);
    ctx.beginPath();
    var i, ang, rad, px, py;
    for (i = 0; i < 8; i++) {
      ang = -Math.PI / 2 + i * Math.PI / 4;
      rad = (i % 2 === 0) ? 55 : 13;
      px = Math.cos(ang) * rad;
      py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    var sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 55);
    sg.addColorStop(0.0, 'rgba(255,255,255,1)');
    sg.addColorStop(0.45, 'rgba(255,240,255,0.96)');
    sg.addColorStop(1.0, 'rgba(255,190,244,0.55)');
    ctx.fillStyle = sg;
    ctx.shadowColor = 'rgba(255,160,240,0.9)';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();

    return finishTexture(c);
  }

  function makeHeartTexture() {
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    if (!ctx) return null;

    var glow = ctx.createRadialGradient(64, 66, 4, 64, 66, 62);
    glow.addColorStop(0.0, 'rgba(255,150,210,0.55)');
    glow.addColorStop(0.5, 'rgba(255,120,195,0.22)');
    glow.addColorStop(1.0, 'rgba(255,100,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);

    ctx.save();
    ctx.translate(64, 64);
    ctx.scale(1.05, 1.05);
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.bezierCurveTo(-54, 6, -54, -42, -22, -42);
    ctx.bezierCurveTo(-8, -42, 0, -32, 0, -22);
    ctx.bezierCurveTo(0, -32, 8, -42, 22, -42);
    ctx.bezierCurveTo(54, -42, 54, 6, 0, 38);
    ctx.closePath();
    var hg = ctx.createLinearGradient(0, -42, 0, 38);
    hg.addColorStop(0.0, '#ffd2ee');
    hg.addColorStop(0.42, '#ff8ccb');
    hg.addColorStop(1.0, '#ff4f9f');
    ctx.fillStyle = hg;
    ctx.shadowColor = 'rgba(255,120,200,0.9)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.restore();

    // 高光
    ctx.save();
    ctx.translate(46, 45);
    ctx.rotate(-0.55);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
    ctx.restore();

    return finishTexture(c);
  }

  // ---------- 初始化 ----------
  function init() {
    THREE = window.THREE;
    if (!THREE) {
      safeWarn('THREE 未加载，背景引擎保持空转。');
      return;
    }

    var canvas = document.getElementById('bg-canvas');
    if (!canvas) {
      safeWarn('#bg-canvas 不存在，背景引擎保持空转。');
      return;
    }

    width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      safeWarn('WebGLRenderer 创建失败，背景引擎保持空转。', e);
      renderer = null;
      return;
    }

    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
      if (THREE.SRGBColorSpace && 'outputColorSpace' in renderer) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      if (THREE.NoToneMapping !== undefined) renderer.toneMapping = THREE.NoToneMapping;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
      camera.position.set(0, 0, 14);

      // 共享 uniform（三个材质引用同一对象，每帧只需更新一次）
      shared = {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uMouseUv: { value: new THREE.Vector2(0.5, 0.5) },
        uNight: { value: state.nightVal },
        uPulse: { value: state.pulseVal }
      };

      targetA = new THREE.Color(PALETTES[state.paletteIndex].a);
      targetB = new THREE.Color(PALETTES[state.paletteIndex].b);
      targetC = new THREE.Color(PALETTES[state.paletteIndex].c);
      api.setPalette(state.paletteIndex);

      // ---------- 三层极光丝带 ----------
      ribbonGroup = new THREE.Group();
      scene.add(ribbonGroup);

      var isMobile = width < 768;
      var segX = isMobile ? 100 : 180;
      var segY = isMobile ? 50 : 90;

      // y 分别 -2.5 / 1.2 / -5.0；z 分别 -6 / -9 / -12，x 与 z 轴小角度微调
      var layerConfigs = [
        { x: -0.8, y: -2.5, z: -6.0, rz: -0.035, layer: 0.0 },
        { x: 0.9, y: 1.2, z: -9.0, rz: 0.028, layer: 1.0 },
        { x: -0.5, y: -5.0, z: -12.0, rz: -0.022, layer: 2.0 }
      ];

      for (var li = 0; li < layerConfigs.length; li++) {
        var cfg = layerConfigs[li];
        var geometry = new THREE.PlaneGeometry(42, 24, segX, segY);
        var material = new THREE.ShaderMaterial({
          uniforms: {
            uTime: shared.uTime,
            uMouse: shared.uMouse,
            uMouseUv: shared.uMouseUv,
            uNight: shared.uNight,
            uPulse: shared.uPulse,
            uLayer: { value: cfg.layer },
            uColorA: { value: targetA.clone() },
            uColorB: { value: targetB.clone() },
            uColorC: { value: targetC.clone() }
          },
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide
        });

        var mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -0.62;
        mesh.rotation.z = cfg.rz;
        mesh.position.set(cfg.x, cfg.y, cfg.z);
        mesh.frustumCulled = false;
        ribbonGroup.add(mesh);
        layers.push({ mesh: mesh, material: material, uniforms: material.uniforms });
      }

      // ---------- 星尘粒子 ----------
      starTexture = makeDotTexture();
      burstStarTexture = makeStarTexture();
      burstHeartTexture = makeHeartTexture();

      starPositions = new Float32Array(STAR_COUNT * 3);
      var starColors = new Float32Array(STAR_COUNT * 3);
      starDrift = new Float32Array(STAR_COUNT * 2);

      var starColorSet = [
        new THREE.Color('#ffd6f4'), // 粉
        new THREE.Color('#e2b8ff'), // 紫
        new THREE.Color('#ffffff'), // 白
        new THREE.Color('#bfe9ff')  // 淡青
      ];

      for (var si = 0; si < STAR_COUNT; si++) {
        var s3 = si * 3;
        starPositions[s3] = Math.random() * 32 - 16;       // x ∈ [-16, 16]
        starPositions[s3 + 1] = Math.random() * 20 - 10;   // y ∈ [-10, 10]
        starPositions[s3 + 2] = Math.random() * 10 - 8;    // z ∈ [-8, 2]

        starDrift[si * 2] = (Math.random() - 0.5) * 0.22;  // 水平慢漂
        starDrift[si * 2 + 1] = 0.07 + Math.random() * 0.24; // 缓慢上升

        var pick = Math.random();
        var sc = pick < 0.3 ? starColorSet[2] : (pick < 0.62 ? starColorSet[0] : (pick < 0.86 ? starColorSet[1] : starColorSet[3]));
        var brightness = 0.78 + Math.random() * 0.22;
        starColors[s3] = sc.r * brightness;
        starColors[s3 + 1] = sc.g * brightness;
        starColors[s3 + 2] = sc.b * brightness;
      }

      starGeometry = new THREE.BufferGeometry();
      starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

      // NormalBlending + 粉紫渐变圆点：浅色背景下也清晰可见
      starMaterial = new THREE.PointsMaterial({
        map: starTexture || null,
        color: 0xffffff,
        size: 0.25,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        vertexColors: true,
        blending: THREE.NormalBlending
      });
      if (starMaterial.toneMapped !== undefined) starMaterial.toneMapped = false;

      stars = new THREE.Points(starGeometry, starMaterial);
      stars.frustumCulled = false;
      scene.add(stars);

      // ---------- 事件 ----------
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });

      state.ready = true;
      lastTime = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
      rafId = window.requestAnimationFrame(loop);
    } catch (e) {
      safeWarn('初始化失败，背景引擎保持空转。', e);
      state.ready = false;
    }
  }

  // ---------- 指针与尺寸 ----------
  function onPointerMove(e) {
    if (!e) return;
    var w = Math.max(1, window.innerWidth || 1);
    var h = Math.max(1, window.innerHeight || 1);
    var cx = (typeof e.clientX === 'number' && isFinite(e.clientX)) ? e.clientX : w * 0.5;
    var cy = (typeof e.clientY === 'number' && isFinite(e.clientY)) ? e.clientY : h * 0.5;

    targetMouse.x = Math.max(-1, Math.min(1, (cx / w) * 2 - 1));
    targetMouse.y = Math.max(-1, Math.min(1, -((cy / h) * 2 - 1)));

    targetMouseUv.x = Math.max(0, Math.min(1, cx / w));
    targetMouseUv.y = Math.max(0, Math.min(1, 1 - cy / h));
  }

  function onResize() {
    if (!renderer || !camera) return;
    width = Math.max(1, window.innerWidth || 1);
    height = Math.max(1, window.innerHeight || 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    // 暂停状态下窗口尺寸变化后重绘一次，避免画布被清空
    if (state.paused) renderer.render(scene, camera);
  }

  // ---------- 点击粒子喷泉 ----------
  function spawnBurst(clientX, clientY, kind) {
    if (!state.ready || !scene || !camera || !THREE) return;

    var w = Math.max(1, window.innerWidth || 1);
    var h = Math.max(1, window.innerHeight || 1);
    var cx = (typeof clientX === 'number' && isFinite(clientX)) ? clientX : w * 0.5;
    var cy = (typeof clientY === 'number' && isFinite(clientY)) ? clientY : h * 0.5;

    // 屏幕像素坐标 -> z = 2 平面世界坐标（近似线性换算）
    var dist = camera.position.z - 2.0;
    var halfH = Math.tan((camera.fov * Math.PI / 180) * 0.5) * dist;
    var halfW = halfH * (w / h);
    var wx = ((cx / w) * 2 - 1) * halfW;
    var wy = -((cy / h) * 2 - 1) * halfH;

    var isHeart = (kind === 'heart');
    var positions = new Float32Array(BURST_COUNT * 3);
    var colors = new Float32Array(BURST_COUNT * 3);
    var velocities = new Float32Array(BURST_COUNT * 3);

    var starColors = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffe08a'),
      new THREE.Color('#d7b3ff'),
      new THREE.Color('#ff9ed6'),
      new THREE.Color('#9de8df')
    ];
    var heartColors = [
      new THREE.Color('#ffd0ec'),
      new THREE.Color('#ff8ec6'),
      new THREE.Color('#ff5fa2'),
      new THREE.Color('#ffb3dd')
    ];
    var palette = isHeart ? heartColors : starColors;

    for (var i = 0; i < BURST_COUNT; i++) {
      var idx = i * 3;
      positions[idx] = wx + (Math.random() - 0.5) * 0.12;
      positions[idx + 1] = wy + (Math.random() - 0.5) * 0.12;
      positions[idx + 2] = 2.0 + (Math.random() - 0.5) * 0.1;

      // 球形均匀方向 + 向上喷泉偏置
      var u = Math.random() * 2 - 1;
      var theta = Math.random() * Math.PI * 2;
      var ring = Math.sqrt(Math.max(0, 1 - u * u));
      var speed = 1.3 + Math.random() * 2.3;
      velocities[idx] = ring * Math.cos(theta) * speed;
      velocities[idx + 1] = u * speed + 0.85;
      velocities[idx + 2] = ring * Math.sin(theta) * speed * 0.55;

      var c = palette[Math.floor(Math.random() * palette.length)];
      var b = 0.85 + Math.random() * 0.15;
      colors[idx] = c.r * b;
      colors[idx + 1] = c.g * b;
      colors[idx + 2] = c.b * b;
    }

    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    var material = new THREE.PointsMaterial({
      map: isHeart ? burstHeartTexture : burstStarTexture,
      color: 0xffffff,
      size: isHeart ? 0.62 : 0.5,
      sizeAttenuation: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.NormalBlending
    });
    if (material.toneMapped !== undefined) material.toneMapped = false;

    var points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    points.renderOrder = 10;
    scene.add(points);

    bursts.push({
      points: points,
      geometry: geometry,
      material: material,
      velocities: velocities,
      age: 0,
      life: BURST_LIFE,
      count: BURST_COUNT
    });
  }

  function updateBursts(dt) {
    for (var b = bursts.length - 1; b >= 0; b--) {
      var burst = bursts[b];
      burst.age += dt;

      if (burst.age >= burst.life) {
        scene.remove(burst.points);
        burst.geometry.dispose();
        burst.material.dispose();
        bursts.splice(b, 1);
        continue;
      }

      var posAttr = burst.geometry.attributes.position;
      var arr = posAttr.array;
      var vel = burst.velocities;
      for (var p = 0; p < burst.count; p++) {
        var pi = p * 3;
        vel[pi + 1] -= BURST_GRAVITY * dt;
        arr[pi] += vel[pi] * dt;
        arr[pi + 1] += vel[pi + 1] * dt;
        arr[pi + 2] += vel[pi + 2] * dt;
      }
      posAttr.needsUpdate = true;

      var fade = 1 - burst.age / burst.life;
      burst.material.opacity = Math.max(0, Math.min(1, fade));
    }
  }

  // ---------- 主循环 ----------
  function loop(now) {
    rafId = window.requestAnimationFrame(loop);
    if (!renderer || !scene || !camera || !state.ready) return;

    if (typeof now !== 'number') {
      now = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
    }

    // 暂停：画布定格保留，不更新也不重绘
    if (state.paused) {
      lastTime = now;
      return;
    }

    var dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!isFinite(dt) || dt < 0) dt = 0;
    if (dt > 0.05) dt = 0.05;

    elapsed += dt;
    shared.uTime.value = elapsed;

    // 鼠标平滑 + uniform 更新
    mouse.x += (targetMouse.x - mouse.x) * 0.055;
    mouse.y += (targetMouse.y - mouse.y) * 0.055;
    mouseUv.x += (targetMouseUv.x - mouseUv.x) * 0.08;
    mouseUv.y += (targetMouseUv.y - mouseUv.y) * 0.08;
    shared.uMouse.value.set(mouse.x, mouse.y);
    shared.uMouseUv.value.set(mouseUv.x, mouseUv.y);

    // 丝带组轻微视差旋转（±0.05 rad）
    ribbonGroup.rotation.y += (mouse.x * 0.05 - ribbonGroup.rotation.y) * 0.06;
    ribbonGroup.rotation.x += (-mouse.y * 0.035 - ribbonGroup.rotation.x) * 0.06;

    // 色盘平滑过渡
    for (var i = 0; i < layers.length; i++) {
      var u = layers[i].uniforms;
      u.uColorA.value.lerp(targetA, 0.04);
      u.uColorB.value.lerp(targetB, 0.04);
      u.uColorC.value.lerp(targetC, 0.04);
    }

    // 日夜模式平滑过渡
    state.nightVal += (state.targetNight - state.nightVal) * 0.06;
    if (Math.abs(state.targetNight - state.nightVal) < 0.0005) state.nightVal = state.targetNight;
    shared.uNight.value = state.nightVal;

    // 星尘：opacity 0.55 -> 1.0，size 同步变大，夜间更闪亮
    if (starMaterial) {
      starMaterial.opacity = 0.55 + state.nightVal * 0.45;
      starMaterial.size = 0.25 + state.nightVal * 0.13;
    }

    // 音符冲击波衰减
    state.pulseVal *= 0.94;
    if (state.pulseVal < 0.0005) state.pulseVal = 0;
    shared.uPulse.value = state.pulseVal;

    // 星尘缓慢上升/漂移并在边界循环
    if (starGeometry && starPositions && starDrift) {
      var starPosAttr = starGeometry.attributes.position;
      var sa = starPosAttr.array;
      for (var s = 0; s < STAR_COUNT; s++) {
        var s3 = s * 3;
        sa[s3] += starDrift[s * 2] * dt;
        sa[s3 + 1] += starDrift[s * 2 + 1] * dt;
        if (sa[s3 + 1] > 10) sa[s3 + 1] = -10;
        if (sa[s3] > 16) sa[s3] = -16;
        else if (sa[s3] < -16) sa[s3] = 16;
      }
      starPosAttr.needsUpdate = true;
    }

    // 点击粒子喷泉
    updateBursts(dt);

    renderer.render(scene, camera);
  }

  init();
})();
