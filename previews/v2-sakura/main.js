(function () {
  'use strict';

  var EMAIL = 'w2638301509@gmail.com';

  /* ------------------------------------------------------------------ */
  /* Email copy button (works with or without WebGL)                     */
  /* ------------------------------------------------------------------ */
  function initCopyButton() {
    var button = document.querySelector('.copy-btn');
    if (!button) return;

    var resetTimer = null;

    function fallbackCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '-9999px';
      area.style.opacity = '0';
      area.style.fontSize = '12pt';
      document.body.appendChild(area);
      area.focus();
      area.select();
      area.setSelectionRange(0, area.value.length);

      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }

      document.body.removeChild(area);
      return ok;
    }

    function copyText(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          return navigator.clipboard.writeText(text).then(
            function () { return true; },
            function () { return fallbackCopy(text); }
          );
        }
      } catch (error) {
        /* fall through to the legacy path */
      }
      return Promise.resolve(fallbackCopy(text));
    }

    function showCopied() {
      button.textContent = '已复制 ✓';
      button.classList.add('is-copied');
      if (resetTimer) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        button.textContent = '复制';
        button.classList.remove('is-copied');
        resetTimer = null;
      }, 1800);
    }

    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      copyText(EMAIL).then(
        function () { showCopied(); },
        function () { showCopied(); }
      );
    });
  }

  /* ------------------------------------------------------------------ */
  /* Three.js scene: 3D sakura drift                                     */
  /* ------------------------------------------------------------------ */
  function initScene() {
    if (typeof THREE === 'undefined') return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (error) {
      var staleCanvas = document.querySelector('.webgl-canvas');
      if (staleCanvas) staleCanvas.style.display = 'none';
      return;
    }

    if (!renderer || !renderer.domElement) return;

    var canvas = renderer.domElement;
    canvas.className = 'webgl-canvas';
    canvas.setAttribute('aria-hidden', 'true');

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.max(window.innerWidth, 1), Math.max(window.innerHeight, 1), false);
    renderer.setClearColor(0x000000, 0);
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(canvas);

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xffe9f3, 0.045);

    var camera = new THREE.PerspectiveCamera(
      50,
      Math.max(window.innerWidth, 1) / Math.max(window.innerHeight, 1),
      0.1,
      80
    );

    function frameCamera() {
      var w = Math.max(window.innerWidth, 1);
      var h = Math.max(window.innerHeight, 1);
      var aspect = w / h;
      camera.aspect = aspect;
      camera.position.set(0, 0, aspect < 0.78 ? 11.6 : 9.6);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    }
    frameCamera();

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    /* -------------------------- Petal textures -------------------------- */
    var PETAL_PALETTES = [
      {
        edge: '#fff7fb',
        mid: '#ffe0ee',
        upper: '#ffc1db',
        tip: '#ffaacb',
        base: '#ff7eb2',
        vein: 'rgba(255, 255, 255, 0.6)',
        outline: 'rgba(255, 255, 255, 0.7)'
      },
      {
        edge: '#fff0f8',
        mid: '#ffd3e6',
        upper: '#ffb2d2',
        tip: '#ff8fbe',
        base: '#f96ba4',
        vein: 'rgba(255, 255, 255, 0.5)',
        outline: 'rgba(255, 255, 255, 0.6)'
      },
      {
        edge: '#ffe8f4',
        mid: '#ffc2dd',
        upper: '#ff9ec7',
        tip: '#fb7eb2',
        base: '#e95a96',
        vein: 'rgba(255, 244, 250, 0.44)',
        outline: 'rgba(255, 255, 255, 0.5)'
      }
    ];

    function createPetalTexture(palette) {
      var size = 256;
      var texCanvas = document.createElement('canvas');
      texCanvas.width = size;
      texCanvas.height = size;
      var ctx = texCanvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);

      /* Classic sakura petal: tapered base, two rounded lobes, V notch on top. */
      var path = new Path2D();
      path.moveTo(128, 240);
      path.bezierCurveTo(108, 228, 68, 202, 48, 158);
      path.bezierCurveTo(28, 112, 46, 58, 84, 38);
      path.quadraticCurveTo(102, 27, 113, 38);
      path.lineTo(128, 78);
      path.lineTo(143, 38);
      path.quadraticCurveTo(154, 27, 172, 38);
      path.bezierCurveTo(210, 58, 228, 112, 208, 158);
      path.bezierCurveTo(188, 202, 148, 228, 128, 240);
      path.closePath();

      var radial = ctx.createRadialGradient(128, 118, 6, 128, 132, 128);
      radial.addColorStop(0, palette.edge);
      radial.addColorStop(0.32, palette.mid);
      radial.addColorStop(0.7, palette.upper);
      radial.addColorStop(1, palette.tip);
      ctx.fillStyle = radial;
      ctx.fill(path);

      ctx.save();
      ctx.clip(path);

      /* Deeper pink gathering at the narrow stem end. */
      var baseGrad = ctx.createLinearGradient(0, 124, 0, 244);
      baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      baseGrad.addColorStop(0.58, 'rgba(255, 150, 194, 0.12)');
      baseGrad.addColorStop(1, palette.base);
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, size, size);

      /* Soft upper-left sheen. */
      var highlight = ctx.createRadialGradient(100, 88, 2, 100, 88, 92);
      highlight.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
      highlight.addColorStop(0.42, 'rgba(255, 255, 255, 0.18)');
      highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = highlight;
      ctx.fillRect(0, 0, size, size);

      /* Stem-end glow. */
      var baseGlow = ctx.createRadialGradient(128, 242, 0, 128, 242, 48);
      baseGlow.addColorStop(0, palette.base);
      baseGlow.addColorStop(0.5, 'rgba(255, 128, 176, 0.35)');
      baseGlow.addColorStop(1, 'rgba(255, 128, 176, 0)');
      ctx.fillStyle = baseGlow;
      ctx.fillRect(0, 160, size, 96);

      /* Delicate veins fanning out from the base. */
      var veins = [
        [128, 232, 120, 190, 104, 150, 90, 112],
        [128, 232, 126, 182, 122, 130, 118, 70],
        [128, 232, 136, 190, 152, 150, 166, 112],
        [128, 232, 116, 204, 92, 176, 74, 154],
        [128, 232, 140, 204, 164, 176, 182, 154]
      ];
      ctx.lineCap = 'round';
      ctx.strokeStyle = palette.vein;
      ctx.lineWidth = 1.5;
      for (var v = 0; v < veins.length; v++) {
        var vn = veins[v];
        ctx.beginPath();
        ctx.moveTo(vn[0], vn[1]);
        ctx.bezierCurveTo(vn[2], vn[3], vn[4], vn[5], vn[6], vn[7]);
        ctx.stroke();
      }

      /* Central crease. */
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(128, 230);
      ctx.quadraticCurveTo(127, 150, 128, 86);
      ctx.stroke();

      ctx.restore();

      ctx.strokeStyle = palette.outline;
      ctx.lineWidth = 2;
      ctx.stroke(path);

      var texture = new THREE.CanvasTexture(texCanvas);
      if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
      return texture;
    }

    var petalTextures = [
      createPetalTexture(PETAL_PALETTES[0]),
      createPetalTexture(PETAL_PALETTES[1]),
      createPetalTexture(PETAL_PALETTES[2])
    ];

    /* ---------------------- Bokeh light textures ----------------------- */
    function createBokehTexture(rgb) {
      var c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      var x = c.getContext('2d');

      var glow = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      glow.addColorStop(0, 'rgba(' + rgb + ', 0.95)');
      glow.addColorStop(0.22, 'rgba(' + rgb + ', 0.62)');
      glow.addColorStop(0.5, 'rgba(' + rgb + ', 0.28)');
      glow.addColorStop(0.78, 'rgba(' + rgb + ', 0.08)');
      glow.addColorStop(1, 'rgba(' + rgb + ', 0)');
      x.fillStyle = glow;
      x.fillRect(0, 0, 128, 128);

      /* Faint lens-like ring. */
      var ring = x.createRadialGradient(64, 64, 38, 64, 64, 62);
      ring.addColorStop(0, 'rgba(' + rgb + ', 0)');
      ring.addColorStop(0.55, 'rgba(255, 255, 255, 0.16)');
      ring.addColorStop(0.72, 'rgba(255, 255, 255, 0.05)');
      ring.addColorStop(1, 'rgba(255, 255, 255, 0)');
      x.fillStyle = ring;
      x.fillRect(0, 0, 128, 128);

      var t = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    }

    var bokehTextures = [
      createBokehTexture('255, 255, 255'),
      createBokehTexture('255, 205, 228'),
      createBokehTexture('225, 200, 255'),
      createBokehTexture('255, 225, 238')
    ];

    /* ----------------------- Soft bokeh sprites ------------------------ */
    var bokehSprites = [];

    for (var b = 0; b < 18; b++) {
      var bokehTexture = bokehTextures[b % bokehTextures.length];
      var bokehMaterial = new THREE.SpriteMaterial({
        map: bokehTexture,
        transparent: true,
        opacity: rand(0.18, 0.35),
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      var bokehSprite = new THREE.Sprite(bokehMaterial);
      var baseX = rand(-12, 12);
      var baseY = rand(-6.5, 6.5);
      var baseZ = rand(-10, -5.5);
      var baseScale = rand(2.0, 5.2);

      bokehSprite.position.set(baseX, baseY, baseZ);
      bokehSprite.scale.set(baseScale, baseScale, 1);
      bokehSprite.renderOrder = 0;
      scene.add(bokehSprite);

      bokehSprites.push({
        sprite: bokehSprite,
        baseX: baseX,
        baseY: baseY,
        baseScale: baseScale,
        baseOpacity: bokehMaterial.opacity,
        amp: rand(0.35, 0.95),
        speed: rand(0.16, 0.48),
        phase: rand(0, Math.PI * 2),
        sway: rand(0.15, 0.45)
      });
    }

    function updateBokeh(time) {
      for (var i = 0; i < bokehSprites.length; i++) {
        var item = bokehSprites[i];
        item.sprite.position.y = item.baseY + Math.sin(time * item.speed + item.phase) * item.amp;
        item.sprite.position.x = item.baseX + Math.sin(time * item.speed * 0.63 + item.phase * 1.7) * item.sway;

        var pulse = 1 + 0.05 * Math.sin(time * item.speed * 1.4 + item.phase);
        var s = item.baseScale * pulse;
        item.sprite.scale.set(s, s, 1);
        item.sprite.material.opacity = item.baseOpacity * (0.9 + 0.1 * Math.sin(time * item.speed * 1.1 + item.phase));
      }
    }

    /* ------------------------ Instanced petals ------------------------- */
    var GROUP_COUNTS = [534, 533, 533]; /* 1600 petals total */
    var petalGeometry = new THREE.PlaneGeometry(0.24, 0.2);
    var dummy = new THREE.Object3D();
    var groups = [];

    function createPetalState(index) {
      return {
        index: index,
        x: rand(-11, 11),
        y: rand(-7, 8),
        z: rand(-9, 3),
        fall: rand(0.5, 1.3),
        swayPhase: rand(0, Math.PI * 2),
        swayFreq: rand(0.45, 1.2),
        swayAmp: rand(0.18, 0.52),
        drift: rand(-0.16, 0.26),
        depthDrift: rand(-0.07, 0.07),
        rx: rand(-Math.PI, Math.PI),
        ry: rand(-Math.PI, Math.PI),
        rz: rand(-Math.PI, Math.PI),
        vrx: rand(-1.05, 1.05),
        vry: rand(-1.3, 1.3),
        vrz: rand(-0.85, 0.85),
        scale: rand(0.72, 1.34),
        pushX: 0,
        pushY: 0,
        pushZ: 0
      };
    }

    function writePetalMatrix(mesh, index, p) {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }

    for (var g = 0; g < 3; g++) {
      var petalMaterial = new THREE.MeshBasicMaterial({
        map: petalTextures[g],
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        opacity: 0.92
      });
      var petalMesh = new THREE.InstancedMesh(petalGeometry, petalMaterial, GROUP_COUNTS[g]);
      petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      petalMesh.frustumCulled = false;
      petalMesh.renderOrder = 3 - g; /* deepest palette first, lightest on top */
      scene.add(petalMesh);

      var list = [];
      for (var pIndex = 0; pIndex < GROUP_COUNTS[g]; pIndex++) {
        var petal = createPetalState(pIndex);
        list.push(petal);
        writePetalMatrix(petalMesh, pIndex, petal);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      groups.push({
        mesh: petalMesh,
        list: list,
        material: petalMaterial
      });
    }

    /* ---------------------- Click burst petals ------------------------- */
    var BURST_COUNT = 48;
    var burstMaterial = new THREE.MeshBasicMaterial({
      map: petalTextures[0],
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
      opacity: 0.95
    });
    var burstMesh = new THREE.InstancedMesh(petalGeometry, burstMaterial, BURST_COUNT);
    burstMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    burstMesh.frustumCulled = false;
    burstMesh.renderOrder = 5;
    scene.add(burstMesh);

    var zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    var bursts = [];
    for (var bi = 0; bi < BURST_COUNT; bi++) {
      bursts.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0,
        life: 0,
        maxLife: 1,
        scale: 1
      });
      burstMesh.setMatrixAt(bi, zeroMatrix);
    }
    burstMesh.instanceMatrix.needsUpdate = true;
    var burstCursor = 0;

    /* ------------------------ Mouse wind state ------------------------- */
    var mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      vx: 0,
      vy: 0,
      strength: 0,
      active: false
    };

    var pointerWorld = new THREE.Vector3();
    var lastPointerTime = 0;

    function screenToWorld(clientX, clientY, out) {
      var w = Math.max(window.innerWidth, 1);
      var h = Math.max(window.innerHeight, 1);
      var nx = (clientX / w) * 2 - 1;
      var ny = -(clientY / h) * 2 + 1;
      out.set(nx, ny, 0.5).unproject(camera);
      out.sub(camera.position).normalize();
      var distance = -camera.position.z / out.z;
      out.multiplyScalar(distance).add(camera.position);
      return out;
    }

    function spawnBurst(x, y, amount) {
      for (var i = 0; i < amount; i++) {
        var item = bursts[burstCursor];
        burstCursor = (burstCursor + 1) % BURST_COUNT;

        var angle = rand(0, Math.PI * 2);
        var speed = rand(1.2, 4.4);

        item.active = true;
        item.x = x + rand(-0.18, 0.18);
        item.y = y + rand(-0.18, 0.18);
        item.z = rand(-0.2, 1.4);
        item.vx = Math.cos(angle) * speed + mouse.vx * 0.12;
        item.vy = Math.sin(angle) * speed * 0.85 + rand(0.4, 1.7);
        item.vz = rand(-1.2, 1.8);
        item.rx = rand(-Math.PI, Math.PI);
        item.ry = rand(-Math.PI, Math.PI);
        item.rz = rand(-Math.PI, Math.PI);
        item.vrx = rand(-5.5, 5.5);
        item.vry = rand(-6.5, 6.5);
        item.vrz = rand(-4.5, 4.5);
        item.life = 0;
        item.maxLife = rand(0.95, 1.8);
        item.scale = rand(0.62, 1.05);
      }
    }

    function updateBursts(dt) {
      var changed = false;

      for (var i = 0; i < BURST_COUNT; i++) {
        var item = bursts[i];
        if (!item.active) continue;

        changed = true;
        item.life += dt;

        if (item.life >= item.maxLife) {
          item.active = false;
          burstMesh.setMatrixAt(i, zeroMatrix);
          continue;
        }

        var drag = Math.exp(-dt * 1.35);
        item.vx *= drag;
        item.vy *= drag;
        item.vz *= drag;
        item.vy -= 1.6 * dt;

        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.z += item.vz * dt;

        item.rx += item.vrx * dt;
        item.ry += item.vry * dt;
        item.rz += item.vrz * dt;

        var t = item.life / item.maxLife;
        var pop = Math.min(1, t / 0.1);
        var remain = 1 - Math.pow(t, 2.6);
        var sc = item.scale * (0.45 + 0.55 * pop) * remain;

        dummy.position.set(item.x, item.y, item.z);
        dummy.rotation.set(item.rx, item.ry, item.rz);
        dummy.scale.setScalar(Math.max(sc, 0.0001));
        dummy.updateMatrix();
        burstMesh.setMatrixAt(i, dummy.matrix);
      }

      if (changed) burstMesh.instanceMatrix.needsUpdate = true;
    }

    /* -------------------------- Petal motion --------------------------- */
    function updatePetals(dt, time) {
      var breeze = 0.12 + 0.13 * Math.sin(time * 0.21) + 0.06 * Math.sin(time * 0.57 + 1.3);
      var mouseSpeed = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy);
      var windStrength = Math.min(1, mouse.strength * 0.65 + mouseSpeed / 18);
      var windActive = mouse.active;
      var pushDamp = Math.exp(-dt * 1.55);
      var radiusSq = 9.0; /* 3.0 unit wind radius */
      var maxPush = 9.5;

      for (var gi = 0; gi < groups.length; gi++) {
        var group = groups[gi];
        var list = group.list;
        var mesh = group.mesh;

        for (var i = 0; i < list.length; i++) {
          var p = list[i];

          p.pushX *= pushDamp;
          p.pushY *= pushDamp;
          p.pushZ *= pushDamp;

          var spinFactor = 1;

          if (windActive) {
            var dx = p.x - mouse.x;
            var dy = p.y - mouse.y;
            var distSq = dx * dx + dy * dy;

            if (distSq < radiusSq) {
              var dist = Math.sqrt(distSq) + 0.0001;
              var nx = dx / dist;
              var ny = dy / dist;
              var falloff = 1 - dist / 3;
              var soft = falloff * falloff * (3 - 2 * falloff);
              var repulse = (1.5 + 8.2 * windStrength) * soft;
              var windPush = 0.16 + 0.74 * windStrength;

              p.pushX += (nx * repulse + mouse.vx * windPush * soft) * dt;
              p.pushY += (ny * repulse + mouse.vy * windPush * soft) * dt;

              var pushMag = Math.sqrt(p.pushX * p.pushX + p.pushY * p.pushY);
              if (pushMag > maxPush) {
                var scaleDown = maxPush / pushMag;
                p.pushX *= scaleDown;
                p.pushY *= scaleDown;
              }

              spinFactor = 1 + soft * (1.8 + 8.5 * windStrength);
            }
          }

          p.swayPhase += dt * p.swayFreq;

          p.x += (p.drift + breeze + Math.sin(p.swayPhase) * p.swayAmp + p.pushX) * dt;
          p.y += (-p.fall + Math.cos(p.swayPhase * 0.7) * 0.05 + p.pushY) * dt;
          p.z += (p.depthDrift + Math.sin(p.swayPhase * 0.5) * 0.025 + p.pushZ) * dt;

          p.rx += p.vrx * spinFactor * dt;
          p.ry += p.vry * spinFactor * dt;
          p.rz += p.vrz * spinFactor * dt;

          /* Wrap around the volume; leaving the bottom respawns at the top. */
          if (p.y < -7.25) {
            p.y = 8 + Math.random() * 0.25;
            p.x = rand(-11, 11);
            p.z = rand(-9, 3);
            p.pushX = 0;
            p.pushY = 0;
            p.pushZ = 0;
          } else if (p.y > 9.6) {
            p.y = -7 + Math.random() * 0.3;
            p.x = rand(-11, 11);
            p.z = rand(-9, 3);
            p.pushX = 0;
            p.pushY = 0;
            p.pushZ = 0;
          }

          if (p.x > 11.6) {
            p.x = -11.4 + Math.random() * 0.4;
            p.pushX = 0;
          } else if (p.x < -11.6) {
            p.x = 11.4 - Math.random() * 0.4;
            p.pushX = 0;
          }

          if (p.z > 3.25) {
            p.z = -8.8 + Math.random() * 0.4;
            p.pushZ = 0;
          } else if (p.z < -9.25) {
            p.z = 2.8 - Math.random() * 0.4;
            p.pushZ = 0;
          }

          dummy.position.set(p.x, p.y, p.z);
          dummy.rotation.set(p.rx, p.ry, p.rz);
          dummy.scale.setScalar(p.scale);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }

        mesh.instanceMatrix.needsUpdate = true;
      }
    }

    /* --------------------------- Pointer events ------------------------ */
    function onPointerMove(event) {
      var now = performance.now();
      screenToWorld(event.clientX, event.clientY, pointerWorld);

      if (!mouse.active) {
        mouse.active = true;
        mouse.x = pointerWorld.x;
        mouse.y = pointerWorld.y;
        mouse.targetX = pointerWorld.x;
        mouse.targetY = pointerWorld.y;
        mouse.vx = 0;
        mouse.vy = 0;
        mouse.strength = 0.45;
        lastPointerTime = now;
        return;
      }

      var dt = Math.max((now - lastPointerTime) / 1000, 0.008);
      var rawVX = (pointerWorld.x - mouse.targetX) / dt;
      var rawVY = (pointerWorld.y - mouse.targetY) / dt;

      mouse.targetX = pointerWorld.x;
      mouse.targetY = pointerWorld.y;
      mouse.vx = mouse.vx * 0.55 + THREE.MathUtils.clamp(rawVX, -24, 24) * 0.45;
      mouse.vy = mouse.vy * 0.55 + THREE.MathUtils.clamp(rawVY, -24, 24) * 0.45;
      mouse.strength = Math.min(1, mouse.strength + 0.35);
      lastPointerTime = now;
    }

    function onPointerDown(event) {
      if (typeof event.button === 'number' && event.button !== 0) return;

      var target = event.target;
      if (target && typeof target.closest === 'function' && target.closest('a, button')) {
        return;
      }

      screenToWorld(event.clientX, event.clientY, pointerWorld);

      if (!mouse.active) {
        mouse.active = true;
        mouse.x = pointerWorld.x;
        mouse.y = pointerWorld.y;
      }

      mouse.targetX = pointerWorld.x;
      mouse.targetY = pointerWorld.y;
      mouse.strength = Math.min(1, mouse.strength + 0.4);
      lastPointerTime = performance.now();

      spawnBurst(pointerWorld.x, pointerWorld.y, 26);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', function (event) {
      if (event.pointerType === 'touch') mouse.active = false;
    }, { passive: true });
    window.addEventListener('pointercancel', function () {
      mouse.active = false;
    }, { passive: true });
    window.addEventListener('blur', function () {
      mouse.active = false;
    });
    document.documentElement.addEventListener('mouseleave', function () {
      mouse.active = false;
    });

    /* --------------------------- Resize / loop ------------------------- */
    function onResize() {
      var w = Math.max(window.innerWidth, 1);
      var h = Math.max(window.innerHeight, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      frameCamera();
    }
    window.addEventListener('resize', onResize, { passive: true });

    var clock = new THREE.Clock();
    var elapsed = 0;
    var rafId = 0;

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;

      var dt = clock.getDelta();
      if (dt > 0.05) dt = 0.05;
      if (dt <= 0) dt = 0.0001;
      elapsed += dt;

      /* Wind energy and mouse velocity fade smoothly once movement stops. */
      mouse.strength *= Math.exp(-dt * 2.1);
      mouse.vx *= Math.exp(-dt * 2.9);
      mouse.vy *= Math.exp(-dt * 2.9);

      var follow = 1 - Math.exp(-dt * 11);
      mouse.x += (mouse.targetX - mouse.x) * follow;
      mouse.y += (mouse.targetY - mouse.y) * follow;

      updateBokeh(elapsed);
      updatePetals(dt, elapsed);
      updateBursts(dt);

      renderer.render(scene, camera);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) clock.getDelta();
    });

    canvas.addEventListener('webglcontextlost', function (event) {
      event.preventDefault();
      window.cancelAnimationFrame(rafId);
      canvas.style.display = 'none';
    }, false);

    rafId = window.requestAnimationFrame(animate);
  }

  initCopyButton();

  try {
    initScene();
  } catch (error) {
    var fallbackCanvas = document.querySelector('.webgl-canvas');
    if (fallbackCanvas) fallbackCanvas.style.display = 'none';
  }
})();
