(function () {
  'use strict';

  var EMAIL_ADDRESS = 'w2638301509@gmail.com';
  var PALETTE = ['#ff8fb8', '#ffb3cc', '#c5a6ff', '#a4e4c8', '#ffd479', '#95d8ff', '#f4a8ff'];

  var CAMERA_Z = 10;
  var FOV = 42;
  var TAN_HALF_FOV = Math.tan((FOV * Math.PI) / 360);

  var FIREWORK_COUNT = 80;
  var FIREWORK_LIFE = 1.3;
  var FIREWORK_BASE_SIZE = 0.17;

  var SPRING_K = 3.6;
  var SPRING_DAMPING = 2.1;
  var PUSH_RADIUS = 2.4;
  var PUSH_STRENGTH = 10.5;
  var MAX_OFFSET = 3.2;

  var COMPACT_QUERY = '(max-width: 639.98px)';

  /* 42 个漂浮马卡龙几何体：u / v 为屏幕归一化坐标（-1 ~ 1），z 在 -9 ~ -2 之间 */
  var LAYOUT = [
    /* 右侧主群组 */
    { shape: 'heart', color: '#ff8fb8', z: -3.2, u: 0.15, v: 0.79, s: 0.46 },   /* 01 */
    { shape: 'star', color: '#ffd479', z: -6.5, u: 0.36, v: 0.86, s: 0.74 },    /* 02 */
    { shape: 'torus', color: '#c5a6ff', z: -4.0, u: 0.55, v: 0.77, s: 0.68 },   /* 03 */
    { shape: 'sphere', color: '#95d8ff', z: -7.5, u: 0.77, v: 0.86, s: 0.82 },  /* 04 */
    { shape: 'capsule', color: '#a4e4c8', z: -5.0, u: 0.93, v: 0.69, s: 0.72 }, /* 05 */
    { shape: 'star', color: '#ffb3cc', z: -7.0, u: 0.18, v: 0.57, s: 0.70 },    /* 06 */
    { shape: 'heart', color: '#f4a8ff', z: -2.0, u: 0.41, v: 0.62, s: 0.46 },   /* 07 */
    { shape: 'sphere', color: '#ffd479', z: -9.0, u: 0.63, v: 0.56, s: 0.88 },  /* 08 */
    { shape: 'star', color: '#c5a6ff', z: -3.2, u: 0.83, v: 0.56, s: 0.82 },    /* 09 */
    { shape: 'capsule', color: '#95d8ff', z: -5.5, u: 0.30, v: 0.38, s: 0.70 }, /* 10 */
    { shape: 'heart', color: '#ff8fb8', z: -2.8, u: 0.52, v: 0.37, s: 0.48 },   /* 11 */
    { shape: 'torus', color: '#ffb3cc', z: -6.8, u: 0.74, v: 0.35, s: 0.72 },   /* 12 */
    { shape: 'sphere', color: '#a4e4c8', z: -8.0, u: 0.93, v: 0.38, s: 0.84 },  /* 13 */
    { shape: 'sphere', color: '#c5a6ff', z: -4.6, u: 0.13, v: 0.29, s: 0.72 },  /* 14 */
    { shape: 'star', color: '#ff8fb8', z: -8.2, u: 0.26, v: 0.12, s: 0.68 },    /* 15 */
    { shape: 'torus', color: '#ffd479', z: -4.4, u: 0.46, v: 0.14, s: 0.74 },   /* 16 */
    { shape: 'capsule', color: '#f4a8ff', z: -3.4, u: 0.66, v: 0.12, s: 0.72 }, /* 17 */
    { shape: 'heart', color: '#95d8ff', z: -5.8, u: 0.86, v: 0.16, s: 0.48 },   /* 18 */
    { shape: 'star', color: '#ffd479', z: -3.0, u: 0.95, v: 0.00, s: 0.66 },    /* 19 */
    { shape: 'capsule', color: '#a4e4c8', z: -7.2, u: 0.14, v: -0.07, s: 0.70 },/* 20 */
    { shape: 'heart', color: '#c5a6ff', z: -3.0, u: 0.34, v: -0.12, s: 0.46 },  /* 21 */
    { shape: 'sphere', color: '#ff8fb8', z: -6.2, u: 0.55, v: -0.10, s: 0.86 }, /* 22 */
    { shape: 'torus', color: '#a4e4c8', z: -8.8, u: 0.75, v: -0.10, s: 0.76 },  /* 23 */
    { shape: 'sphere', color: '#ffd479', z: -5.2, u: 0.24, v: -0.32, s: 0.70 }, /* 24 */
    { shape: 'star', color: '#95d8ff', z: -7.4, u: 0.45, v: -0.34, s: 0.78 },   /* 25 */
    { shape: 'heart', color: '#ff8fb8', z: -2.8, u: 0.66, v: -0.34, s: 0.46 },  /* 26 */
    { shape: 'capsule', color: '#c5a6ff', z: -4.8, u: 0.88, v: -0.30, s: 0.70 },/* 27 */
    { shape: 'heart', color: '#ffb3cc', z: -3.4, u: 0.13, v: -0.52, s: 0.44 },  /* 28 */
    { shape: 'torus', color: '#f4a8ff', z: -8.0, u: 0.33, v: -0.56, s: 0.74 },  /* 29 */
    { shape: 'star', color: '#ffd479', z: -4.2, u: 0.56, v: -0.54, s: 0.76 },   /* 30 */
    { shape: 'sphere', color: '#ff8fb8', z: -6.4, u: 0.79, v: -0.55, s: 0.80 }, /* 31 */
    { shape: 'star', color: '#a4e4c8', z: -7.0, u: 0.94, v: -0.50, s: 0.68 },   /* 32 */
    { shape: 'capsule', color: '#95d8ff', z: -6.0, u: 0.18, v: -0.80, s: 0.72 },/* 33 */
    { shape: 'heart', color: '#ffd479', z: -3.2, u: 0.42, v: -0.82, s: 0.46 },  /* 34 */
    { shape: 'torus', color: '#c5a6ff', z: -7.2, u: 0.63, v: -0.78, s: 0.70 },  /* 35 */
    { shape: 'sphere', color: '#f4a8ff', z: -4.4, u: 0.84, v: -0.82, s: 0.76 }, /* 36 */
    /* 顶部、底部与左侧边缘 */
    { shape: 'star', color: '#ff8fb8', z: -5.0, u: -0.40, v: 0.91, s: 0.70 },   /* 37 */
    { shape: 'sphere', color: '#a4e4c8', z: -3.0, u: -0.08, v: 0.88, s: 0.66 }, /* 38 */
    { shape: 'capsule', color: '#c5a6ff', z: -7.0, u: -0.82, v: 0.88, s: 0.70 },/* 39 */
    { shape: 'heart', color: '#95d8ff', z: -6.0, u: -0.25, v: -0.88, s: 0.44 }, /* 40 */
    { shape: 'torus', color: '#ffb3cc', z: -3.8, u: -0.70, v: -0.86, s: 0.66 }, /* 41 */
    { shape: 'sphere', color: '#ffd479', z: -5.0, u: -0.93, v: 0.24, s: 0.62 }  /* 42 */
  ];

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  /* ---------------------------------------------------------
     邮箱复制（不依赖 WebGL，始终可用）
     --------------------------------------------------------- */
  function initCopyButton() {
    var button = document.querySelector('.copy-btn');
    if (!button) return;
    var resetTimer = null;

    function fallbackCopy(text) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '0';
      textarea.style.left = '-9999px';
      textarea.style.width = '1px';
      textarea.style.height = '1px';
      textarea.style.padding = '0';
      textarea.style.border = 'none';
      textarea.style.outline = 'none';
      textarea.style.boxShadow = 'none';
      textarea.style.background = 'transparent';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(textarea);
      return ok;
    }

    function showCopied() {
      button.textContent = '已复制 ✓';
      button.classList.add('is-copied');
      if (resetTimer !== null) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        button.textContent = '复制';
        button.classList.remove('is-copied');
        resetTimer = null;
      }, 1800);
    }

    button.addEventListener('click', function () {
      var text = button.getAttribute('data-email') || EMAIL_ADDRESS;
      var finish = function () {
        showCopied();
      };
      var useFallback = function () {
        fallbackCopy(text);
        finish();
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        var result = null;
        try {
          result = navigator.clipboard.writeText(text);
        } catch (err) {
          result = null;
        }
        if (result && typeof result.then === 'function') {
          result.then(finish, useFallback);
          return;
        }
      }
      useFallback();
    });
  }

  /* ---------------------------------------------------------
     移动端几何体布局：顶部两排 + 两侧探头 + 底部两排
     --------------------------------------------------------- */
  function getMobilePlacement(index) {
    if (index < 6) {
      return {
        u: 0.02 + (index / 5) * 0.88,
        v: 0.875 + (index % 2 === 0 ? 0.015 : -0.02),
        scale: 0.6
      };
    }
    if (index < 14) {
      var j = index - 6;
      return {
        u: -0.86 + (j / 7) * 1.74,
        v: 0.715 + (j % 2 === 0 ? 0 : 0.035),
        scale: 0.6
      };
    }
    if (index < 26) {
      var k = index - 14;
      var side = k % 2 === 0 ? -1 : 1;
      var n = Math.floor(k / 2);
      return {
        u: side * 0.92,
        v: 0.56 - n * 0.25 + (side > 0 ? 0.05 : 0),
        scale: 0.5
      };
    }
    var m = index - 26;
    var row = m % 2;
    var col = Math.floor(m / 2);
    return {
      u: -0.86 + col * (1.72 / 7) + (row ? 0.04 : 0),
      v: row ? -0.925 : -0.82,
      scale: 0.6
    };
  }

  /* ---------------------------------------------------------
     Three.js 软糖几何乐园
     --------------------------------------------------------- */
  function initCandyScene() {
    var canvas = document.getElementById('candy-canvas');
    if (!canvas) return;

    var THREE = window.THREE;
    if (!THREE) {
      canvas.style.display = 'none';
      return;
    }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (error) {
      canvas.style.display = 'none';
      return;
    }

    if (!renderer || typeof renderer.getContext !== 'function' || !renderer.getContext()) {
      canvas.style.display = 'none';
      return;
    }

    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(Math.max(window.innerWidth, 1), Math.max(window.innerHeight, 1), false);
      renderer.setClearColor(0x000000, 0);
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(
        FOV,
        Math.max(window.innerWidth, 1) / Math.max(window.innerHeight, 1),
        0.1,
        60
      );
      camera.position.set(0, 0, CAMERA_Z);
      camera.lookAt(0, 0, 0);

      /* 灯光（按设计参数） */
      scene.add(new THREE.AmbientLight(0xffffff, 1.3));

      var dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
      dirLight.position.set(-5, 8, 6);
      scene.add(dirLight);

      var pointLight = new THREE.PointLight(0xff9ec4, 2, 25);
      pointLight.position.set(5, -3, 4);
      scene.add(pointLight);

      /* 形状库 */
      function createHeartGeometry() {
        var shape = new THREE.Shape();
        shape.moveTo(0, 0.35);
        shape.bezierCurveTo(-0.18, 0.78, -0.62, 0.95, -0.9, 0.62);
        shape.bezierCurveTo(-1.28, 0.2, -1.0, -0.32, 0, -1.02);
        shape.bezierCurveTo(1.0, -0.32, 1.28, 0.2, 0.9, 0.62);
        shape.bezierCurveTo(0.62, 0.95, 0.18, 0.78, 0, 0.35);
        var geometry = new THREE.ExtrudeGeometry(shape, {
          depth: 0.28,
          bevelEnabled: true,
          bevelThickness: 0.07,
          bevelSize: 0.07,
          bevelSegments: 4,
          curveSegments: 32
        });
        geometry.center();
        return geometry;
      }

      function createStarGeometry() {
        var shape = new THREE.Shape();
        var points = 5;
        var outer = 0.5;
        var inner = 0.24;
        for (var i = 0; i < points * 2; i++) {
          var radius = i % 2 === 0 ? outer : inner;
          var angle = Math.PI / 2 + (i * Math.PI) / points;
          var x = Math.cos(angle) * radius;
          var y = Math.sin(angle) * radius;
          if (i === 0) {
            shape.moveTo(x, y);
          } else {
            shape.lineTo(x, y);
          }
        }
        shape.closePath();
        var geometry = new THREE.ExtrudeGeometry(shape, {
          depth: 0.28,
          bevelEnabled: true,
          bevelThickness: 0.07,
          bevelSize: 0.045,
          bevelSegments: 4,
          curveSegments: 32
        });
        geometry.center();
        return geometry;
      }

      var geometries = {
        heart: createHeartGeometry(),
        star: createStarGeometry(),
        torus: new THREE.TorusGeometry(0.38, 0.15, 24, 48),
        sphere: new THREE.SphereGeometry(0.34, 32, 32),
        capsule: new THREE.CapsuleGeometry(0.2, 0.35, 8, 20)
      };

      /* 生成 42 个漂浮物件 */
      var objects = [];
      for (var i = 0; i < LAYOUT.length; i++) {
        var item = LAYOUT[i];
        var material = new THREE.MeshStandardMaterial({
          color: item.color,
          roughness: 0.22,
          metalness: 0.05
        });
        var mesh = new THREE.Mesh(geometries[item.shape], material);
        var depthFactor = (CAMERA_Z - item.z) / CAMERA_Z;

        var r1 = hash(i + 1.3);
        var r2 = hash(i + 17.7);
        var r3 = hash(i + 41.1);
        var r4 = hash(i + 73.9);
        var r5 = hash(i + 109.3);

        var baseRot = { x: 0, y: 0, z: 0 };
        var spin = { x: 0, y: 0, z: 0 };

        if (item.shape === 'heart' || item.shape === 'star') {
          baseRot.x = (r1 - 0.5) * 0.34;
          baseRot.y = (r2 - 0.5) * 0.86;
          baseRot.z = (r3 - 0.5) * 0.76;
          spin.x = (r4 - 0.5) * 0.1;
          spin.y = 0.12 + r5 * 0.2;
          spin.z = (r2 - 0.5) * 0.12;
        } else if (item.shape === 'torus') {
          baseRot.x = 0.92 + (r1 - 0.5) * 0.52;
          baseRot.y = (r2 - 0.5) * 0.9;
          baseRot.z = (r3 - 0.5) * 0.8;
          spin.x = (r4 - 0.5) * 0.22;
          spin.y = 0.2 + r5 * 0.24;
          spin.z = (r2 - 0.5) * 0.2;
        } else if (item.shape === 'capsule') {
          baseRot.x = (r1 - 0.5) * 0.95;
          baseRot.y = (r2 - 0.5) * 0.85;
          baseRot.z = 0.34 + (r3 - 0.5) * 1.15;
          spin.x = (r4 - 0.5) * 0.2;
          spin.y = 0.12 + r5 * 0.16;
          spin.z = (r2 - 0.5) * 0.32;
        } else {
          baseRot.x = r1 * Math.PI * 2;
          baseRot.y = r2 * Math.PI * 2;
          baseRot.z = (r3 - 0.5) * 0.6;
          spin.x = 0.1 + r4 * 0.16;
          spin.y = 0.16 + r5 * 0.2;
          spin.z = (r3 - 0.5) * 0.1;
        }

        mesh.rotation.set(baseRot.x, baseRot.y, baseRot.z);
        mesh.scale.setScalar(item.s * depthFactor);
        mesh.frustumCulled = false;
        scene.add(mesh);

        var mobile = getMobilePlacement(i);
        objects.push({
          mesh: mesh,
          material: material,
          z: item.z,
          depthFactor: depthFactor,
          baseScale: item.s * depthFactor,
          mobileScale: mobile.scale,
          desktopUV: { u: item.u, v: item.v },
          mobileUV: { u: mobile.u, v: mobile.v },
          home: new THREE.Vector3(0, 0, item.z),
          offset: new THREE.Vector3(0, 0, 0),
          velocity: new THREE.Vector3(0, 0, 0),
          baseRot: baseRot,
          spin: spin,
          phase: hash(i + 201.4) * Math.PI * 2,
          bobSpeed: 0.55 + hash(i + 307.9) * 0.65,
          bobAmp: 0.085 + hash(i + 409.2) * 0.085
        });
      }

      var mouse = { x: 0, y: 0, active: false };
      var compactQuery = window.matchMedia(COMPACT_QUERY);
      var isCompact = compactQuery.matches;
      var viewWidth = Math.max(window.innerWidth, 1);
      var viewHeight = Math.max(window.innerHeight, 1);
      var aspect = viewWidth / viewHeight;

      function uvToWorld(u, v, z, aspectValue) {
        var distance = CAMERA_Z - z;
        var halfH = TAN_HALF_FOV * distance;
        var halfW = halfH * aspectValue;
        return { x: u * halfW, y: v * halfH };
      }

      function applyLayout(resetMotion) {
        viewWidth = Math.max(window.innerWidth, 1);
        viewHeight = Math.max(window.innerHeight, 1);
        aspect = viewWidth / viewHeight;

        var nowCompact = compactQuery.matches;
        var modeChanged = nowCompact !== isCompact;
        isCompact = nowCompact;

        camera.aspect = aspect;
        camera.updateProjectionMatrix();

        for (var j = 0; j < objects.length; j++) {
          var o = objects[j];
          var uv = isCompact ? o.mobileUV : o.desktopUV;
          var point = uvToWorld(uv.u, uv.v, o.z, aspect);
          o.home.set(point.x, point.y, o.z);
          var sizeMultiplier = isCompact ? o.mobileScale : 1;
          o.mesh.scale.setScalar(o.baseScale * sizeMultiplier);

          if (resetMotion || modeChanged) {
            o.offset.set(0, 0, 0);
            o.velocity.set(0, 0, 0);
          }
        }

        if (modeChanged) {
          mouse.active = false;
        }
      }

      /* 鼠标 / 触摸位置投射到 z = 0 平面 */
      function setMouseFromClient(clientX, clientY) {
        var w = Math.max(window.innerWidth, 1);
        var h = Math.max(window.innerHeight, 1);
        var ndcX = (clientX / w) * 2 - 1;
        var ndcY = -((clientY / h) * 2 - 1);
        var halfH = TAN_HALF_FOV * CAMERA_Z;
        mouse.x = ndcX * halfH * (w / h);
        mouse.y = ndcY * halfH;
        mouse.active = true;
      }

      window.addEventListener('pointermove', function (event) {
        setMouseFromClient(event.clientX, event.clientY);
      }, { passive: true });

      window.addEventListener('pointerdown', function (event) {
        if (event.pointerType === 'touch' || event.pointerType === 'pen') {
          setMouseFromClient(event.clientX, event.clientY);
        }
      }, { passive: true });

      window.addEventListener('pointerup', function (event) {
        if (event.pointerType === 'touch' || event.pointerType === 'pen') {
          mouse.active = false;
        }
      }, { passive: true });

      window.addEventListener('pointercancel', function () {
        mouse.active = false;
      }, { passive: true });

      document.addEventListener('mouseleave', function () {
        mouse.active = false;
      });

      window.addEventListener('blur', function () {
        mouse.active = false;
      });

      /* ---------------- 点击糖果烟花 ---------------- */

      function createDotTexture() {
        var spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = 64;
        spriteCanvas.height = 64;
        var ctx = spriteCanvas.getContext('2d');
        if (ctx) {
          var gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
          gradient.addColorStop(0, 'rgba(255,255,255,1)');
          gradient.addColorStop(0.5, 'rgba(255,255,255,1)');
          gradient.addColorStop(0.76, 'rgba(255,255,255,0.7)');
          gradient.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(32, 32, 32, 0, Math.PI * 2);
          ctx.fill();
        }
        var texture = new THREE.CanvasTexture(spriteCanvas);
        if ('colorSpace' in texture && THREE.SRGBColorSpace) {
          texture.colorSpace = THREE.SRGBColorSpace;
        }
        texture.needsUpdate = true;
        return texture;
      }

      var dotTexture = createDotTexture();
      var fireworks = [];
      var tmpColor = new THREE.Color();

      function clientToPlane(clientX, clientY, planeZ) {
        var w = Math.max(window.innerWidth, 1);
        var h = Math.max(window.innerHeight, 1);
        var ndcX = (clientX / w) * 2 - 1;
        var ndcY = -((clientY / h) * 2 - 1);
        var halfH = TAN_HALF_FOV * (CAMERA_Z - planeZ);
        return { x: ndcX * halfH * (w / h), y: ndcY * halfH };
      }

      function spawnFirework(clientX, clientY) {
        var origin = clientToPlane(clientX, clientY, 1);
        var positions = new Float32Array(FIREWORK_COUNT * 3);
        var colors = new Float32Array(FIREWORK_COUNT * 3);
        var velocities = new Float32Array(FIREWORK_COUNT * 3);
        var speedScale = isCompact ? 0.8 : 1;

        for (var i = 0; i < FIREWORK_COUNT; i++) {
          var k = i * 3;
          positions[k] = origin.x;
          positions[k + 1] = origin.y;
          positions[k + 2] = 1;

          var theta = Math.random() * Math.PI * 2;
          var zDir = Math.random() * 2 - 1;
          var rXY = Math.sqrt(Math.max(0, 1 - zDir * zDir));
          var speed = (0.75 + Math.random() * 2.15) * speedScale;

          velocities[k] = Math.cos(theta) * rXY * speed;
          velocities[k + 1] = Math.sin(theta) * rXY * speed + 0.12;
          velocities[k + 2] = zDir * speed * 0.32;

          tmpColor.set(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
          colors[k] = tmpColor.r;
          colors[k + 1] = tmpColor.g;
          colors[k + 2] = tmpColor.b;
        }

        var geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        var material = new THREE.PointsMaterial({
          size: FIREWORK_BASE_SIZE,
          map: dotTexture,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          sizeAttenuation: true,
          blending: THREE.NormalBlending
        });
        material.toneMapped = false;

        var points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        scene.add(points);

        fireworks.push({
          points: points,
          geometry: geometry,
          material: material,
          velocities: velocities,
          age: 0,
          life: FIREWORK_LIFE
        });
      }

      window.addEventListener('click', function (event) {
        if (typeof event.button === 'number' && event.button !== 0) return;
        var target = event.target;
        if (target && typeof target.closest === 'function' && target.closest('a, button')) return;
        spawnFirework(event.clientX, event.clientY);
      });

      function updateFireworks(dt) {
        for (var i = fireworks.length - 1; i >= 0; i--) {
          var fw = fireworks[i];
          fw.age += dt;
          var progress = fw.age / fw.life;

          if (progress >= 1) {
            scene.remove(fw.points);
            fw.geometry.dispose();
            fw.material.dispose();
            fireworks.splice(i, 1);
            continue;
          }

          var positions = fw.geometry.attributes.position.array;
          var velocities = fw.velocities;
          var drag = Math.exp(-1.35 * dt);

          for (var j = 0; j < FIREWORK_COUNT; j++) {
            var k = j * 3;
            velocities[k] *= drag;
            velocities[k + 1] = velocities[k + 1] * drag - 1.7 * dt;
            velocities[k + 2] *= drag;
            positions[k] += velocities[k] * dt;
            positions[k + 1] += velocities[k + 1] * dt;
            positions[k + 2] += velocities[k + 2] * dt;
          }

          fw.geometry.attributes.position.needsUpdate = true;
          var fade = 1 - progress;
          fw.material.opacity = Math.pow(fade, 1.35);
          fw.material.size = FIREWORK_BASE_SIZE * (0.4 + 0.6 * fade);
        }
      }

      /* ---------------- 漂浮、弹簧与鼠标排斥 ---------------- */

      function updateObjects(dt, time) {
        var compactBob = isCompact ? 0.8 : 1;

        for (var i = 0; i < objects.length; i++) {
          var o = objects[i];

          /* 弹簧回复力：force = -k * offset - damping * velocity */
          var ax = -SPRING_K * o.offset.x - SPRING_DAMPING * o.velocity.x;
          var ay = -SPRING_K * o.offset.y - SPRING_DAMPING * o.velocity.y;

          /* 鼠标柔和排斥推力 */
          if (mouse.active) {
            var px = o.home.x + o.offset.x;
            var py = o.home.y + o.offset.y;
            var dx = px - mouse.x;
            var dy = py - mouse.y;
            var distSq = dx * dx + dy * dy;

            if (distSq < PUSH_RADIUS * PUSH_RADIUS) {
              var dist = Math.sqrt(distSq);
              if (dist < 0.0001) {
                var angle = i * 2.39996323;
                dx = Math.cos(angle);
                dy = Math.sin(angle);
                dist = 1;
              } else {
                dx /= dist;
                dy /= dist;
              }
              var overlap = 1 - dist / PUSH_RADIUS;
              var push = PUSH_STRENGTH * overlap * overlap;
              ax += dx * push;
              ay += dy * push;
            }
          }

          var accel = Math.sqrt(ax * ax + ay * ay);
          if (accel > 40) {
            ax = (ax / accel) * 40;
            ay = (ay / accel) * 40;
          }

          o.velocity.x += ax * dt;
          o.velocity.y += ay * dt;
          o.offset.x += o.velocity.x * dt;
          o.offset.y += o.velocity.y * dt;

          var offsetSq = o.offset.x * o.offset.x + o.offset.y * o.offset.y;
          if (offsetSq > MAX_OFFSET * MAX_OFFSET) {
            var offsetLen = Math.sqrt(offsetSq);
            o.offset.x = (o.offset.x / offsetLen) * MAX_OFFSET;
            o.offset.y = (o.offset.y / offsetLen) * MAX_OFFSET;
            o.velocity.x *= 0.6;
            o.velocity.y *= 0.6;
          }

          var bobY = Math.sin(time * o.bobSpeed + o.phase) * o.bobAmp * o.depthFactor * compactBob;
          var bobX = Math.cos(time * o.bobSpeed * 0.62 + o.phase * 1.3) * o.bobAmp * 0.32 * o.depthFactor * compactBob;

          o.mesh.position.set(
            o.home.x + o.offset.x + bobX,
            o.home.y + o.offset.y + bobY,
            o.z
          );
          o.mesh.rotation.x = o.baseRot.x + time * o.spin.x;
          o.mesh.rotation.y = o.baseRot.y + time * o.spin.y;
          o.mesh.rotation.z = o.baseRot.z + time * o.spin.z + o.offset.x * 0.22;
        }
      }

      /* ---------------- 尺寸变化与动画循环 ---------------- */

      function onResize() {
        var w = Math.max(window.innerWidth, 1);
        var h = Math.max(window.innerHeight, 1);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        mouse.active = false;
        applyLayout(false);
      }

      window.addEventListener('resize', onResize, { passive: true });

      canvas.addEventListener('webglcontextlost', function (event) {
        event.preventDefault();
      }, false);

      applyLayout(true);
      updateObjects(0, 0);

      var lastTime = performance.now();
      var elapsed = 0;

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          mouse.active = false;
        }
        lastTime = performance.now();
      });

      function animate(now) {
        window.requestAnimationFrame(animate);

        if (document.hidden) {
          lastTime = now;
          return;
        }

        var dt = (now - lastTime) / 1000;
        lastTime = now;
        if (!isFinite(dt) || dt <= 0) dt = 0.016;
        if (dt > 0.033) dt = 0.033;

        elapsed += dt;
        updateObjects(dt, elapsed);
        updateFireworks(dt);
        renderer.render(scene, camera);
      }

      window.requestAnimationFrame(animate);
    } catch (error) {
      canvas.style.display = 'none';
      try {
        renderer.dispose();
      } catch (disposeError) {
        /* noop */
      }
    }
  }

  initCopyButton();
  initCandyScene();
})();
