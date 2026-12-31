/* FlowField — dual-mood luminous silk ribbon background engine (Three.js r160). */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : null;
  if (!root) {
    return;
  }

  var VERTEX_SHADER = `
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseVel;
uniform float uSeed;
uniform float uLayer;

varying float vElev;
varying vec2 vUv;

void main() {
  vUv = uv;

  float t = uTime;
  float x = position.x;
  float y = position.y;

  float waveA = sin(x * 0.22 + t * 0.39 + uSeed * 6.2831) * 0.88;
  float waveB = cos(y * 0.41 - t * 0.30 + x * 0.10 + uSeed * 3.7) * 0.76;
  float waveC = sin(x * 0.45 + y * 0.34 + t * 0.54 + uLayer * 1.31) * 0.68;
  float waveD = cos(x * 0.11 - y * 0.63 + t * 0.23 + uSeed * 1.9) * 0.62;
  float wave = waveA + waveB + waveC + waveD;

  vec2 mouseDelta = uv - uMouse;
  float mouseDist = length(mouseDelta);
  float push = exp(-mouseDist * mouseDist * 7.0) * (0.9 + uMouseVel * 3.0);

  vec3 p = position;
  p.z += wave + push;
  p.x += mouseDelta.x * push * 0.35;
  p.y += mouseDelta.y * push * 0.45;

  vElev = wave + push;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

  var FRAGMENT_SHADER = `
uniform float uTime;
uniform float uDark;
uniform float uPresence;

varying float vElev;
varying vec2 vUv;

