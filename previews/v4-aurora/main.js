(function () {
  'use strict';

  /* =========================================================
     1. Email copy — kept independent from WebGL so it always works
     ========================================================= */
  var EMAIL_ADDRESS = 'w2638301509@gmail.com';
  var copyBtn = document.querySelector('.copy-btn');
  var copyStatus = document.getElementById('copy-status');
  var copyResetTimer = 0;

  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '12pt';
    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    try {
      textarea.setSelectionRange(0, text.length);
    } catch (error) {
      /* setSelectionRange is not supported everywhere; select() is enough */
    }

    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(textarea);
    return copied;
  }

  function restoreCopyButtonFocus() {
    if (!copyBtn || document.activeElement === copyBtn) {
      return;
    }
    try {
      copyBtn.focus({ preventScroll: true });
    } catch (error) {
      copyBtn.focus();
    }
  }

  function showCopiedState() {
    if (copyBtn) {
      copyBtn.textContent = '已复制 ✓';
      copyBtn.classList.add('is-copied');
    }
    if (copyStatus) {
      copyStatus.textContent = '邮箱地址已复制到剪贴板';
    }

    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(function () {
      if (copyBtn) {
        copyBtn.textContent = '复制';
        copyBtn.classList.remove('is-copied');
      }
      if (copyStatus) {
        copyStatus.textContent = '';
      }
    }, 1800);
  }

  function handleCopyClick() {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      var request;
      try {
        request = navigator.clipboard.writeText(EMAIL_ADDRESS);
      } catch (error) {
        request = null;
      }

      if (request && typeof request.then === 'function') {
        request.then(
          function () {
            showCopiedState();
          },
          function () {
            fallbackCopy(EMAIL_ADDRESS);
            showCopiedState();
            restoreCopyButtonFocus();
          }
        );
      } else {
        fallbackCopy(EMAIL_ADDRESS);
        showCopiedState();
        restoreCopyButtonFocus();
      }
    } else {
      fallbackCopy(EMAIL_ADDRESS);
      showCopiedState();
      restoreCopyButtonFocus();
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', handleCopyClick);
  }

  /* =========================================================
     2. Three.js — iridescent silk waves
     ========================================================= */
  var canvas = document.getElementById('aurora-canvas');
  if (!canvas) {
    return;
  }

  if (typeof THREE === 'undefined' || !THREE.WebGLRenderer) {
    canvas.style.display = 'none';
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (error) {
    canvas.style.display = 'none';
    return;
  }

  if (!renderer || !renderer.getContext()) {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(
    40,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    120
  );
  camera.position.set(0, 0.72, 10.5);
  camera.lookAt(0, 0.72, -2);

  /* Shared uniforms: the pointer gently bends every silk layer at once */
  var mouseUniform = { value: new THREE.Vector2(0, 0.12) };
  var mouseUvUniform = { value: new THREE.Vector2(0.5, 0.56) };
  var pulseUniform = { value: 0 };

  var VERTEX_SHADER = [
    'uniform float uTime;',
    'uniform vec2 uMouse;',
    'uniform vec2 uMouseUv;',
    'uniform float uLayer;',
    'uniform float uPulse;',
    '',
    'varying vec2 vUv;',
    'varying float vElev;',
    '',
    'void main() {',
    '  vUv = uv;',
    '',
    '  vec3 pos = position;',
    '  float t = uTime;',
    '',
    '  float waveA = sin(pos.x * 0.55 + t * 0.7 + uLayer * 1.7) * 0.75;',
    '  float waveB = cos(pos.y * 0.6 - t * 0.55 + pos.x * 0.2 + uLayer * 0.9) * 0.55;',
    '  float waveC = sin(pos.x * 0.26 + pos.y * 0.34 - t * 0.42 + uLayer * 1.3) * 0.42;',
    '  float waveD = cos(pos.x * 1.05 - pos.y * 0.82 + t * 0.9 + uLayer * 2.1) * 0.16;',
    '',
    '  float elev = waveA + waveB + waveC + waveD;',
    '  elev += uMouse.x * 0.2 * sin(uv.x * 3.14159265 + t * 0.3 + uLayer);',
    '  elev += uMouse.y * 0.12 * cos(uv.y * 3.14159265 - t * 0.25 + uLayer);',
    '',
    '  float dist = distance(uv, uMouseUv);',
    '  elev += exp(-dist * dist * 8.0) * 0.85 * sin(t * 2.2 - dist * 14.0);',
    '  elev += exp(-dist * dist * 5.0) * 0.7 * sin(t * 4.2 - dist * 17.0) * uPulse;',
    '',
    '  pos.z += elev;',
    '  vElev = elev;',
    '',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);',
    '}'
  ].join('\n');

  var FRAGMENT_SHADER = [
    'uniform float uTime;',
    'uniform vec2 uMouse;',
    'uniform vec2 uMouseUv;',
    'uniform float uLayer;',
    'uniform float uPulse;',
    '',
    'varying vec2 vUv;',
    'varying float vElev;',
    '',
    'void main() {',
    '  float t = uTime;',
    '',
    '  vec3 pink = vec3(1.0, 0.62, 0.80);',
    '  vec3 lavender = vec3(0.78, 0.64, 1.0);',
    '  vec3 mint = vec3(0.62, 0.90, 0.87);',
    '  vec3 cream = vec3(1.0, 0.95, 0.88);',
    '',
    '  float flowA = 0.5 + 0.5 * sin(vUv.x * 6.0 + vUv.y * 2.3 + vElev * 1.7 + t * 0.36 + uLayer * 1.5);',
    '  float flowB = 0.5 + 0.5 * cos(vUv.x * 3.2 - vUv.y * 3.1 - vElev * 1.25 + t * 0.27 + uLayer * 0.9 + uMouse.x * 0.6);',
    '  float flowC = 0.5 + 0.5 * sin(vUv.x * 10.0 - vUv.y * 4.2 + vElev * 0.8 + t * 0.5 + uLayer * 2.0 - uMouse.x * 0.8);',
    '',
    '  vec3 col = mix(pink, lavender, smoothstep(0.08, 0.92, flowA));',
    '  col = mix(col, mint, smoothstep(0.35, 0.92, flowB) * 0.85);',
    '  col = mix(col, cream, smoothstep(0.58, 0.98, flowC) * 0.62);',
    '  col = mix(col, pink, smoothstep(0.62, 1.0, 1.0 - flowA) * 0.22);',
    '',
    '  float sheenA = smoothstep(0.72, 1.0, 0.5 + 0.5 * sin(vUv.x * 9.0 + vUv.y * 5.0 + vElev * 2.8 + t * 0.58 + uLayer * 1.2));',
    '  float sheenB = smoothstep(0.82, 1.0, 0.5 + 0.5 * cos(vUv.x * 15.0 - vUv.y * 2.5 - vElev * 3.2 - t * 0.44 + uMouse.x * 0.7));',
    '  float crest = smoothstep(0.35, 1.45, abs(vElev));',
    '',
    '  col += vec3(1.0, 0.96, 1.0) * sheenA * 0.28;',
    '  col += vec3(1.0, 0.98, 0.93) * sheenB * 0.14;',
    '  col = mix(col, cream, crest * 0.24);',
    '',
    '  float pointerDist = distance(vUv, uMouseUv);',
    '  float pointerGlow = exp(-pointerDist * pointerDist * 10.0) * (0.10 + uPulse * 0.30);',
    '  col += vec3(1.0, 0.90, 0.97) * pointerGlow;',
    '  col = clamp(col, 0.0, 1.0);',
    '',
    '  float edge = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y) * smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);',
    '  float alpha = 0.72 * edge * (0.55 + 0.45 * abs(vElev));',
    '  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));',
    '}'
  ].join('\n');

  /* Three overlapping silk curtains: z = -3 / -5 / -7 */
  var LAYER_CONFIGS = [
    { z: -3, y: -2.9, layer: -1.0, speed: 0.86, offset: 0.0 },
    { z: -5, y: -3.14, layer: 0.0, speed: 1.0, offset: 2.3 },
    { z: -7, y: -3.38, layer: 1.0, speed: 1.14, offset: 4.6 }
  ];

  var planeGeometry = new THREE.PlaneGeometry(26, 14, 160, 80);
  var layers = [];

  for (var i = 0; i < LAYER_CONFIGS.length; i++) {
    var cfg = LAYER_CONFIGS[i];
    var material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: cfg.offset },
        uMouse: mouseUniform,
        uMouseUv: mouseUvUniform,
        uLayer: { value: cfg.layer },
        uPulse: pulseUniform
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    var mesh = new THREE.Mesh(planeGeometry, material);
    mesh.position.set(0, cfg.y, cfg.z);
    mesh.rotation.x = -0.85;
    mesh.renderOrder = 2 - i; /* far layer first, near layer last */
    scene.add(mesh);

    layers.push({
      mesh: mesh,
      material: material,
      cfg: cfg
    });
  }

  /* ---------------------------------------------------------
     Floating light particles (300 Points, canvas glow sprite)
     --------------------------------------------------------- */
  function createGlowTexture() {
    var size = 64;
    var spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = size;
    spriteCanvas.height = size;

    var ctx = spriteCanvas.getContext('2d');
    if (ctx) {
      var gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.22, 'rgba(255, 244, 252, 0.9)');
      gradient.addColorStop(0.5, 'rgba(255, 220, 244, 0.38)');
      gradient.addColorStop(1.0, 'rgba(255, 220, 244, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }

    var texture = new THREE.CanvasTexture(spriteCanvas);
    if (THREE.SRGBColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }
    texture.needsUpdate = true;
    return texture;
  }

  var PARTICLE_COUNT = 300;
  var PARTICLE_TOP = 7.0;
  var PARTICLE_BOTTOM = -2.2;
  var particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  var particleColors = new Float32Array(PARTICLE_COUNT * 3);
  var particleBaseX = new Float32Array(PARTICLE_COUNT);
  var particleSpeeds = new Float32Array(PARTICLE_COUNT);
  var particlePhases = new Float32Array(PARTICLE_COUNT);
  var particleSway = new Float32Array(PARTICLE_COUNT);

  var particlePalette = [
    new THREE.Color(0xffd1e8),
    new THREE.Color(0xd8c7ff),
    new THREE.Color(0xb9f0e7),
    new THREE.Color(0xfff0d4)
  ];

  for (var p = 0; p < PARTICLE_COUNT; p++) {
    var px = (Math.random() * 2 - 1) * 12.5;
    var py = PARTICLE_BOTTOM + Math.random() * (PARTICLE_TOP - PARTICLE_BOTTOM);
    var pz = -6.0 + Math.random() * 8.5;
    var pi = p * 3;

    particlePositions[pi] = px;
    particlePositions[pi + 1] = py;
    particlePositions[pi + 2] = pz;

    particleBaseX[p] = px;
    particleSpeeds[p] = 0.05 + Math.random() * 0.11;
    particlePhases[p] = Math.random() * Math.PI * 2;
    particleSway[p] = 0.08 + Math.random() * 0.32;

    var particleColor = particlePalette[p % particlePalette.length];
    particleColors[pi] = particleColor.r;
    particleColors[pi + 1] = particleColor.g;
    particleColors[pi + 2] = particleColor.b;
  }

  var particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  var particleMaterial = new THREE.PointsMaterial({
    size: 0.15,
    map: createGlowTexture(),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    sizeAttenuation: true
  });

  var particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.frustumCulled = false;
  particles.renderOrder = 10;
  scene.add(particles);

  /* ---------------------------------------------------------
     Responsive scene placement
     --------------------------------------------------------- */
  function resizeScene() {
    var width = Math.max(window.innerWidth, 1);
    var height = Math.max(window.innerHeight, 1);
    var narrow = width < 640;

    camera.aspect = width / height;
    camera.position.set(0, narrow ? 0.86 : 0.72, narrow ? 11.4 : 10.5);
    camera.lookAt(0, camera.position.y, -2);
    camera.updateProjectionMatrix();

    /* On small screens, lower the silk a little and pull the camera back */
    var baseY = narrow ? -3.55 : -2.9;
    for (var layerIndex = 0; layerIndex < layers.length; layerIndex++) {
      layers[layerIndex].mesh.position.y = baseY - layerIndex * 0.24;
    }
    particles.position.y = narrow ? -0.25 : 0.0;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  }

  resizeScene();
  window.addEventListener('resize', resizeScene, { passive: true });

  /* ---------------------------------------------------------
     Pointer interaction
     --------------------------------------------------------- */
  var targetMouse = { x: 0, y: 0.12 };
  var targetUv = { x: 0.5, y: 0.56 };
  var pulse = 0;

  function isInteractiveTarget(target) {
    if (!target || typeof target.closest !== 'function') {
      return false;
    }
    return !!target.closest('a, button');
  }

  function updatePointer(clientX, clientY) {
    var width = Math.max(window.innerWidth, 1);
    var height = Math.max(window.innerHeight, 1);
    var u = clientX / width;
    var v = 1 - clientY / height;

    targetUv.x = u;
    targetUv.y = v;
    targetMouse.x = u * 2 - 1;
    targetMouse.y = v * 2 - 1;
  }

  window.addEventListener('pointermove', function (event) {
    updatePointer(event.clientX, event.clientY);
  }, { passive: true });

  window.addEventListener('pointerdown', function (event) {
    updatePointer(event.clientX, event.clientY);
    if (isInteractiveTarget(event.target)) {
      return;
    }
    pulse = Math.max(pulse, 0.45);
  }, { passive: true });

  window.addEventListener('click', function (event) {
    updatePointer(event.clientX, event.clientY);
    if (isInteractiveTarget(event.target)) {
      return;
    }
    pulse = 1.0;
  }, { passive: true });

  window.addEventListener('touchmove', function (event) {
    if (event.touches && event.touches.length > 0) {
      updatePointer(event.touches[0].clientX, event.touches[0].clientY);
    }
  }, { passive: true });

  /* ---------------------------------------------------------
     Render loop
     --------------------------------------------------------- */
  var elapsed = 0;
  var lastTime = performance.now();
  var firstFrame = true;

  function animate(now) {
    window.requestAnimationFrame(animate);

    if (document.hidden) {
      lastTime = now;
      return;
    }

    var dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!isFinite(dt) || dt <= 0) {
      dt = 0.016;
    }
    dt = Math.min(dt, 0.05);
    elapsed += dt;

    /* Smoothly ease the pointer uniforms toward their targets */
    var ease = 1 - Math.exp(-dt * 4.8);
    mouseUniform.value.x += (targetMouse.x - mouseUniform.value.x) * ease;
    mouseUniform.value.y += (targetMouse.y - mouseUniform.value.y) * ease;
    mouseUvUniform.value.x += (targetUv.x - mouseUvUniform.value.x) * ease;
    mouseUvUniform.value.y += (targetUv.y - mouseUvUniform.value.y) * ease;

    /* Click / tap ripple impulse decays softly */
    pulse *= Math.exp(-dt * 2.4);
    if (pulse < 0.001) {
      pulse = 0;
    }
    pulseUniform.value = pulse;

    for (var layerIndex = 0; layerIndex < layers.length; layerIndex++) {
      var layer = layers[layerIndex];
      layer.material.uniforms.uTime.value = elapsed * layer.cfg.speed + layer.cfg.offset;
    }

    /* Slowly rising, looping light motes */
    for (var particleIndex = 0; particleIndex < PARTICLE_COUNT; particleIndex++) {
      var index = particleIndex * 3;
      var nextY = particlePositions[index + 1] + particleSpeeds[particleIndex] * dt;

      if (nextY > PARTICLE_TOP) {
        nextY = PARTICLE_BOTTOM - Math.random() * 0.5;
      }

      particlePositions[index + 1] = nextY;
      particlePositions[index] = particleBaseX[particleIndex] +
        Math.sin(elapsed * 0.32 + particlePhases[particleIndex]) * particleSway[particleIndex];
    }
    particleGeometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);

    if (firstFrame) {
      firstFrame = false;
      canvas.classList.add('is-ready');
    }
  }

  window.requestAnimationFrame(animate);
})();
