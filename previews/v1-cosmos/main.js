/* ============================================================
   V1 · 星月环游 / Moonlit Cosmos
   Three.js r160 (UMD, global THREE)
   ============================================================ */

(function () {
  'use strict';

  /* ------------------------------------------------------------
     1. 邮箱复制（独立于 WebGL，即使 3D 失败也可用）
     ------------------------------------------------------------ */
  const copyBtn = document.getElementById('copy-email');

  if (copyBtn) {
    const EMAIL = 'w2638301509@gmail.com';
    let copyTimer = null;

    const fallbackCopy = (text) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };

    copyBtn.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(EMAIL);
          copied = true;
        }
      } catch (err) {
        copied = false;
      }
      if (!copied) {
        fallbackCopy(EMAIL);
      }

      copyBtn.textContent = '已复制 ✓';
      copyBtn.classList.add('is-copied');
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.textContent = '复制';
        copyBtn.classList.remove('is-copied');
        copyTimer = null;
      }, 1800);
    });
  }

  /* ------------------------------------------------------------
     2. WebGL 初始化与兜底
     ------------------------------------------------------------ */
  const canvasEl = document.getElementById('cosmos-canvas');
  if (!canvasEl) return;

  if (typeof THREE === 'undefined') {
    canvasEl.style.display = 'none';
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    if (!renderer || !renderer.getContext()) {
      throw new Error('WebGL context unavailable');
    }
  } catch (err) {
    canvasEl.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  /* ------------------------------------------------------------
     3. 场景、相机与灯光
     ------------------------------------------------------------ */
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 150);
  camera.position.set(0, 0, 8);
  scene.add(camera);

  const ambientLight = new THREE.AmbientLight(0xfff5fb, 1.1);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffd6ec, 1.6);
  dirLight.position.set(-4, 6, 5);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0xb794f6, 2.5, 30);
  pointLight.position.set(6.5, 2.2, -4);
  scene.add(pointLight);

  /* ------------------------------------------------------------
     4. 工具函数与程序化 Canvas 纹理
     ------------------------------------------------------------ */
  const TAU = Math.PI * 2;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(20260214);

  function makeTexture(canvas) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function createSoftGlowTexture(size, stops) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (let i = 0; i < stops.length; i++) {
      g.addColorStop(stops[i][0], stops[i][1]);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return makeTexture(c);
  }

  /* ---- 主星球纹理：奶油粉紫渐变 + 朦胧云带 1024×512 ---- */
  function createPlanetTexture() {
    const W = 1024;
    const H = 512;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const base = ctx.createLinearGradient(0, 0, W, H);
    base.addColorStop(0.0, '#ff9ec7');
    base.addColorStop(0.24, '#c79bff');
    base.addColorStop(0.48, '#ffd6ea');
    base.addColorStop(0.74, '#b48cff');
    base.addColorStop(1.0, '#ff9ec7');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // 大块柔和光晕
    const pools = [
      { x: 190, y: 150, r: 300, c0: 'rgba(255,140,195,0.78)', c1: 'rgba(255,140,195,0.25)' },
      { x: 820, y: 330, r: 330, c0: 'rgba(178,130,255,0.72)', c1: 'rgba(178,130,255,0.25)' },
      { x: 520, y: 70, r: 260, c0: 'rgba(255,158,205,0.65)', c1: 'rgba(255,158,205,0.22)' },
      { x: 420, y: 470, r: 280, c0: 'rgba(232,213,255,0.52)', c1: 'rgba(232,213,255,0.16)' },
      { x: 900, y: 90, r: 210, c0: 'rgba(255,243,248,0.5)', c1: 'rgba(255,243,248,0.14)' }
    ];
    for (let i = 0; i < pools.length; i++) {
      const p = pools[i];
      const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      rg.addColorStop(0, p.c0);
      rg.addColorStop(0.55, p.c1);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }

    // 朦胧云带
    const bands = [
      { base: 96, amp: 22, freq: 0.0105, phase: 0.4, width: 34, color: 'rgba(255,243,248,0.34)' },
      { base: 150, amp: 30, freq: 0.0085, phase: 2.1, width: 52, color: 'rgba(255,255,255,0.30)' },
      { base: 214, amp: 20, freq: 0.0120, phase: 4.0, width: 26, color: 'rgba(255,209,227,0.36)' },
      { base: 282, amp: 36, freq: 0.0075, phase: 1.2, width: 60, color: 'rgba(217,194,255,0.30)' },
      { base: 346, amp: 24, freq: 0.0110, phase: 3.2, width: 40, color: 'rgba(255,255,255,0.34)' },
      { base: 414, amp: 26, freq: 0.0090, phase: 5.1, width: 46, color: 'rgba(232,213,255,0.36)' },
      { base: 460, amp: 18, freq: 0.0130, phase: 0.9, width: 30, color: 'rgba(255,209,227,0.30)' }
    ];

    ctx.save();
    ctx.filter = 'blur(12px)';
    ctx.lineCap = 'round';
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      for (let k = -1; k <= 1; k++) {
        const offset = k * W;
        ctx.beginPath();
        for (let x = -40; x <= W + 40; x += 16) {
          const y = b.base
            + Math.sin(x * b.freq + b.phase) * b.amp
            + Math.sin(x * b.freq * 2.3 + b.phase * 1.7) * b.amp * 0.32
            + Math.sin(x * b.freq * 0.55 + b.phase * 0.6) * b.amp * 0.55;
          if (x === -40) {
            ctx.moveTo(x + offset, y);
          } else {
            ctx.lineTo(x + offset, y);
          }
        }
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width;
        ctx.stroke();
      }
    }
    ctx.restore();

    // 细长的高光云丝
    const wisps = [
      { y: 128, amp: 16, freq: 0.012, phase: 1.4, width: 6, color: 'rgba(255,255,255,0.38)' },
      { y: 252, amp: 20, freq: 0.010, phase: 3.6, width: 8, color: 'rgba(255,255,255,0.30)' },
      { y: 380, amp: 18, freq: 0.011, phase: 5.4, width: 6, color: 'rgba(255,255,255,0.32)' }
    ];

    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.lineCap = 'round';
    for (let i = 0; i < wisps.length; i++) {
      const b = wisps[i];
      for (let k = -1; k <= 1; k++) {
        const offset = k * W;
        ctx.beginPath();
        for (let x = -40; x <= W + 40; x += 12) {
          const y = b.y
            + Math.sin(x * b.freq + b.phase) * b.amp
            + Math.sin(x * b.freq * 2.1 + b.phase) * b.amp * 0.4;
          if (x === -40) {
            ctx.moveTo(x + offset, y);
          } else {
            ctx.lineTo(x + offset, y);
          }
        }
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width;
        ctx.stroke();
      }
    }
    ctx.restore();

    // 奶油色极冠
    let cap = ctx.createLinearGradient(0, 0, 0, 86);
    cap.addColorStop(0, 'rgba(255,248,252,0.78)');
    cap.addColorStop(1, 'rgba(255,248,252,0)');
    ctx.fillStyle = cap;
    ctx.fillRect(0, 0, W, 86);

    cap = ctx.createLinearGradient(0, H, 0, H - 92);
    cap.addColorStop(0, 'rgba(255,248,252,0.7)');
    cap.addColorStop(1, 'rgba(255,248,252,0)');
    ctx.fillStyle = cap;
    ctx.fillRect(0, H - 92, W, 92);

    // 细微的星尘颗粒
    for (let i = 0; i < 70; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 0.6 + rng() * 1.4;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.12 + rng() * 0.2).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }

    return makeTexture(c);
  }

  /* ---- 土星环纹理：环向条纹透明度渐变 ---- */
  function createRingTexture() {
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const outer = size / 2;
    const inner = outer * (1.85 / 2.85);

    const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
    const stops = [
      [0.000, 'rgba(255,255,255,0)'],
      [0.025, 'rgba(255,243,248,0.85)'],
      [0.070, 'rgba(255,209,227,0.88)'],
      [0.150, 'rgba(255,255,255,0.22)'],
      [0.220, 'rgba(255,233,201,0.78)'],
      [0.310, 'rgba(255,255,255,0.16)'],
      [0.390, 'rgba(217,194,255,0.76)'],
      [0.470, 'rgba(255,209,227,0.24)'],
      [0.550, 'rgba(255,255,255,0.86)'],
      [0.640, 'rgba(255,224,238,0.62)'],
      [0.720, 'rgba(255,243,213,0.28)'],
      [0.800, 'rgba(255,255,255,0.68)'],
      [0.880, 'rgba(255,209,227,0.42)'],
      [0.950, 'rgba(255,255,255,0.55)'],
      [0.985, 'rgba(255,243,248,0.25)'],
      [1.000, 'rgba(255,255,255,0)']
    ];
    for (let i = 0; i < stops.length; i++) {
      grad.addColorStop(stops[i][0], stops[i][1]);
    }

    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, TAU, false);
    ctx.arc(cx, cy, inner, 0, TAU, true);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill('evenodd');

    // 细密的同心环纹
    const ringColors = [
      'rgba(255,255,255,0.34)',
      'rgba(255,209,227,0.32)',
      'rgba(217,194,255,0.28)',
      'rgba(255,236,205,0.30)'
    ];
    for (let r = inner + 3; r < outer - 2; r += 3 + rng() * 5) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.strokeStyle = ringColors[Math.floor(rng() * ringColors.length)];
      ctx.lineWidth = 0.6 + rng() * 1.8;
      ctx.stroke();
    }

    // 内缘柔和过渡
    const innerGlow = ctx.createRadialGradient(cx, cy, inner - 4, cx, cy, inner + 30);
    innerGlow.addColorStop(0, 'rgba(255,255,255,0)');
    innerGlow.addColorStop(0.45, 'rgba(255,255,255,0.22)');
    innerGlow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = innerGlow;
    ctx.fillRect(0, 0, size, size);

    return makeTexture(c);
  }

  /* ---- 十字星光 ---- */
  function createCrossStarTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 120);
    halo.addColorStop(0, 'rgba(255,255,255,0.55)');
    halo.addColorStop(0.35, 'rgba(255,228,247,0.18)');
    halo.addColorStop(1, 'rgba(255,228,247,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    function drawStar(ox, oy, outerR, innerR, rot) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = (i % 2 === 0) ? outerR : innerR;
        const a = rot + i * Math.PI / 4;
        const x = ox + Math.cos(a) * r;
        const y = oy + Math.sin(a) * r;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    drawStar(cx, cy, 116, 8, 0);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = '#ffffff';
    drawStar(cx, cy, 58, 5, Math.PI / 4);
    ctx.restore();

    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22);
    core.addColorStop(0, 'rgba(255,255,255,1)');
    core.addColorStop(0.5, 'rgba(255,255,255,0.65)');
    core.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = core;
    ctx.fillRect(cx - 24, cy - 24, 48, 48);

    return makeTexture(c);
  }

  /* ---- 流星线性发光条 ---- */
  function createMeteorTexture() {
    const W = 512;
    const H = 64;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.35, 'rgba(255,225,246,0.22)');
    g.addColorStop(0.7, 'rgba(255,236,250,0.72)');
    g.addColorStop(0.92, 'rgba(255,255,255,1)');
    g.addColorStop(0.985, 'rgba(255,255,255,0.95)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 垂直方向羽化，形成细长光束
    ctx.globalCompositeOperation = 'destination-in';
    const v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0.0, 'rgba(0,0,0,0)');
    v.addColorStop(0.36, 'rgba(0,0,0,0.5)');
    v.addColorStop(0.5, 'rgba(0,0,0,1)');
    v.addColorStop(0.64, 'rgba(0,0,0,0.5)');
    v.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    // 前端亮核
    const head = ctx.createRadialGradient(W * 0.93, H / 2, 0, W * 0.93, H / 2, 30);
    head.addColorStop(0, 'rgba(255,255,255,0.95)');
    head.addColorStop(0.35, 'rgba(255,228,248,0.5)');
    head.addColorStop(1, 'rgba(255,228,248,0)');
    ctx.fillStyle = head;
    ctx.fillRect(W * 0.93 - 32, 0, 64, H);

    return makeTexture(c);
  }

  /* ---- 生成全部贴图 ---- */
  const planetTexture = createPlanetTexture();
  planetTexture.colorSpace = THREE.SRGBColorSpace;
  planetTexture.wrapS = THREE.RepeatWrapping;
  planetTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  planetTexture.needsUpdate = true;

  const ringTexture = createRingTexture();
  ringTexture.colorSpace = THREE.SRGBColorSpace;
  const dotTexture = createSoftGlowTexture(128, [
    [0.0, 'rgba(255,255,255,1)'],
    [0.14, 'rgba(255,255,255,0.98)'],
    [0.3, 'rgba(255,235,249,0.62)'],
    [0.58, 'rgba(255,214,242,0.16)'],
    [1.0, 'rgba(255,255,255,0)']
  ]);
  const glowTexture = createSoftGlowTexture(128, [
    [0.0, 'rgba(255,255,255,0.95)'],
    [0.25, 'rgba(255,246,252,0.6)'],
    [0.55, 'rgba(255,225,246,0.22)'],
    [1.0, 'rgba(255,220,245,0)']
  ]);
  const haloTexture = createSoftGlowTexture(512, [
    [0.0, 'rgba(255,238,250,0.72)'],
    [0.28, 'rgba(255,214,242,0.42)'],
    [0.55, 'rgba(221,196,255,0.20)'],
    [0.8, 'rgba(255,214,242,0.06)'],
    [1.0, 'rgba(255,255,255,0)']
  ]);
  const crossTexture = createCrossStarTexture();
  const meteorTexture = createMeteorTexture();

  /* ------------------------------------------------------------
     5. 主视觉：星球组、光环、卫星、小行星
     ------------------------------------------------------------ */
  const cosmos = new THREE.Group();
  cosmos.position.set(2.6, 0.5, -2);
  scene.add(cosmos);

  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.x = 1.15; // 星球与环共同倾斜
  cosmos.add(tiltGroup);

  // 星球背后的柔光
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTexture,
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
    toneMapped: false
  }));
  halo.scale.set(7.6, 7.6, 1);
  halo.position.set(0, 0, -0.4);
  halo.renderOrder = -5;
  cosmos.add(halo);

  // 主星球
  const planetMaterial = new THREE.MeshStandardMaterial({
    map: planetTexture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: planetTexture,
    emissiveIntensity: 0.62,
    roughness: 0.5,
    metalness: 0.05
  });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1.35, 64, 64), planetMaterial);
  tiltGroup.add(planet);

  // 土星环
  const ringMaterial = new THREE.MeshBasicMaterial({
    map: ringTexture,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    toneMapped: false
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.85, 2.85, 96), ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  ring.renderOrder = 1;
  tiltGroup.add(ring);

  // 卫星小月亮
  const moonMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff1d2,
    roughness: 0.82,
    metalness: 0.0,
    emissive: 0xffe2b5,
    emissiveIntensity: 0.28
  });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 32), moonMaterial);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffe9c7,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
    toneMapped: false
  }));
  moonGlow.scale.set(1.4, 1.4, 1);
  moonGlow.renderOrder = 2;
  moon.add(moonGlow);
  moon.position.set(3.55, 0, 0);
  tiltGroup.add(moon);

  // 5 颗迷你会发光的小星球
  const miniPalette = [
    { color: 0xffd3e8, glow: 0xffc7e5 },
    { color: 0xe3d1ff, glow: 0xd9c2ff },
    { color: 0xfff0c8, glow: 0xffe8b8 },
    { color: 0xd6c7ff, glow: 0xcdbcff },
    { color: 0xffc9dc, glow: 0xffb9d4 }
  ];
  const miniSpecs = [
    { pos: [-2.9, 1.85, -0.9], r: 0.13, speed: 0.9, phase: 0.4 },
    { pos: [3.35, 1.55, -0.6], r: 0.11, speed: 1.15, phase: 1.8 },
    { pos: [2.85, -1.95, 0.35], r: 0.12, speed: 0.8, phase: 2.9 },
    { pos: [-2.55, -1.6, -0.25], r: 0.1, speed: 1.05, phase: 4.1 },
    { pos: [0.35, 3.15, -0.85], r: 0.09, speed: 1.3, phase: 5.2 }
  ];
  const miniGeometry = new THREE.SphereGeometry(1, 20, 20);
  const miniPlanets = [];

  for (let i = 0; i < miniSpecs.length; i++) {
    const spec = miniSpecs[i];
    const pal = miniPalette[i % miniPalette.length];
    const mesh = new THREE.Mesh(miniGeometry, new THREE.MeshBasicMaterial({
      color: pal.color,
      toneMapped: false
    }));
    mesh.scale.setScalar(spec.r);
    mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture,
      color: pal.glow,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
      toneMapped: false
    }));
    glow.scale.set(7.5, 7.5, 1);
    glow.renderOrder = 2;
    mesh.add(glow);

    cosmos.add(mesh);
    miniPlanets.push({
      mesh: mesh,
      glow: glow,
      base: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
      speed: spec.speed,
      phase: spec.phase
    });
  }

  /* ------------------------------------------------------------
     6. 星尘粒子：1200 个星点 + 10 个十字星光
     ------------------------------------------------------------ */
  const starPalette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xffd6ec),
    new THREE.Color(0xe3ccff),
    new THREE.Color(0xffe8c4),
    new THREE.Color(0xf7c6ff)
  ];

  function createStarLayer(count, size, opacity) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (rng() * 2 - 1) * 11.5;
      positions[i3 + 1] = (rng() * 2 - 1) * 6.8;
      positions[i3 + 2] = -9 + rng() * 7.2;

      const col = starPalette[Math.floor(rng() * starPalette.length)];
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      map: dotTexture,
      size: size,
      sizeAttenuation: true,
      transparent: true,
      opacity: opacity,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      toneMapped: false
    });

    const points = new THREE.Points(geo, mat);
    points.renderOrder = 3;
    return points;
  }

  const starsGroup = new THREE.Group();
  scene.add(starsGroup);
  starsGroup.add(createStarLayer(400, 0.08, 0.95));
  starsGroup.add(createStarLayer(420, 0.125, 0.8));
  starsGroup.add(createStarLayer(380, 0.18, 0.62));

  const sparkleGroup = new THREE.Group();
  scene.add(sparkleGroup);

  const sparkleColors = [0xffffff, 0xffd9ef, 0xe7d4ff, 0xffecc8];
  const sparkles = [];

  for (let i = 0; i < 10; i++) {
    const mat = new THREE.SpriteMaterial({
      map: crossTexture,
      color: sparkleColors[i % sparkleColors.length],
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(
      (rng() * 2 - 1) * 8.2,
      (rng() * 2 - 1) * 4.4,
      -5.5 + rng() * 3.2
    );
    const baseScale = 0.5 + rng() * 0.7;
    sprite.scale.set(baseScale, baseScale, 1);
    sprite.renderOrder = 5;
    sparkleGroup.add(sprite);

    sparkles.push({
      sprite: sprite,
      baseScale: baseScale,
      baseOpacity: 0.48 + rng() * 0.34,
      speed: 0.5 + rng() * 1.1,
      phase: rng() * TAU
    });
  }

  /* ------------------------------------------------------------
     7. 流星（每约 2.5 秒随机一颗，1.2 秒划过并淡出）
     ------------------------------------------------------------ */
  const meteorGeometry = new THREE.PlaneGeometry(1, 1);
  const meteors = [];

  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: meteorTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const mesh = new THREE.Mesh(meteorGeometry, mat);
    mesh.visible = false;
    mesh.renderOrder = 10;
    scene.add(mesh);

    meteors.push({
      mesh: mesh,
      material: mat,
      active: false,
      life: 0,
      duration: 1.2,
      start: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      distance: 11,
      length: 3,
      width: 0.18
    });
  }

  let meteorTimer = 0.7;

  function spawnMeteor() {
    let m = null;
    for (let i = 0; i < meteors.length; i++) {
      if (!meteors[i].active) {
        m = meteors[i];
        break;
      }
    }
    if (!m) return;

    m.active = true;
    m.life = 0;
    m.duration = 1.2;

    const startX = -8.2 + Math.random() * 4.2;
    const startY = 2.2 + Math.random() * 2.4;
    m.start.set(startX, startY, -0.4);

    const angle = -0.52 + (Math.random() - 0.5) * 0.18;
    m.velocity.set(Math.cos(angle), Math.sin(angle), 0);

    m.distance = 10.5 + Math.random() * 3.0;
    m.length = 2.2 + Math.random() * 1.3;
    m.width = 0.12 + Math.random() * 0.08;

    m.mesh.position.copy(m.start);
    m.mesh.rotation.z = angle;
    m.mesh.scale.set(m.length * 0.55, m.width, 1);
    m.mesh.visible = true;
    m.material.opacity = 0;

    const tints = [0xffffff, 0xffe2f4, 0xe8dcff];
    m.material.color.setHex(tints[Math.floor(Math.random() * tints.length)]);
  }

  /* ------------------------------------------------------------
     8. 点击星光（点链接 / 按钮时跳过）
     ------------------------------------------------------------ */
  const clickSparks = [];

  for (let i = 0; i < 6; i++) {
    const mat = new THREE.SpriteMaterial({
      map: crossTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    sprite.renderOrder = 20;
    scene.add(sprite);

    clickSparks.push({
      sprite: sprite,
      material: mat,
      active: false,
      life: 0,
      duration: 0.62,
      baseScale: 1
    });
  }

  function spawnClickSparkle(clientX, clientY) {
    let s = null;
    for (let i = 0; i < clickSparks.length; i++) {
      if (!clickSparks[i].active) {
        s = clickSparks[i];
        break;
      }
    }
    if (!s) return;

    camera.updateMatrixWorld();
    const ndc = new THREE.Vector3(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1,
      0.5
    );
    ndc.unproject(camera);
    const dir = ndc.sub(camera.position).normalize();
    const targetZ = 0.8;
    const dist = (targetZ - camera.position.z) / dir.z;
    const pos = camera.position.clone().addScaledVector(dir, dist);

    const tints = [0xffffff, 0xffd4ee, 0xe2ceff];
    s.active = true;
    s.life = 0;
    s.duration = 0.62;
    s.baseScale = 0.75 + Math.random() * 0.35;
    s.sprite.position.copy(pos);
    s.sprite.visible = true;
    s.material.opacity = 0.95;
    s.material.rotation = Math.random() * TAU;
    s.material.color.setHex(tints[Math.floor(Math.random() * tints.length)]);
    s.sprite.scale.set(s.baseScale, s.baseScale, 1);
  }

  /* ------------------------------------------------------------
     9. 布局：桌面右侧星球 / 紧凑与移动端上方居中
     ------------------------------------------------------------ */
  const pointer = { x: 0, y: 0 };
  const smoothed = { x: 0, y: 0 };
  let baseCamZ = 8;
  let layoutMode = 'desktop';

  function updateLayout() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;

    const mobile = w < 640;
    const compact = mobile || w < 1100 || aspect < 1.15;

    camera.aspect = aspect;

    if (mobile) {
      // 手机端：上方居中，缩小到 0.65 倍
      cosmos.position.set(0, 2.4, -2);
      cosmos.scale.setScalar(0.65);
      camera.fov = 46;
      baseCamZ = 10;
      layoutMode = 'mobile';
    } else if (compact) {
      // 窄屏 / 竖屏平板：上方居中，略微缩小
      cosmos.position.set(0, 2.55, -2);
      cosmos.scale.setScalar(0.76);
      camera.fov = 46;
      baseCamZ = 10;
      layoutMode = 'compact';
    } else {
      // 桌面端：画面右侧
      cosmos.position.set(2.6, 0.5, -2);
      cosmos.scale.setScalar(1);
      camera.fov = 42;
      baseCamZ = 8 + Math.max(0, 1.65 - aspect) * 5;
      layoutMode = 'desktop';
    }

    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    camera.position.set(smoothed.x * 0.38, -smoothed.y * 0.24, baseCamZ);
    camera.lookAt(0, 0, 0);
  }

  /* ------------------------------------------------------------
     10. 交互：视差跟随 + 拖动拨转星球 + 点击星光
     ------------------------------------------------------------ */
  let dragging = false;
  let dragPointerId = null;
  let lastPointerX = 0;
  let dragDistance = 0;
  let dragMomentum = 0; // rad/s

  function updatePointerFromEvent(e) {
    pointer.x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
    pointer.y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
  }

  function isInteractiveTarget(target) {
    return !!(target && typeof target.closest === 'function' && target.closest('a, button'));
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && !dragging) return;
    updatePointerFromEvent(e);

    if (dragging && e.pointerId === dragPointerId) {
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      dragDistance += Math.abs(dx);
      planet.rotation.y += dx * 0.012;
      dragMomentum = Math.max(-6, Math.min(6, dragMomentum + dx * 0.11));
    }
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isInteractiveTarget(e.target)) return;
    if (dragging) return;

    dragging = true;
    dragPointerId = e.pointerId;
    lastPointerX = e.clientX;
    dragDistance = 0;
    updatePointerFromEvent(e);
  }, { passive: true });

  function endDrag(e) {
    if (e && e.pointerId !== undefined && e.pointerId !== dragPointerId) return;
    dragging = false;
    dragPointerId = null;
  }

  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });
  window.addEventListener('blur', () => {
    dragging = false;
    dragPointerId = null;
  });

  window.addEventListener('click', (e) => {
    if (isInteractiveTarget(e.target)) return;
    if (dragDistance > 6) return;
    spawnClickSparkle(e.clientX, e.clientY);
  });

  window.addEventListener('resize', updateLayout);

  /* ------------------------------------------------------------
     11. 动画循环
     ------------------------------------------------------------ */
  let elapsed = 0;
  let lastTime = performance.now();

  function update(dt) {
    elapsed += dt;

    // 鼠标平滑跟随（最多 ±0.25 弧度）
    const follow = 1 - Math.exp(-dt * 4.2);
    smoothed.x += (pointer.x - smoothed.x) * follow;
    smoothed.y += (pointer.y - smoothed.y) * follow;

    cosmos.rotation.y = smoothed.x * 0.25;
    cosmos.rotation.x = smoothed.y * 0.25;

    // 镜头视差
    const camFactor = layoutMode === 'mobile' ? 0.55 : 1;
    camera.position.set(
      smoothed.x * 0.38 * camFactor,
      -smoothed.y * 0.24 * camFactor,
      baseCamZ
    );
    camera.lookAt(0, 0, 0);

    // 星球缓慢自转 + 拖动惯性
    planet.rotation.y += (0.095 + dragMomentum) * dt;
    dragMomentum *= Math.exp(-3.4 * dt);
    if (Math.abs(dragMomentum) < 0.001) dragMomentum = 0;

    // 卫星椭圆公转（位于环外侧）
    const ma = elapsed * 0.46 + 0.8;
    moon.position.set(
      Math.cos(ma) * 3.55,
      Math.sin(ma * 2.0) * 0.16,
      Math.sin(ma) * 3.28
    );
    moon.rotation.y += dt * 0.35;

    // 星球背后柔光呼吸
    const breathe = 1 + Math.sin(elapsed * 0.6) * 0.025;
    halo.scale.set(7.6 * breathe, 7.6 * breathe, 1);

    // 迷你小星球漂浮
    for (let i = 0; i < miniPlanets.length; i++) {
      const mp = miniPlanets[i];
      const bob = Math.sin(elapsed * mp.speed + mp.phase) * 0.11;
      mp.mesh.position.set(mp.base.x, mp.base.y + bob, mp.base.z);
      mp.mesh.rotation.y += dt * 0.4;
      mp.glow.material.opacity = 0.62 + 0.18 * Math.sin(elapsed * mp.speed * 1.7 + mp.phase);
    }

    // 星尘缓慢旋转漂浮
    starsGroup.rotation.z += dt * 0.006;
    starsGroup.rotation.y = Math.sin(elapsed * 0.055) * 0.07;
    starsGroup.position.y = Math.sin(elapsed * 0.13) * 0.08;

    // 十字星光闪烁
    for (let i = 0; i < sparkles.length; i++) {
      const sp = sparkles[i];
      const tw = 0.5 + 0.5 * Math.sin(elapsed * sp.speed + sp.phase);
      sp.sprite.material.opacity = sp.baseOpacity * (0.38 + 0.62 * tw);
      const sc = sp.baseScale * (0.86 + 0.2 * tw);
      sp.sprite.scale.set(sc, sc, 1);
      sp.sprite.material.rotation = sp.phase * 0.3 + Math.sin(elapsed * 0.25 + sp.phase) * 0.22;
    }

    // 流星生成与更新
    meteorTimer -= dt;
    if (meteorTimer <= 0) {
      spawnMeteor();
      meteorTimer = 2.15 + Math.random() * 0.7;
    }

    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i];
      if (!m.active) continue;

      m.life += dt;
      const t = m.life / m.duration;
      if (t >= 1) {
        m.active = false;
        m.mesh.visible = false;
        m.material.opacity = 0;
        continue;
      }

      m.mesh.position.copy(m.start).addScaledVector(m.velocity, m.distance * t);

      const fadeIn = Math.min(1, t / 0.15);
      const fadeOut = t > 0.6 ? Math.pow(Math.max(0, 1 - (t - 0.6) / 0.4), 1.5) : 1;
      m.material.opacity = 0.95 * fadeIn * fadeOut;

      const grow = 0.55 + 0.45 * Math.min(1, t / 0.2);
      m.mesh.scale.set(m.length * grow, m.width, 1);
    }

    // 点击星光扩散淡出
    for (let i = 0; i < clickSparks.length; i++) {
      const s = clickSparks[i];
      if (!s.active) continue;

      s.life += dt;
      const t = s.life / s.duration;
      if (t >= 1) {
        s.active = false;
        s.sprite.visible = false;
        s.material.opacity = 0;
        continue;
      }

      const easeOut = 1 - Math.pow(1 - t, 3);
      const sc = s.baseScale * (0.45 + 1.35 * easeOut);
      s.sprite.scale.set(sc, sc, 1);
      s.material.opacity = 0.9 * Math.pow(1 - t, 1.5);
      s.material.rotation += dt * 1.2;
    }
  }

  function animate(now) {
    requestAnimationFrame(animate);

    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;

    if (document.hidden) return;

    update(dt);
    renderer.render(scene, camera);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      lastTime = performance.now();
    }
  });

  // 初始化
  updateLayout();
  update(0);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
})();