void main() {
  float edge = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.8, 1.0, vUv.y)) * smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));

  float flow = vUv.x * 3.0 + vElev * 0.4 + uTime * 0.15;
  float pearl = pow(clamp(vElev * 0.5 + 0.5, 0.0, 1.0), 3.0);

  vec3 peach = vec3(1.0, 0.50, 0.42);
  vec3 apricot = vec3(1.0, 0.72, 0.42);
  vec3 cream = vec3(1.0, 0.94, 0.87);
  vec3 sakura = vec3(1.0, 0.66, 0.78);

  float lightMixA = 0.5 + 0.5 * sin(flow);
  float lightMixB = 0.5 + 0.5 * sin(flow * 0.83 + 2.1);
  float lightMixC = 0.5 + 0.5 * cos(flow * 1.13 + 0.4);
  vec3 lightCol = mix(peach, apricot, lightMixA);
  lightCol = mix(lightCol, sakura, lightMixB * 0.52);
  lightCol = mix(lightCol, cream, lightMixC * 0.22);
  lightCol = mix(lightCol, cream, pearl * 0.68);

  vec3 ice = vec3(0.35, 0.68, 1.0);
  vec3 moon = vec3(0.42, 0.92, 0.86);
  vec3 deep = vec3(0.18, 0.34, 0.78);
  vec3 mist = vec3(0.62, 0.48, 0.95);

  float darkMixA = 0.5 + 0.5 * sin(flow * 0.91 + 1.4);
  float darkMixB = 0.5 + 0.5 * cos(flow * 1.07 + 0.2);
  float darkMixC = 0.5 + 0.5 * sin(flow * 0.71 + 4.2);
  vec3 darkCol = mix(deep, ice, smoothstep(0.0, 1.0, darkMixA));
  darkCol = mix(darkCol, moon, smoothstep(0.25, 0.95, darkMixB) * 0.62);
  darkCol = mix(darkCol, mist, smoothstep(0.55, 1.0, darkMixC) * 0.34);
  vec3 darkPearl = mix(ice, vec3(0.86, 0.96, 1.0), 0.7);
  darkCol = mix(darkCol, darkPearl, pearl * 0.62);
  darkCol += darkPearl * pearl * 0.10;

  float lightAlpha = 0.58 + uPresence * 0.20;
  float darkAlpha = 0.70 + uPresence * 0.20;
  vec3 col = mix(lightCol, darkCol, uDark);
  float alpha = mix(lightAlpha, darkAlpha, uDark) * edge * (0.25 + 0.75 * uPresence);

  if (alpha < 0.002) {
    discard;
  }

  gl_FragColor = vec4(col, alpha);
}
`;

  function createSafeAPI() {
    var noop = function () {};
    return {
      setMode: noop,
      setPresence: noop,
      burstAt: noop,
      setPaused: noop,
      snapshot: function () { return null; }
    };
  }

  function clamp01(value) {
    if (value < 0.0) {
      return 0.0;
    }
    if (value > 1.0) {
      return 1.0;
    }
    return value;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function createRadialTexture(THREE, doc, size, stops) {
    var canvas = doc.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }
    var half = size * 0.5;
    var gradient = ctx.createRadialGradient(half, half, 0.0, half, half, half);
    for (var i = 0; i < stops.length; i++) {
      gradient.addColorStop(stops[i][0], stops[i][1]);
    }
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    var texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    if (THREE.SRGBColorSpace !== undefined) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }
    texture.needsUpdate = true;
    return texture;
  }

  function mount() {
    var THREE = root.THREE;
    if (!THREE) {
      return null;
    }
    var doc = root.document;
    if (!doc) {
      return null;
    }

    var canvas = doc.getElementById('flow-canvas');
    if (!canvas) {
      canvas = doc.createElement('canvas');
      canvas.id = 'flow-canvas';
      (doc.body || doc.documentElement).appendChild(canvas);
    }

    var style = canvas.style;
    style.position = 'absolute';
    style.inset = '0';
    style.top = '0';
    style.left = '0';
    style.right = '0';
    style.bottom = '0';
    style.width = '100%';
    style.height = '100%';
    style.pointerEvents = 'none';
    style.zIndex = '0';
    style.display = 'block';

    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true
    });
    if (!renderer || !renderer.getContext()) {
      return null;
    }
    renderer.setClearColor(0x000000, 0);

    var width = Math.max(1, canvas.clientWidth || root.innerWidth || 1);
    var height = Math.max(1, canvas.clientHeight || root.innerHeight || 1);
    var pixelRatio = Math.min(root.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 14);

    var targetDark = 0.0;
    var darkSmooth = 0.0;
    var targetPresence = 1.0;
    var presenceSmooth = 1.0;
    var paused = true;
    var running = false;
    var lastDrawAt = 0;
    var elapsed = 0.0;
    var lastFrame = 0.0;

    var mouseTarget = new THREE.Vector2(0.5, 0.5);
    var mouseSmooth = new THREE.Vector2(0.5, 0.5);
    var mouseVelTarget = 0.0;
    var mouseVel = 0.0;
    var lastPointerU = null;
    var lastPointerV = 0.0;
    var lastPointerTime = 0.0;

    var shared = {
      uTime: { value: 0.0 },
      uDark: { value: 0.0 },
      uPresence: { value: 1.0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseVel: { value: 0.0 }
    };

    // Large flowing silk sheets, layered from far to near.
    var ribbonGroup = new THREE.Group();
    scene.add(ribbonGroup);

    var ribbonGeometry = new THREE.PlaneGeometry(36, 17, 96, 48);
    var ribbonLayers = [
      { z: -13.0, x: 0.55, y: -0.35, rz: 0.085, seed: 4.17 },
      { z: -11.3, x: -0.75, y: 0.65, rz: -0.072, seed: 3.08 },
      { z: -9.6, x: 0.65, y: -0.85, rz: 0.042, seed: 2.31 },
      { z: -7.8, x: -0.45, y: 0.72, rz: -0.096, seed: 1.26 },
      { z: -6.0, x: 0.22, y: -0.18, rz: 0.058, seed: 0.53 }
    ];

    for (var ri = 0; ri < ribbonLayers.length; ri++) {
      var layer = ribbonLayers[ri];
      var ribbonMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uTime: shared.uTime,
          uDark: shared.uDark,
          uPresence: shared.uPresence,
          uMouse: shared.uMouse,
          uMouseVel: shared.uMouseVel,
          uSeed: { value: layer.seed },
          uLayer: { value: ri }
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending
      });

      var ribbonMesh = new THREE.Mesh(ribbonGeometry, ribbonMaterial);
      ribbonMesh.position.set(layer.x, layer.y, layer.z);
      ribbonMesh.rotation.x = -0.72;
      ribbonMesh.rotation.z = layer.rz;
      ribbonMesh.renderOrder = ri;
      ribbonMesh.frustumCulled = false;
      ribbonGroup.add(ribbonMesh);
    }

    // Soft radial dot sprite for floating dust.
    var dustTexture = createRadialTexture(THREE, doc, 64, [
      [0.0, 'rgba(255,255,255,1)'],
      [0.2, 'rgba(255,255,255,0.95)'],
      [0.48, 'rgba(255,255,255,0.35)'],
      [1.0, 'rgba(255,255,255,0)']
    ]);

    var DUST_COUNT = 700;
    var dustPositions = new Float32Array(DUST_COUNT * 3);
    var dustBaseX = new Float32Array(DUST_COUNT);
    var dustBaseY = new Float32Array(DUST_COUNT);
    var dustBaseZ = new Float32Array(DUST_COUNT);
    var dustSpeeds = new Float32Array(DUST_COUNT);
    var dustPhases = new Float32Array(DUST_COUNT);
    var dustSways = new Float32Array(DUST_COUNT);

    for (var di = 0; di < DUST_COUNT; di++) {
      var bx = rand(-18.0, 18.0);
      var by = rand(-10.0, 10.0);
      var bz = rand(-8.0, 2.0);
      var d3 = di * 3;
      dustBaseX[di] = bx;
      dustBaseY[di] = by;
      dustBaseZ[di] = bz;
      dustSpeeds[di] = rand(0.12, 0.48);
      dustPhases[di] = rand(0.0, Math.PI * 2.0);
      dustSways[di] = rand(0.12, 0.55);
      dustPositions[d3] = bx;
      dustPositions[d3 + 1] = by;
      dustPositions[d3 + 2] = bz;
    }

    var dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

    var dustMaterial = new THREE.PointsMaterial({
      color: 0xffb199,
      size: 0.10,
      map: dustTexture || null,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      opacity: 0.55,
      sizeAttenuation: true,
      blending: THREE.NormalBlending
    });

    var dustPoints = new THREE.Points(dustGeometry, dustMaterial);
    dustPoints.frustumCulled = false;
    dustPoints.renderOrder = 10;
    scene.add(dustPoints);

    var dustLightColor = new THREE.Color(0xffb199);
    var dustDarkColor = new THREE.Color(0xcfeaff);

    // Soft glow sprite for click bursts.
    var burstTexture = createRadialTexture(THREE, doc, 64, [
      [0.0, 'rgba(255,255,255,1)'],
      [0.16, 'rgba(255,255,255,0.92)'],
      [0.42, 'rgba(255,255,255,0.34)'],
      [0.75, 'rgba(255,255,255,0.07)'],
      [1.0, 'rgba(255,255,255,0)']
    ]);

    var BURST_COUNT = 50;
    var BURST_LIFE = 1.1;
    var bursts = [];

    function burstAt(x, y) {
      var px = Number(x);
      var py = Number(y);
      if (!isFinite(px) || !isFinite(py)) {
        return;
      }

      var iw = root.innerWidth || width || 1;
      var ih = root.innerHeight || height || 1;
      var wx = ((px / iw) * 2.0 - 1.0) * 10.0;
      var wy = -((py / ih) * 2.0 - 1.0) * 6.0;

      var positions = new Float32Array(BURST_COUNT * 3);
      var velocities = new Float32Array(BURST_COUNT * 3);

      for (var i = 0; i < BURST_COUNT; i++) {
        var i3 = i * 3;
        var angle = Math.random() * Math.PI * 2.0;
        var speed = rand(0.9, 3.9);
        positions[i3] = rand(-0.06, 0.06);
        positions[i3 + 1] = rand(-0.06, 0.06);
        positions[i3 + 2] = rand(-0.08, 0.08);
        velocities[i3] = Math.cos(angle) * speed;
        velocities[i3 + 1] = Math.sin(angle) * speed * 0.85 + rand(0.9, 1.9);
        velocities[i3 + 2] = rand(-0.9, 1.1);
      }

      var geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      var material = new THREE.PointsMaterial({
        color: targetDark >= 0.5 ? 0x9cd8ff : 0xffa07a,
        size: 0.19,
        map: burstTexture || null,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        opacity: 1.0,
        sizeAttenuation: true,
        blending: THREE.NormalBlending
      });

      var points = new THREE.Points(geometry, material);
      points.position.set(wx, wy, 2.0);
      points.frustumCulled = false;
      points.renderOrder = 20;
      scene.add(points);

      bursts.push({
        points: points,
        velocities: velocities,
        age: 0.0
      });
    }

    function updateBursts(dt) {
      for (var bi = bursts.length - 1; bi >= 0; bi--) {
        var burst = bursts[bi];
        burst.age += dt;

        var progress = burst.age / BURST_LIFE;
        if (progress < 0.0) {
          progress = 0.0;
        }
        if (progress > 1.0) {
          progress = 1.0;
        }

        var attr = burst.points.geometry.attributes.position;
        var positions = attr.array;
        var velocities = burst.velocities;
        var drag = Math.exp(-1.7 * dt);

        for (var i = 0; i < BURST_COUNT; i++) {
          var i3 = i * 3;
          velocities[i3] *= drag;
          velocities[i3 + 1] = velocities[i3 + 1] * drag - 3.6 * dt;
          velocities[i3 + 2] *= drag;
          positions[i3] += velocities[i3] * dt;
          positions[i3 + 1] += velocities[i3 + 1] * dt;
          positions[i3 + 2] += velocities[i3 + 2] * dt;
        }
        attr.needsUpdate = true;
        burst.points.material.opacity = Math.max(0.0, 1.0 - progress);

        if (burst.age >= BURST_LIFE) {
          scene.remove(burst.points);
          burst.points.geometry.dispose();
          burst.points.material.dispose();
          bursts.splice(bi, 1);
        }
      }
    }

    function updateDust(time) {
      var attr = dustGeometry.attributes.position;
      var positions = attr.array;
      for (var i = 0; i < DUST_COUNT; i++) {
        var i3 = i * 3;
        var phase = dustPhases[i];
        var y = dustBaseY[i] + time * dustSpeeds[i];
        y = ((y + 10.0) % 20.0 + 20.0) % 20.0 - 10.0;
        positions[i3] = dustBaseX[i] + Math.sin(time * 0.32 + phase) * dustSways[i];
        positions[i3 + 1] = y;
        positions[i3 + 2] = dustBaseZ[i] + Math.cos(time * 0.21 + phase) * 0.25;
      }
      attr.needsUpdate = true;
    }

    function onPointerMove(event) {
      var iw = root.innerWidth || width || 1;
      var ih = root.innerHeight || height || 1;
      var u = clamp01(event.clientX / iw);
      var v = clamp01(1.0 - event.clientY / ih);
      var now = (root.performance && root.performance.now) ? root.performance.now() : Date.now();

      if (lastPointerU !== null) {
        var dtp = (now - lastPointerTime) / 1000.0;
        if (dtp < 0.004) {
          dtp = 0.004;
        }
        var du = u - lastPointerU;
        var dv = v - lastPointerV;
        var speed = Math.sqrt(du * du + dv * dv) / dtp;
        if (speed > 1.0) {
          speed = 1.0;
        }
        mouseVelTarget = mouseVelTarget * 0.5 + speed * 0.5;
        if (mouseVelTarget > 1.0) {
          mouseVelTarget = 1.0;
        }
      }

      lastPointerU = u;
      lastPointerV = v;
      lastPointerTime = now;
      mouseTarget.set(u, v);
    }

    function resizeIfNeeded() {
      var cw = Math.max(1, canvas.clientWidth || root.innerWidth || 1);
      var ch = Math.max(1, canvas.clientHeight || root.innerHeight || 1);
      var dpr = Math.min(root.devicePixelRatio || 1, 1.25);
      if (cw !== width || ch !== height || dpr !== pixelRatio) {
        width = cw;
        height = ch;
        pixelRatio = dpr;
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    }

    function update(dt) {
      elapsed += dt;

      var kDark = 1.0 - Math.exp(-3.0 * dt);
      darkSmooth += (targetDark - darkSmooth) * kDark;
      if (Math.abs(targetDark - darkSmooth) < 0.0005) {
        darkSmooth = targetDark;
      }

      var kPresence = 1.0 - Math.exp(-4.2 * dt);
      presenceSmooth += (targetPresence - presenceSmooth) * kPresence;
      if (Math.abs(targetPresence - presenceSmooth) < 0.0005) {
        presenceSmooth = targetPresence;
      }

      var kMouse = 1.0 - Math.exp(-6.0 * dt);
      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * kMouse;
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * kMouse;

      mouseVelTarget *= Math.exp(-4.5 * dt);
      var kVel = 1.0 - Math.exp(-11.0 * dt);
      mouseVel += (mouseVelTarget - mouseVel) * kVel;
      if (mouseVel < 0.0001) {
        mouseVel = 0.0;
      }

      shared.uTime.value = elapsed;
      shared.uDark.value = darkSmooth;
      shared.uPresence.value = presenceSmooth;
      shared.uMouse.value.copy(mouseSmooth);
      shared.uMouseVel.value = mouseVel;

      var px = mouseSmooth.x - 0.5;
      var py = mouseSmooth.y - 0.5;
      var targetRotY = px * 0.10;
      var targetRotZ = px * 0.02 + py * 0.08;
      var kRot = 1.0 - Math.exp(-3.2 * dt);
      ribbonGroup.rotation.y += (targetRotY - ribbonGroup.rotation.y) * kRot;
      ribbonGroup.rotation.z += (targetRotZ - ribbonGroup.rotation.z) * kRot;

      updateDust(elapsed);
      dustMaterial.color.copy(dustLightColor).lerp(dustDarkColor, darkSmooth);
      dustMaterial.opacity = (0.55 + 0.35 * darkSmooth) * (0.62 + 0.38 * presenceSmooth);

      updateBursts(dt);
    }

    function frame(now) {
      if (paused) {
        running = false;
        lastFrame = 0;
        return;
      }
      running = true;
      root.requestAnimationFrame(frame);
      if (doc.hidden) {
        lastFrame = now;
        return;
      }
      if (lastDrawAt && now - lastDrawAt < 30) {
        return;
      }
      lastDrawAt = now;

      var dt = 1.0 / 60.0;
      if (lastFrame > 0.0) {
        dt = (now - lastFrame) / 1000.0;
        if (dt < 0.0) {
          dt = 0.0;
        }
        if (dt > 0.05) {
          dt = 0.05;
        }
      }
      lastFrame = now;

      update(dt);
      renderer.render(scene, camera);
    }

    function setDarkTarget(mode) {
      if (mode === 'dark') {
        targetDark = 1.0;
        return true;
      }
      if (mode === 'light') {
        targetDark = 0.0;
        return true;
      }
      return false;
    }

    function renderSyncFrame() {
      // Snap the colour interpolation to the target and draw one frame immediately, so a paused
      // FlowField (Friends/About views keep it paused) reflects the current theme colour instead
      // of holding its last rendered frame forever.
      darkSmooth = targetDark;
      resizeIfNeeded();
      update(0);
      renderer.render(scene, camera);
    }

    var api = {
      setMode: function (mode) {
        if (!setDarkTarget(mode)) {
          return;
        }
        if (paused) {
          renderSyncFrame();
        }
      },
      syncMode: function (mode) {
        if (mode === 'dark' || mode === 'light') {
          setDarkTarget(mode);
        }
        renderSyncFrame();
      },
      setPresence: function (p) {
        var value = Number(p);
        if (!isFinite(value)) {
          return;
        }
        targetPresence = clamp01(value);
      },
      burstAt: burstAt,
      setPaused: function (p) {
        paused = !!p;
        if (!paused && !running) {
          running = true;
          lastFrame = 0;
          lastDrawAt = 0;
          root.requestAnimationFrame(frame);
        }
      },
      snapshot: function () {
        renderer.render(scene, camera);
        return canvas.toDataURL('image/png');
      }
    };

    api.setMode('light');
    api.setPresence(1.0);
    resizeIfNeeded();
    root.addEventListener('resize', resizeIfNeeded, { passive: true });
    root.addEventListener('pointermove', onPointerMove, { passive: true });
    // Loop starts only when setPaused(false) is called by app router

    return api;
  }

  root.FlowField = createSafeAPI();

  var mounted = null;
  try {
    mounted = mount();
  } catch (err) {
    mounted = null;
  }

  if (mounted) {
    root.FlowField = mounted;
  }
})();
