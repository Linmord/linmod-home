/* ==========================================================================
   爱月 Aiyue · 个人主页交互
   1. 樱花瓣 / 柔光粒子（轻量 DOM，16 个，尊重 prefers-reduced-motion）
   2. 动效暂停按钮
   3. 复制邮箱（Invoker Commands 优先，旧浏览器回退到 click）
   不依赖任何库或构建工具。
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  /* ------------------------------------------------------------------------
     1. 减少动态效果偏好
     ------------------------------------------------------------------------ */
  var motionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function prefersReducedMotion() {
    return !!(motionQuery && motionQuery.matches);
  }

  /* ------------------------------------------------------------------------
     2. 飘落的花瓣与柔光粒子
     ------------------------------------------------------------------------ */
  var PETAL_COUNTS = {
    blossoms: 8, // 背景花瓣
    orbs: 4,     // 背景柔光粒子
    front: 4     // 桌面宽屏前景花瓣（手机端由 CSS 隐藏）
  };

  var PETAL_TONES = ['#F7C3D4', '#F4B7C9', '#FAD7E1', '#F0A8BF', '#FBE3EA', '#E9C8F0', '#F9D2C8'];
  var ORB_TONES = ['#FBE3EA', '#F6CAD9', '#E5DBF7', '#FDEBE0'];

  var backLayer = doc.querySelector('.petal-field--back');
  var frontLayer = doc.querySelector('.petal-field--front');
  var petalsBuilt = false;

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  function pickTone(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function setNumberStyle(element, name, value, unit) {
    element.style.setProperty(name, value.toFixed(1) + unit);
  }

  function createPetal(layer, options) {
    var isOrb = !!(options && options.orb);
    var isFront = !!(options && options.front);

    var petal = doc.createElement('span');
    petal.className = 'petal' + (isOrb ? ' petal--orb' : '');
    petal.setAttribute('aria-hidden', 'true');

    var shape = doc.createElement('span');
    shape.className = 'petal__shape';
    petal.appendChild(shape);

    var size = isOrb ? randomBetween(18, 34) : (isFront ? randomBetween(16, 26) : randomBetween(11, 20));
    var duration = isOrb ? randomBetween(26, 40) : (isFront ? randomBetween(18, 28) : randomBetween(20, 34));
    // 负延迟让花瓣在第一眼就散落在空中，而不是全部从顶部排队出发
    var delay = -randomBetween(0, duration);
    var driftDirection = Math.random() < 0.5 ? -1 : 1;
    var drift = (isFront ? randomBetween(70, 150) : randomBetween(36, 110)) * driftDirection;
    var driftNeg = -drift * randomBetween(0.35, 0.7);
    var driftMid = drift * randomBetween(0.2, 0.65);
    var sway = isOrb ? randomBetween(10, 24) : randomBetween(8, 20);
    var angle = Math.round(randomBetween(-180, 180));
    var spinDirection = Math.random() < 0.5 ? -1 : 1;
    var spinAngle = isOrb ? 0 : randomBetween(120, 320) * spinDirection;
    var spinDuration = isOrb ? randomBetween(7, 13) : randomBetween(5, 11);
    var opacity = isOrb ? randomBetween(0.36, 0.6) : (isFront ? randomBetween(0.5, 0.72) : randomBetween(0.4, 0.68));
    var x = randomBetween(1, 97);

    setNumberStyle(petal, '--x', x, 'vw');
    setNumberStyle(petal, '--size', size, 'px');
    setNumberStyle(petal, '--duration', duration, 's');
    setNumberStyle(petal, '--delay', delay, 's');
    setNumberStyle(petal, '--drift', drift, 'px');
    setNumberStyle(petal, '--drift-neg', driftNeg, 'px');
    setNumberStyle(petal, '--drift-mid', driftMid, 'px');
    setNumberStyle(petal, '--sway-x', sway, 'px');
    setNumberStyle(petal, '--sway-neg', -sway, 'px');
    petal.style.setProperty('--angle', angle + 'deg');
    petal.style.setProperty('--angle-end', (angle + spinAngle) + 'deg');
    setNumberStyle(petal, '--spin', spinDuration, 's');
    petal.style.setProperty('--opacity', opacity.toFixed(2));

    if (isOrb) {
      var orbTone = pickTone(ORB_TONES);
      shape.style.background = 'radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.96) 0%, ' + orbTone + ' 48%, rgba(203, 188, 235, 0.34) 100%)';
    } else {
      var petalTone = pickTone(PETAL_TONES);
      shape.style.background = 'linear-gradient(140deg, #FFF0F5 0%, ' + petalTone + ' 55%, #E79BB7 100%)';
    }

    layer.appendChild(petal);
  }

  function clearPetals() {
    if (backLayer) backLayer.textContent = '';
    if (frontLayer) frontLayer.textContent = '';
    petalsBuilt = false;
  }

  function renderPetals() {
    if (petalsBuilt || !backLayer || !frontLayer) return;

    var i;
    for (i = 0; i < PETAL_COUNTS.blossoms; i += 1) {
      createPetal(backLayer, {});
    }
    for (i = 0; i < PETAL_COUNTS.orbs; i += 1) {
      createPetal(backLayer, { orb: true });
    }
    for (i = 0; i < PETAL_COUNTS.front; i += 1) {
      createPetal(frontLayer, { front: true });
    }

    petalsBuilt = true;
  }

  /* ------------------------------------------------------------------------
     3. 暂停 / 继续飘落
     ------------------------------------------------------------------------ */
  var motionToggle = doc.getElementById('motion-toggle');
  var motionLabel = motionToggle ? motionToggle.querySelector('[data-motion-label]') : null;
  var motionPaused = false;

  function setMotionPaused(paused) {
    motionPaused = !!paused;
    root.classList.toggle('motion-paused', motionPaused);

    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', motionPaused ? 'true' : 'false');
      if (motionLabel) {
        motionLabel.textContent = motionPaused ? '继续飘落' : '暂停飘落';
      }
    }
  }

  function syncMotionPreference() {
    var reduce = prefersReducedMotion();

    if (reduce) {
      clearPetals();
      setMotionPaused(false);
      if (motionToggle) motionToggle.hidden = true;
      return;
    }

    renderPetals();
    if (motionToggle) {
      motionToggle.hidden = false;
      setMotionPaused(motionPaused);
    }
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      if (prefersReducedMotion()) return;
      setMotionPaused(!motionPaused);
    });
  }

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', syncMotionPreference);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(syncMotionPreference);
    }
  }

  /* ------------------------------------------------------------------------
     4. 复制邮箱
     - 新版浏览器：按钮上的 command="--copy" + commandfor="email-address"
       会触发 command 事件；监听放在捕获阶段，不阻止页面其他命令。
     - 旧浏览器没有 CommandEvent：退回普通 click 事件，二者不会同时触发。
     - navigator.clipboard 失败或不可用时，用临时 textarea + execCommand 降级。
     ------------------------------------------------------------------------ */
  var copyButton = doc.getElementById('copy-email');
  var copyDefaultEmail = (copyButton && copyButton.getAttribute('data-email')) || 'w2638301509@gmail.com';

  var copyTip = null;
  if (copyButton) {
    var copyWrap = copyButton.closest ? copyButton.closest('.copy-wrap') : copyButton.parentNode;
    copyTip = copyWrap ? copyWrap.querySelector('.copy-tip') : null;
  }

  var copyBusy = false;
  var copyResetTimer = 0;
  var copyFadeTimer = 0;
  var copyAnnounceFlip = false;

  function getCopyText(trigger) {
    var targetId = trigger && trigger.getAttribute('commandfor');
    var target = targetId ? doc.getElementById(targetId) : doc.getElementById('email-address');
    var text = target ? (target.textContent || '').replace(/\s+/g, '') : '';
    return text || copyDefaultEmail;
  }

  function legacyCopy(text) {
    var previousFocus = doc.activeElement;
    var textarea = doc.createElement('textarea');
    var copied = false;

    try {
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.setAttribute('aria-hidden', 'true');
      textarea.setAttribute('tabindex', '-1');
      textarea.style.cssText = 'position:fixed;top:0;left:-9999px;width:1px;height:1px;padding:0;border:0;margin:0;opacity:0;font-size:16px;';
      (doc.body || root).appendChild(textarea);

      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, text.length);

      copied = !!(doc.execCommand && doc.execCommand('copy'));
    } catch (error) {
      copied = false;
    } finally {
      if (textarea.parentNode) {
        textarea.parentNode.removeChild(textarea);
      }
      if (previousFocus && typeof previousFocus.focus === 'function') {
        try {
          previousFocus.focus({ preventScroll: true });
        } catch (error) {
          /* 焦点恢复失败时忽略即可 */
        }
      }
    }

    return copied;
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function showCopyFeedback(succeeded, trigger) {
    window.clearTimeout(copyResetTimer);
    window.clearTimeout(copyFadeTimer);

    if (trigger) {
      trigger.classList.toggle('is-copied', succeeded);
      trigger.classList.toggle('is-failed', !succeeded);
    }

    if (copyTip) {
      // 交替补一个不换行空格，视觉不变，但能让读屏在重复点击时再次播报
      copyAnnounceFlip = !copyAnnounceFlip;
      copyTip.textContent = (succeeded ? '已复制 ✓' : '复制失败，请手动复制') + (copyAnnounceFlip ? '\u00A0' : '');
      copyTip.classList.add('is-visible');
    }

    copyResetTimer = window.setTimeout(function () {
      if (trigger) {
        trigger.classList.remove('is-copied', 'is-failed');
      }
      if (copyTip) {
        copyTip.classList.remove('is-visible');
        // 等淡出结束后再清空文字
        copyFadeTimer = window.setTimeout(function () {
          if (copyTip && !copyTip.classList.contains('is-visible')) {
            copyTip.textContent = '';
          }
        }, 300);
      }
    }, 2200);
  }

  function handleCopy(trigger) {
    if (!trigger || copyBusy) return;
    copyBusy = true;

    var text = getCopyText(trigger);

    copyText(text).then(
      function (succeeded) {
        copyBusy = false;
        showCopyFeedback(!!succeeded, trigger);
      },
      function () {
        copyBusy = false;
        showCopyFeedback(false, trigger);
      }
    );
  }

  function initCopy() {
    if (!copyButton) return;

    if ('CommandEvent' in window) {
      doc.addEventListener('command', function (event) {
        if (event.command !== '--copy') return;
        // Invoker Commands 规范：事件派发在 commandfor 指向的目标元素上，
        // 触发按钮记录在 event.source 中（个别实现可能把 target 设为按钮，一并兼容）。
        if (event.source !== copyButton && event.target !== copyButton) return;
        if (typeof event.preventDefault === 'function') event.preventDefault();
        handleCopy(copyButton);
      }, true);
    } else {
      copyButton.addEventListener('click', function () {
        handleCopy(copyButton);
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. 启动
     ------------------------------------------------------------------------ */
  function init() {
    syncMotionPreference();
    initCopy();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
