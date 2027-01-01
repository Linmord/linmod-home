/*!
 * venom-theme-fx (linmod bundle) — reusable Venom theme-switch effect
 * Based on "theme-fx" (theme-fx) — https://github.com/SiddDevZ/theme-fx
 * Upstream commit: 1e4bc8b27f0e9c7e1ba8c450c3d0b3049199e0b0
 * MIT License — Copyright (c) 2026 Siddharth Meena
 *
 * MIT License
 *
 * Copyright (c) 2026 Siddharth Meena
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
var VenomThemeFX = (function () {
  "use strict";
  var __defs = {
  "core/gl.js": function(__exports, __require) {
    const QUAD_VS = `#version 300 es
    in vec2 a_pos;
    out vec2 v_uv;
    void main(){ v_uv = vec2(a_pos.x*.5+.5, .5-a_pos.y*.5); gl_Position = vec4(a_pos,0.,1.); }`;
    
    const COMMON = `
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+17.1; a*=.5; } return s; }
    float ss(float a,float b,float x){ return smoothstep(a,b,x); }
    `;
    
    function program(gl, vs, fs) {
      const make = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram();
      gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, "a_pos");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    
      const info = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const u = gl.getActiveUniform(p, i);
        info[u.name] = { type: u.type, loc: gl.getUniformLocation(p, u.name) };
      }
      return {
        use(values) {
          gl.useProgram(p);
          let unit = 0;
          for (const [k, v] of Object.entries(values)) {
            const u = info[k];
            if (!u) continue;
            if (u.type === gl.SAMPLER_2D) {
              gl.activeTexture(gl.TEXTURE0 + unit);
              gl.bindTexture(gl.TEXTURE_2D, v);
              gl.uniform1i(u.loc, unit++);
            } else if (u.type === gl.FLOAT) v.length ? gl.uniform1fv(u.loc, v) : gl.uniform1f(u.loc, v);
            else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v);
            else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, v);
            else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.loc, v);
          }
        },
      };
    }
    
    function texture(gl, source, { mip = false } = {}) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    
    function target(gl, w, h) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const [k, v] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fbo, w, h };
    }
    
    function quad(gl) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      return () => {
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
      };
    }
    
    // unit grid in 0..1, y down
    function grid(gl, nx, ny) {
      const pos = new Float32Array((nx + 1) * (ny + 1) * 2);
      const idx = new Uint32Array(nx * ny * 6);
      let k = 0;
      for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) (pos[k++] = x / nx), (pos[k++] = y / ny);
      k = 0;
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          const a = y * (nx + 1) + x;
          const c = a + nx + 1;
          idx.set([a, c, a + 1, a + 1, c, c + 1], k);
          k += 6;
        }
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return (count = 1) => {
        gl.bindVertexArray(vao);
        gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0, count);
        gl.bindVertexArray(null);
      };
    }
    
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const span = (a, b, x) => clamp((x - a) / (b - a));
    const smooth = (a, b, x) => {
      const t = span(a, b, x);
      return t * t * (3 - 2 * t);
    };
    const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const easeOut = (t) => 1 - (1 - t) ** 3;
    const easeIn = (t) => t * t * t;
    
    const hash = (x, y) => {
      let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const noise = (x, y) => {
      const i = Math.floor(x);
      const j = Math.floor(y);
      const f = x - i;
      const g = y - j;
      const u = f * f * (3 - 2 * f);
      const v = g * g * (3 - 2 * g);
      return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
    };
    
    __exports.QUAD_VS = QUAD_VS;
    __exports.COMMON = COMMON;
    __exports.program = program;
    __exports.texture = texture;
    __exports.target = target;
    __exports.quad = quad;
    __exports.grid = grid;
    __exports.clamp = clamp;
    __exports.lerp = lerp;
    __exports.span = span;
    __exports.smooth = smooth;
    __exports.easeInOut = easeInOut;
    __exports.easeOut = easeOut;
    __exports.easeIn = easeIn;
    __exports.noise = noise;
  },
  "core/rng.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Deterministic seeded PRNG used by the venom plan (extracted from upstream src/live.js).
    
    function rng(seed) {
      let s = seed;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    }
    
    __exports.rng = rng;
  },
  "core/page.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Adapted for the reusable venom-theme-fx package: adapter-aware site helpers.
    
    // what the effects need to know about the site they run on
    const site = { adapter: null, button: null, attribute: "class", from: null, speed: 1 };
    
    function setSite(options) {
      Object.assign(site, options || {});
    }
    
    const getSite = () => site;
    const getAdapter = () => site.adapter;
    
    // 1 is how an effect was meant, 0.5 takes twice as long
    const speed = () => Math.min(4, Math.max(0.1, Number(site.speed) || 1));
    
    // ---- generic adapter-aware helpers -------------------------------------------------
    
    function currentTheme() {
      const a = site.adapter;
      if (a && a.current) return a.current();
      return isDark() ? a?.dark ?? "dark" : a?.light ?? "light";
    }
    
    function isDark(root = document.documentElement) {
      const a = site.adapter;
      if (a && a.isDark) return !!a.isDark();
      return site.attribute === "class" ? root.classList.contains("dark") : root.getAttribute(site.attribute) === "dark";
    }
    
    function paintTheme(root, dark) {
      const a = site.adapter;
      if (a && a.paint) {
        a.paint(dark);
        return;
      }
      if (site.attribute === "class") {
        root.classList.toggle("dark", dark);
        root.classList.toggle("light", !dark && root.classList.contains("light"));
      } else root.setAttribute(site.attribute, dark ? "dark" : "light");
      if (root.style.colorScheme) root.style.colorScheme = dark ? "dark" : "light";
    }
    
    // the button may be a selector, so a site can have one in the header and one in the phone menu
    const buttons = () => {
      const a = site.adapter;
      if (a && a.buttons) return a.buttons();
      return typeof site.button === "string" ? [...document.querySelectorAll(site.button)] : site.button ? [site.button] : [];
    };
    
    const pressed = (target) => {
      const hit = pressHit(target);
      return hit ? hit.el : null;
    };
    
    // a press that would actually change the theme: {el, desired} or null
    function pressHit(target, event) {
      const a = site.adapter;
      if (a && a.trigger) {
        const hit = a.trigger(target, event);
        if (!hit) return null;
        const desired = a.normalize ? a.normalize(hit.desired) : hit.desired;
        const cur = currentTheme();
        if (cur !== undefined && desired === cur) return null;
        return { el: hit.el, desired };
      }
      const el = buttons().find((b) => b.contains(target)) || null;
      return el ? { el, desired: undefined } : null;
    }
    
    const seenButton = () => buttons().find((b) => b.getClientRects().length) || null;
    
    const middle = (el) => {
      const b = el.getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    
    // where an effect bursts out: "top right", [x, y], an element or a selector. the button when nothing is said
    const SIDE = /^(top|bottom|left|right|center)( (left|right))?$/;
    function origin(trigger, event, from = site.from) {
      const a = site.adapter;
      if (a && a.origin) return a.origin(trigger, event);
      const w = document.documentElement.clientWidth;
      const h = innerHeight;
      if (Array.isArray(from)) return from;
      if (typeof from === "string" && SIDE.test(from)) {
        const x = from.includes("left") ? 36 : from.includes("right") ? w - 36 : w / 2;
        const y = from.includes("top") ? 36 : from.includes("bottom") ? h - 36 : h / 2;
        return [x, y];
      }
      const el = (typeof from === "string" ? document.querySelector(from) : from) || trigger || seenButton();
      return el ? middle(el) : [w - 36, 36];
    }
    
    const clearColour = (c) => c === "transparent" || /[,/]\s*0\)$/.test(c);
    
    // reads something from the page as it looks in the other theme, without anybody seeing it
    function lookAs(dark, read) {
      const a = site.adapter;
      if (a && a.lookAs) return a.lookAs(dark, read);
      const root = document.documentElement;
      const was = isDark();
      if (was === dark) return read();
      const before = [root.className, root.getAttribute(site.attribute), root.style.colorScheme];
      const still = document.createElement("style");
      still.textContent = "*,*::before,*::after{transition:none!important}";
      document.head.append(still);
      paintTheme(root, dark);
      try {
        return read();
      } finally {
        root.className = before[0];
        if (site.attribute !== "class") before[1] === null ? root.removeAttribute(site.attribute) : root.setAttribute(site.attribute, before[1]);
        root.style.colorScheme = before[2];
        void root.offsetWidth;
        still.remove();
      }
    }
    
    // the colour of the bare page in a theme, as css and as 0..1 numbers
    const dot = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      return c.getContext("2d", { willReadFrequently: true });
    };
    
    function colourOf(css) {
      const ctx = dot();
      ctx.fillStyle = "#000";
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const data = [...ctx.getImageData(0, 0, 1, 1).data];
      return { css, rgb: data.slice(0, 3).map((v) => v / 255) };
    }
    
    function measureGround(dark, look = lookAs) {
      const css = look(dark, () => {
        for (const el of [document.body, document.documentElement]) {
          const c = getComputedStyle(el).backgroundColor;
          if (!clearColour(c)) return c;
        }
        return dark ? "#0a0a0a" : "#ffffff";
      });
      return colourOf(css);
    }
    
    function ground(dark) {
      const a = site.adapter;
      if (a && a.ground) return a.ground(dark);
      return measureGround(dark);
    }
    
    __exports.setSite = setSite;
    __exports.getSite = getSite;
    __exports.getAdapter = getAdapter;
    __exports.speed = speed;
    __exports.currentTheme = currentTheme;
    __exports.isDark = isDark;
    __exports.paintTheme = paintTheme;
    __exports.buttons = buttons;
    __exports.pressed = pressed;
    __exports.pressHit = pressHit;
    __exports.seenButton = seenButton;
    __exports.origin = origin;
    __exports.lookAs = lookAs;
    __exports.colourOf = colourOf;
    __exports.measureGround = measureGround;
    __exports.ground = ground;
  },
  "core/capture.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Adapted for venom-theme-fx: adapter-aware capture, CSS url(...) inlining, adapter snapshots,
    // SPA clean clone, and an explicit http(s)-only gate (file:// falls back to instant switching upstream).
    
    const { getAdapter, ground, lookAs, paintTheme } = __require("core/page.js");
    const XHTML = "http://www.w3.org/1999/xhtml";
    const dataUrls = new Map();
    let cssCache = null;
    const captureStats = { lastMs: 0, warmMs: 0, prewarmMs: 0, firstMs: 0, cssMs: 0, imgsMs: 0, cloneMs: 0, canvMs: 0, clnMs: 0, lookMs: 0, serMs: 0, encMs: 0, decodeMs: 0, drawMs: 0, svgBytes: 0, pageCssCacheHit: false };
    let warnedCss = false;
    
    // Page capture needs same-origin stylesheet rules and same-origin fetches.
    // On file:// both are blocked by the browser; callers fall back to an instant theme switch.
    function captureSupported() {
      try {
        return location.protocol === "http:" || location.protocol === "https:";
      } catch {
        return false;
      }
    }
    
    function resetCaptureCache() {
      cssCache = null;
      dataUrls.clear();
    }
    
    function toDataUrl(url) {
      if (!url || url.startsWith("data:")) return Promise.resolve(url);
      if (!dataUrls.has(url)) {
        dataUrls.set(
          url,
          fetch(url)
            .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(url))))
            .then(
              (blob) =>
                new Promise((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result);
                  reader.onerror = reject;
                  reader.readAsDataURL(blob);
                })
            )
            .catch(() => null)
        );
      }
      return dataUrls.get(url);
    }
    
    const bare = (s) => s.replace(/["']/g, "").trim();
    
    const URL_RE = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s][^)]*?))\s*\)/g;
    
    async function inlineUrls(text, baseHref) {
      if (!text.includes("url(")) return text;
      const matches = [...text.matchAll(URL_RE)];
      if (!matches.length) return text;
      let out = text;
      for (const m of matches) {
        const raw = (m[1] ?? m[2] ?? m[3] ?? "").trim();
        if (!raw || raw.startsWith("data:") || raw.startsWith("#") || raw.startsWith("%23") || raw.startsWith("about:")) continue;
        let abs;
        try {
          abs = new URL(raw, baseHref).href;
        } catch {
          continue;
        }
        if (!/^https?:/i.test(abs)) continue;
        const data = await toDataUrl(abs);
        if (data) out = out.split(m[0]).join(`url("${data}")`);
      }
      return out;
    }
    
    async function pageCss() {
      if (cssCache) return cssCache;
      const loaded = new Set();
      document.fonts.forEach((f) => {
        if (f.status === "loaded") loaded.add(`${bare(f.family)}|${f.unicodeRange}`);
      });
    
      const parts = [];
      let readable = 0;
      const sheets = [...document.styleSheets];
      const jobs = [];
      for (const sheet of sheets) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          // cross-origin stylesheet — cannot read rules; skip quietly (warn once)
          continue;
        }
        readable++;
        const base = sheet.href || location.href;
        for (const rule of rules) {
          if (!(rule instanceof CSSFontFaceRule)) {
            // grouping rules (@media, @supports, @layer, ...) and plain rules: inline urls in parallel
            jobs.push(inlineUrls(rule.cssText, base));
            continue;
          }
          const family = bare(rule.style.getPropertyValue("font-family"));
          const range = rule.style.getPropertyValue("unicode-range") || "U+0-10FFFF";
          const remote = rule.cssText.match(/url\("?([^")]+)"?\)/);
          if (!remote) {
            jobs.push(Promise.resolve(rule.cssText));
            continue;
          }
          if (![...loaded].some((k) => k === `${family}|${range}`)) continue;
          const abs = new URL(remote[1], base).href;
          jobs.push(toDataUrl(abs).then((data) => (data ? rule.cssText.replace(remote[0], `url("${data}")`) : "")));
        }
      }
      parts.push(...(await Promise.all(jobs)));
      if (!readable && sheets.length && !warnedCss) {
        warnedCss = true;
        try {
          console.info("[venom-theme-fx] stylesheet rules are not readable (cross-origin); page texture will be partial");
        } catch {}
      }
      // the clone is a nested <html>, so :root would match the svg instead
      cssCache = parts.join("\n").replace(/:root/g, "html");
      return cssCache;
    }
    
    async function warmCapture() {
      if (!captureSupported()) throw new Error("page capture needs http(s)");
      const t0 = performance.now();
      await document.fonts.ready;
      await Promise.all([
        pageCss(),
        ...[...document.images].map((img) => toDataUrl(img.currentSrc || img.src)),
      ]);
      captureStats.warmMs = Math.round(performance.now() - t0);
    }
    
    async function capturePage(dpr, dark = null) {
      if (!captureSupported()) throw new Error("page capture needs http(s)");
      const __t0 = performance.now();
      const adapter = getAdapter();
      const cap = (adapter && adapter.capture) || {};
      const root = document.documentElement;
      const width = root.clientWidth;
      const height = window.innerHeight;
      const __tc = performance.now();
      const css = await pageCss();
      const __t1 = performance.now();
      captureStats.cssMs = Math.round(__t1 - __tc);
      captureStats.pageCssCacheHit = !!cssCache;
    
      // Everything below is synchronous so the clone, computed-style reads and canvas snapshots can
      // all be taken while lookAs() temporarily shows the target theme (FlowField/Sky included).
      let body, liveImgs, imgs, liveCanvases, cloneCanvases, looks = [], canvasUrls = [], omit = null;
      let cleanMs = 0, lookMs = 0, canvMs = 0;
      const build = () => {
        const __b0 = performance.now();
        body = document.body.cloneNode(true);
        // pair live and clone nodes BEFORE any removal, so indices always line up
        const liveAll = [...document.body.querySelectorAll("*")];
        const cloneAll = [...body.querySelectorAll("*")];
        const pairs = cloneAll.map((c, i) => [c, liveAll[i]]);
        liveImgs = [...document.body.querySelectorAll("img")];
        imgs = [...body.querySelectorAll("img")];
        liveCanvases = [...document.body.querySelectorAll("canvas:not([data-theme-fx])")];
        cloneCanvases = [...body.querySelectorAll("canvas:not([data-theme-fx])")];
    
        body
          .querySelectorAll("script,noscript,link,iframe,video,nextjs-portal,vite-error-overlay,[data-theme-fx]")
          .forEach((n) => n.remove());
        if (typeof cap.cleanClone === "function") {
          try {
            cap.cleanClone(body);
          } catch {}
        }
        cleanMs = Math.round(performance.now() - __b0);
    
        const __l0 = performance.now();
        // src-based filter rules stop matching once the src is inlined, so read them first
        looks = [];
        liveImgs.forEach((n, i) => {
          if (!n || !n.isConnected) {
            looks[i] = ["none", "1"];
            return;
          }
          const cs = getComputedStyle(n);
          looks[i] = [cs.filter, cs.opacity];
        });
        omit = typeof cap.omitCanvases === "function" ? cap.omitCanvases(body) : cap.omitCanvases instanceof Set ? cap.omitCanvases : null;
        canvasUrls = new Array(cloneCanvases.length).fill(null);
        cloneCanvases.forEach((c, i) => {
          if (!body.contains(c)) return;
          const live = liveCanvases[i];
          const id = (live && live.id) || c.id || "";
          // A canvas that is hidden/zero-sized on the live page must never become a visible <img>
          // after the clone swaps tags (the live site hides #flow-canvas on Writing/Friends/About).
          let hidden = !live;
          if (live) {
            try {
              const cs = getComputedStyle(live);
              hidden = cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0 || live.getClientRects().length === 0 || live.width === 0 || live.height === 0;
            } catch {}
          }
          if (hidden || (omit && omit.has(id))) {
            canvasUrls[i] = null;
            return;
          }
          let url;
          if (live && typeof cap.snapshotCanvas === "function") {
            try {
              url = cap.snapshotCanvas(live, id, c);
            } catch {
              url = undefined;
            }
          }
          if (url === undefined) {
            // WebGL canvases read back blank without preserveDrawingBuffer; adapters can override above
            try {
              url = live ? live.toDataURL() : "";
            } catch {
              url = "";
            }
          }
          canvasUrls[i] = url || "";
        });
        lookMs = Math.round(performance.now() - __l0);
        const __c0 = performance.now();
        cloneCanvases.forEach((c, i) => {
          if (!body.contains(c)) return;
          if (canvasUrls[i] === null) {
            // hidden by page CSS, omitted by the adapter, or not live: drop it from the clone entirely
            c.remove();
            return;
          }
          const img = document.createElement("img");
          if (c.id) img.id = c.id;
          img.className = c.className;
          img.style.cssText = c.style.cssText;
          const url = canvasUrls[i];
          if (url) img.src = url;
          else img.style.visibility = "hidden";
          c.replaceWith(img);
        });
        // scrollTop/scrollLeft are JS properties and never appear in serialized HTML, so internal
        // scroll containers would otherwise always render their top. Materialize every scrolled
        // container as a fixed-size clipped box with a translated wrapper around its children.
        for (const [c, l] of pairs) {
          if (!l || !body.contains(c)) continue;
          const st = l.scrollTop || 0;
          const sl = l.scrollLeft || 0;
          if (!st && !sl) continue;
          let h = 0;
          try {
            h = l.getBoundingClientRect().height;
          } catch {}
          if (h > 0) {
            c.style.setProperty("height", h + "px", "important");
            c.style.setProperty("max-height", h + "px", "important");
          }
          c.style.setProperty("overflow", "hidden", "important");
          const wrap = document.createElement("div");
          wrap.setAttribute("style", `transform: translate(${-sl}px, ${-st}px); transform-origin: 0 0; will-change: auto;`);
          while (c.firstChild) wrap.appendChild(c.firstChild);
          c.appendChild(wrap);
        }
        canvMs = Math.round(performance.now() - __c0);
      };
      if (dark === null) build();
      else lookAs(dark, build);
      captureStats.clnMs = cleanMs;
      captureStats.lookMs = lookMs;
      captureStats.canvMs = canvMs;
      await Promise.all(
        imgs.map(async (img, i) => {
          const live = liveImgs[i];
          if (!live || !body.contains(img)) return;
          const look = looks[i] || ["none", "1"];
          img.style.setProperty("filter", look[0], "important");
          img.style.setProperty("opacity", look[1], "important");
          img.removeAttribute("srcset");
          img.removeAttribute("loading");
          // Hidden views/loader are already removed by cleanClone; avoid per-image live layout
          // reads (getBoundingClientRect) which force expensive synchronous layout on the real page.
          const data = await toDataUrl(live.currentSrc || live.src);
          if (data) img.setAttribute("src", data);
        })
      );
    
      const __t3 = performance.now();
      captureStats.imgsMs = Math.round(__t3 - __t1);
      const __t4 = performance.now();
      captureStats.canvMs = canvMs;
      const html = document.createElementNS(XHTML, "html");
      for (const a of root.attributes) html.setAttribute(a.name, a.value);
      if (dark !== null) {
        if (typeof adapter?.paintClone === "function") adapter.paintClone(html, body, dark);
        else {
          paintTheme(html, dark);
          if (typeof adapter?.paint === "function") {
            // best effort for adapters without paintClone
            try {
              body.dataset.theme = dark ? (adapter.dark ?? "dark") : (adapter.light ?? "light");
            } catch {}
          }
        }
      } else if (typeof adapter?.paintClone === "function") {
        // keep the clone consistent with the current live state (html attributes were copied already)
        const liveDark = typeof adapter.isDark === "function" ? adapter.isDark() : false;
        adapter.paintClone(html, body, liveDark);
      }
      const winY = window.scrollY || 0;
      const winX = window.scrollX || 0;
      const scrollCss =
        winY || winX
          ? `html{position:relative;display:block;height:${height}px!important;min-height:0!important;max-height:${height}px!important;overflow:hidden!important}
    body{position:relative!important;top:${-winY}px!important;left:${-winX}px!important;margin:0}`
          : `html{display:block;height:${height}px;overflow:hidden!important}
    body{margin:0;top:0!important;left:0!important}`;
      const style = document.createElement("style");
      // The site may set animations with `!important` on high-specificity selectors (e.g. the mobile
      // view's `mViewSoftIn` with fill-mode: backwards -> opacity 0). SVG-as-image freezes
      // animations at t=0, which would otherwise capture the view fully transparent. Use repeated
      // :not(#id) to outrank even those selectors so animations/transitions are truly disabled.
      const kill = "html body *:not(#venom-kill-a):not(#venom-kill-b)";
      style.textContent = `${css}
    *,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}
    ${kill},${kill}::before,${kill}::after{animation:none!important;transition:none!important;caret-color:transparent!important}
    html,body{background:transparent!important}
    ${scrollCss}`;
      html.append(style, body);
    
      const markup = new XMLSerializer().serializeToString(html);
      const __t5 = performance.now();
      captureStats.serMs = Math.round(__t5 - __t4);
      captureStats.cloneMs = Math.round(__t5 - __tc);
      const bg = dark === null ? getComputedStyle(document.body).backgroundColor : ground(dark).css;
      const __ts = performance.now();
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${bg}"/><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
      captureStats.svgMs = Math.round(performance.now() - __ts);
      captureStats.svgBytes = svg.length;
    
      const image = new Image();
      const __te = performance.now();
      const encoded = encodeURIComponent(svg);
      const __td = performance.now();
      captureStats.encMs = Math.round(__td - __te);
      // Data URI keeps the canvas origin-clean (a blob: SVG taints drawImage/texImage2D).
      image.src = `data:image/svg+xml;charset=utf-8,${encoded}`;
      await image.decode();
      const __td2 = performance.now();
      captureStats.decodeMs = Math.round(__td2 - __td);
    
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      captureStats.drawMs = Math.round(performance.now() - __td2);
      captureStats.lastMs = Math.round(performance.now() - __t0);
      return canvas;
    }
    
    __exports.captureStats = captureStats;
    __exports.captureSupported = captureSupported;
    __exports.resetCaptureCache = resetCaptureCache;
    __exports.warmCapture = warmCapture;
    __exports.capturePage = capturePage;
  },
  "core/words.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Adapted for venom-theme-fx: only scan the currently visible view + persistent chrome (adapter `visible`).
    
    // what there is on the page to grab: real words, pictures and icons, as rects on screen
    
    const SEEN = "img,svg,canvas,h1,h2,h3,h4,p,button,a,span,li,time,label";
    
    function pieces({ w, h, unit, avoid, max, visible, loose: looseTest }) {
      const wide = 330 * unit;
      const found = [];
      const add = (x, y, x2, y2, rank) => {
        x = Math.max(4, x);
        y = Math.max(4, y);
        x2 = Math.min(w - 4, x2);
        y2 = Math.min(h - 4, y2);
        if (x2 - x < 10 || y2 - y < 8 || (x2 - x) * (y2 - y) < 260) return;
        if (y2 - y > h * 0.34) return;
        // a long line comes off in a few scraps, not as one plank
        const n = Math.max(1, Math.round((x2 - x) / wide));
        for (let i = 0; i < n; i++) {
          const a = x + ((x2 - x) * i) / n;
          const b = x + ((x2 - x) * (i + 1)) / n;
          found.push({ x: (a + b) / 2, y: (y + y2) / 2, hx: (b - a) / 2, hy: (y2 - y) / 2, rank });
        }
      };
      const defaultLoose = (el) => {
        for (let n = el; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === "fixed") return true;
        return false;
      };
      const loose = typeof looseTest === "function" ? looseTest : defaultLoose;
      const walk = (el) => {
        if (el.closest("[data-theme-fx]") || avoid?.contains(el)) return;
        if (visible && !visible(el)) return;
        if (!visible && el.closest("[hidden], #loader, #lang-transition, #toast")) return;
        const b = el.getBoundingClientRect();
        if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > h || b.right < 0 || b.left > w) return;
        const kids = [...el.children].filter((c) => !["SCRIPT", "STYLE", "BR"].includes(c.tagName));
        const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        const many = kids.length > 40;
        if (el !== avoid && !el.contains(avoid) && (words || many || !kids.length || el.tagName.toLowerCase() === "svg")) {
          if (!many && !el.matches(SEEN) && !words) return;
          if (loose(el)) return;
          let r = b;
          if (words) {
            const range = document.createRange();
            range.selectNodeContents(el);
            r = range.getBoundingClientRect();
          }
          const tag = el.tagName;
          add(r.left, r.top, r.right, r.bottom, tag === "IMG" ? 3 : /^H[12]$/.test(tag) ? 4 : tag === "P" ? 2.4 : many ? 2 : 1);
          return;
        }
        if (el !== avoid) kids.forEach(walk);
      };
      walk(document.body);
    
      // the best known things first, then whatever is furthest from what is already taken
      const out = [];
      const hit = (a, b) => Math.abs(a.x - b.x) < a.hx + b.hx + 6 && Math.abs(a.y - b.y) < a.hy + b.hy + 6;
      while (out.length < max) {
        let best = null;
        let top = -1;
        for (const p of found) {
          if (p.used || out.some((q) => hit(p, q))) continue;
          const near = out.length ? Math.min(...out.map((q) => Math.hypot(p.x - q.x, (p.y - q.y) * 1.3))) : 300;
          const score = p.rank * 90 * unit + Math.min(near, 420 * unit);
          if (score > top) (top = score), (best = p);
        }
        if (!best) break;
        best.used = true;
        out.push(best);
      }
      return out.map(({ x, y, hx, hy }) => ({ x, y, hx, hy }));
    }
    
    __exports.pieces = pieces;
  },
  "core/venom-gl.js": function(__exports, __require) {
    const { program } = __require("core/gl.js");
    const SKIN_VS = `#version 300 es
    in vec2 a_pos; layout(location=1) in vec4 a_side; layout(location=2) in vec4 a_look;
    uniform vec2 u_size; uniform vec3 u_cast;
    out vec2 v_side; out float v_v,v_r; out vec4 v_look;
    void main(){
      float r=a_side.w, grow=r+1.+u_cast.z;
      vec2 p=a_pos+a_side.xy*a_side.z*grow+u_cast.xy;
      v_side=a_side.xy; v_v=a_side.z*grow; v_r=r; v_look=a_look;
      gl_Position=vec4(p.x/u_size.x*2.-1.,1.-p.y/u_size.y*2.,0.,1.);
    }`;
    
    // the drawing half of the creature. it has no idea what is going on, it only draws:
    // the light page as a sheet, the dark page wherever the black has got to, torn paper, wet limbs
    
    const F = 10;
    const MAX = 60000;
    const RAYS = 256;
    const MASS_AT = 0.5;
    const PF = 12;
    const PAPER_MAX = 9000;
    const SHEET = [36, 24];
    
    const NOISE = `
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    `;
    const HEAD = `#version 300 es
    precision highp float; precision highp sampler2D; out vec4 o;
    `;
    const AT = "gl_Position=vec4(p.x/u_size.x*2.-1.,1.-p.y/u_size.y*2.,0.,1.);";
    
    const FULL_VS = `#version 300 es
    in vec2 a_pos; out vec2 v_uv; void main(){ v_uv=vec2(a_pos.x*.5+.5,.5-a_pos.y*.5); gl_Position=vec4(a_pos,0.,1.); }`;
    
    // how far inside the black a point is. everything adds up in log space, so things that come close grow together like goo
    const SOFT = "uniform float u_k; vec4 put(float d){ return vec4(exp(u_k*clamp(d,-90.,60./(u_k*14.))),0.,0.,0.); }";
    const BODY_FS = `${HEAD}${SOFT} in vec2 v_uv; uniform sampler2D u_rim; uniform vec2 u_size,u_from;
    void main(){
      vec2 d=v_uv*u_size-u_from; float a=atan(d.y,d.x)/6.2831853; a=(a<0.?a+1.:a)*${RAYS}.; float i=floor(a);
      float rim=mix(texelFetch(u_rim,ivec2(int(i)%${RAYS},0),0).r,texelFetch(u_rim,ivec2((int(i)+1)%${RAYS},0),0).r,a-i);
      o=put((rim-length(d))*.85);
    }`;
    const LIMB_FS = `${HEAD}${SOFT} in vec2 v_side; in float v_v,v_r; in vec4 v_look;
    void main(){ if(v_r<1.6) discard; o=vec4(0.,0.,0.,put(v_r*.95-abs(v_v)-1.5).r)*step(.01,v_look.x)*step(v_look.x,.93); }`;
    const BLOT_VS = `#version 300 es
    in vec2 a_pos; layout(location=1) in vec3 a_blot; uniform vec2 u_size; out vec2 v_d; out float v_r;
    void main(){ v_r=a_blot.z; v_d=a_pos*(a_blot.z+70.); vec2 p=a_blot.xy+v_d; ${AT} }`;
    const BLOT_FS = `${HEAD}${SOFT} in vec2 v_d; in float v_r; void main(){ o=put(v_r-length(v_d)); }`;
    
    // the black does not spread evenly. it runs along cracks in the page and leaves bits behind
    const MASS_FS = `${HEAD}${NOISE} in vec2 v_uv; uniform sampler2D u_sum; uniform vec2 u_size; uniform float u_k,u_rough,u_all,u_unit;
    void main(){
      vec2 p=v_uv*u_size/u_unit;
      vec4 sum=texture(u_sum,vec2(v_uv.x,1.-v_uv.y)); float d=log(max(sum.r+sum.a*1.6,1e-7))/u_k;
      vec2 w=vec2(noise(p*.009),noise(p*.009+31.))*95.;
      float a=1.-abs(noise((p+w)*.0165)*2.-1.), b=1.-abs(noise((p+w*.6)*.036+7.)*2.-1.), c=noise(p*.09);
      float vein=pow(a,2.2)*.74+pow(b,2.4)*.26+c*.05;
      o=vec4(d+u_rough*(vein-.45)+u_all,0.,0.,1.);
    }`;
    
    const PAGE_FS = `${HEAD} in vec2 v_uv; uniform sampler2D u_page,u_mass; uniform vec2 u_size; uniform vec3 u_plain; uniform float u_known,u_unit,u_flash;
    float at(vec2 p){ return texture(u_mass,vec2(p.x/u_size.x,1.-p.y/u_size.y)).r; }
    void main(){
      vec2 p=v_uv*u_size; float e=1.5;
      float m=at(p); vec2 g=vec2(at(p+vec2(e,0.))-at(p-vec2(e,0.)),at(p+vec2(0.,e))-at(p-vec2(0.,e)))/(2.*e);
      float gl=length(g), d=m/clamp(gl,.55,3.), in_=clamp(d*1.6+.5,0.,1.);
      float under=smoothstep(-6.*u_unit,5.*u_unit,at(p-vec2(0.,5.*u_unit))/clamp(gl,.9,3.))*.3*smoothstep(-26.*u_unit,-8.*u_unit,m);
      // a fat wet lip along the edge, then the dark page
      float w=17.*u_unit, t=clamp(d/w,0.,1.);
      vec2 s=-g/max(gl,.001); float lean=1.-t; vec3 n=normalize(vec3(s*lean,sqrt(max(.02,1.-lean*lean)))), r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
      float key=smoothstep(.80,.97,dot(r,normalize(vec3(-.52,-.7,.42)))), low=smoothstep(.88,.99,dot(r,normalize(vec3(.8,.45,.2))));
      vec3 lip=vec3(.012,.012,.016)+vec3(.8,.87,1.)*key*.62+vec3(.32,.42,.75)*low*.34;
      vec3 page=mix(u_plain,texture(u_page,v_uv).rgb,u_known);
      vec3 c=mix(lip,page,smoothstep(.75,1.7,d/w));
      o=vec4(c*in_,in_+under*(1.-in_));
    }`;
    
    const SHEET_VS = `#version 300 es
    in vec2 a_pos; layout(location=1) in vec2 a_uv; uniform vec2 u_size; out vec2 v_uv; void main(){ v_uv=a_uv; vec2 p=a_pos; ${AT} }`;
    const SHEET_FS = `${HEAD} in vec2 v_uv; uniform sampler2D u_page; void main(){ o=vec4(texture(u_page,v_uv).rgb,1.); }`;
    
    // torn paper. kind 0 is the hole it leaves, kind 1 the scrap. both share one ragged outline
    const PAPER_VS = `#version 300 es
    in vec2 a_pos; layout(location=1) in vec4 a_in; layout(location=2) in vec4 a_look; layout(location=3) in vec2 a_shade;
    uniform vec2 u_size; out vec4 v_in; out vec4 v_look; out vec2 v_shade;
    void main(){ v_in=a_in; v_look=a_look; v_shade=a_shade; vec2 p=a_pos; ${AT} }`;
    const PAPER_FS = `${HEAD}${NOISE} in vec4 v_in; in vec4 v_look; in vec2 v_shade; uniform sampler2D u_light,u_dark; uniform vec2 u_size; uniform float u_unit;
    void main(){
      // v_in: place in the scrap, half its size. v_look: where it sat on the page, seed, kind
      vec2 l=v_in.xy, h=v_in.zw, s=l/u_unit+v_look.z*61.;
      vec2 q=abs(l)-h+vec2(9.*u_unit); float box=-(length(max(q,0.))+min(max(q.x,q.y),0.)-9.*u_unit);
      float cut=box-u_unit*(noise(s*.055)*13.+noise(s*.21+9.)*5.+noise(s*.7)*1.6-2.);
      float a=clamp(cut*1.4+.5,0.,1.);
      vec2 uv=v_look.xy/u_size;
      if(v_look.w<.5){
        vec3 c=texture(u_dark,uv).rgb;
        float lit=smoothstep(3.2*u_unit,0.,cut);
        c=mix(c,vec3(.80,.79,.77)*(.82+.18*noise(s*1.7)),lit*.95);
        c*=1.-.6*smoothstep(9.*u_unit,2.5*u_unit,cut)*(1.-lit);
        o=vec4(c,1.)*a*v_shade.y; return;
      }
      vec3 c=texture(u_light,uv).rgb;
      c=mix(c,vec3(.90,.895,.885)*(.93+.07*noise(s*1.3)),smoothstep(4.5*u_unit,1.*u_unit,cut));
      c*=clamp(v_shade.x,.12,1.12);
      float shade=smoothstep(-13.*u_unit,3.*u_unit,cut)*.36;
      o=vec4(min(c,1.)*a,a+shade*(1.-a))*v_shade.y;
    }`;
    
    // wet black, but sinew under it and not a clean tube
    const SKIN_FS = `${HEAD}
    in vec2 v_side; in float v_v,v_r; in vec4 v_look;
    uniform vec3 u_cast; uniform sampler2D u_mass; uniform vec2 u_px; uniform float u_unit;
    float hash(float n){ return fract(sin(n*91.7)*43758.5453); }
    float n1(float x){ float i=floor(x),f=fract(x); return mix(hash(i),hash(i+1.),f*f*(3.-2.*f)); }
    void main(){
      float d=abs(v_v), u=v_look.x, keep=v_look.y, seed=v_look.z;
      float deep=texture(u_mass,gl_FragCoord.xy/u_px).r;
      float sunk=mix(1.-smoothstep(10.*u_unit,38.*u_unit,deep),1.,keep*(keep>1.5?.5:smoothstep(.42,.8,u)));
      if(u_cast.z>0.){
        float k=1.-clamp((d-v_r*.4)/(v_r*.6+u_cast.z),0.,1.);
        o=vec4(0.,0.,0.,k*k*.32*min(1.,.25+v_r*.12)*smoothstep(0.,.1,u)*smoothstep(1.,.86,u)*(1.-smoothstep(-6.,6.,deep)*(1.-min(keep,1.)*.4))); return;
      }
      float cov=clamp(v_r+.5-d,0.,1.)*min(1.,v_r*1.6)*sunk;
      float v=clamp(v_v/max(v_r,.001),-1.,1.);
      float cord=sin(v*5.+u*17.+seed*40.)*.34+sin(v*9.-u*31.+seed*11.)*.18;
      float w=clamp(v+cord*(1.-v*v)*smoothstep(3.,9.,v_r),-1.,1.);
      float z=sqrt(max(0.,1.-w*w)); vec3 n=vec3(v_side*w,z), r=vec3(2.*z*n.xy,2.*z*z-1.);
      float wob=.45+.75*n1(u*13.+seed*50.);
      float key=smoothstep(.80,.96,dot(r,normalize(vec3(-.52,-.7,.42))))*wob;
      float fill=smoothstep(.86,.99,dot(r,normalize(vec3(.8,.45,.2))));
      vec3 c=vec3(.012,.012,.016)+vec3(.80,.87,1.)*key*.6+vec3(.32,.42,.75)*fill*.3+vec3(.12,.14,.2)*pow(1.-z,2.5)*.5;
      c=mix(vec3(.012),c,smoothstep(.6,2.4,v_r));
      o=vec4(c,1.)*cov;
    }`;
    
    let st = null;
    
    function stage() {
      if (st && !st.gl.isContextLost()) return st;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
      if (!gl) throw new Error("no webgl2");
      if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("no float targets");
    
      const stream = (floats, stride, parts, usage = gl.DYNAMIC_DRAW) => {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, floats, usage);
        parts.forEach(([n, off], i) => {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4);
        });
        return { vao, buffer, data: floats };
      };
      const skin = stream(new Float32Array(MAX * F), F, [[2, 0], [4, 2], [4, 6]]);
      const paper = stream(new Float32Array(PAPER_MAX * PF), PF, [[2, 0], [4, 2], [4, 6], [2, 10]]);
      const [sx, sy] = SHEET;
      const sheet = stream(new Float32Array((sx + 1) * (sy + 1) * 4), 4, [[2, 0], [2, 2]]);
      const idx = new Uint16Array(sx * sy * 6);
      for (let y = 0, k = 0; y < sy; y++)
        for (let x = 0; x < sx; x++) {
          const a = y * (sx + 1) + x;
          const c = a + sx + 1;
          idx.set([a, c, a + 1, a + 1, c, c + 1], k);
          k += 6;
        }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const full = stream(new Float32Array([-1, -1, 3, -1, -1, 3]), 2, [[2, 0]], gl.STATIC_DRAW);
      const blot = stream(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2, [[2, 0]], gl.STATIC_DRAW);
      const blots = new Float32Array(400 * 3);
      const blotBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, blotBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, blots, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.bindVertexArray(null);
    
      const rimTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, rimTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, RAYS, 1, 0, gl.RED, gl.FLOAT, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      gl.enable(gl.BLEND);
      // software rasterisers (SwiftShader / llvmpipe) can't fill a full 1440x900 scene at 60fps;
      // render the live canvas at half backing resolution there (like v8 liveScale), real GPUs stay 1:1.
      let liveScale = 1;
      try {
        const info = gl.getExtension("WEBGL_debug_renderer_info");
        const rn = String((info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || "");
        if (/swiftshader|llvmpipe|software|angle \(google/i.test(rn)) liveScale = 0.35;
      } catch {}
      st = {
        canvas, gl, skin, paper, sheet, full, blot, blots, blotBuffer, rimTex, shots: {}, n: 0, pn: 0, bn: 0, soft: [], liveScale,
        use: {
          body: program(gl, FULL_VS, BODY_FS),
          limb: program(gl, SKIN_VS, LIMB_FS),
          blot: program(gl, BLOT_VS, BLOT_FS),
          mass: program(gl, FULL_VS, MASS_FS),
          page: program(gl, FULL_VS, PAGE_FS),
          sheet: program(gl, SHEET_VS, SHEET_FS),
          paper: program(gl, PAPER_VS, PAPER_FS),
          skin: program(gl, SKIN_VS, SKIN_FS),
        },
      };
      return st;
    }
    
    // existing stage without creating a new WebGL context (for cache invalidation)
    function existing() {
      return st;
    }
    
    function fit(s, { w, h, dpr, fboScale = 1 }) {
      const { gl, canvas } = s;
      const W = Math.max(1, Math.round(w * dpr * (s.liveScale || 1)));
      const H = Math.max(1, Math.round(h * dpr * (s.liveScale || 1)));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      // fboScale lets the runtime drop the mass/paper render targets under sustained low fps
      const scale = Math.min(1, Math.max(0.35, Number(fboScale) || 1));
      const mw = Math.max(1, Math.ceil(w * MASS_AT * scale));
      const mh = Math.max(1, Math.ceil(h * MASS_AT * scale));
      if (s.soft[0]?.w === mw && s.soft[0]?.h === mh) return;
      for (let i = 0; i < 2; i++) {
        const t = s.soft[i] || { tex: gl.createTexture(), fbo: gl.createFramebuffer() };
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, mw, mh, 0, gl.RGBA, gl.HALF_FLOAT, null);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
        t.w = mw;
        t.h = mh;
        s.soft[i] = t;
      }
      s.fboScale = scale;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    
    // ---- filling the buffers ----
    
    function clear(s) {
      s.n = s.pn = s.bn = 0;
    }
    
    const line = [];
    const point = (i, x, y, r) => {
      const q = (line[i] ||= [0, 0, 0]);
      q[0] = x;
      q[1] = y;
      q[2] = r;
    };
    
    function strip(s, m, seed, keep) {
      const { data } = s.skin;
      if (m < 2 || s.n + m * 2 + 2 >= MAX) return;
      for (let i = 0; i < m; i++) {
        const a = line[i ? i - 1 : 0];
        const b = line[i < m - 1 ? i + 1 : i];
        let dx = b[0] - a[0];
        let dy = b[1] - a[1];
        const e = Math.hypot(dx, dy) || 1;
        dx /= e;
        dy /= e;
        const q = line[i];
        const u = i / (m - 1);
        for (let k = i === 0 ? 0 : 1; k < (i === m - 1 ? 4 : 3); k++) {
          let o = s.n++ * F;
          data[o++] = q[0];
          data[o++] = q[1];
          data[o++] = -dy;
          data[o++] = dx;
          data[o++] = k === 0 || k === 1 ? -1 : 1;
          data[o++] = q[2];
          data[o++] = u;
          data[o++] = keep;
          data[o++] = seed;
          data[o] = 1;
        }
      }
    }
    
    function blob(s, x, y, r) {
      if (r < 0.5 || s.bn >= 400) return;
      s.blots.set([x, y, r], s.bn++ * 3);
    }
    
    // a scrap or a hole, as a small cloth. `at` says where a point of it is now
    const GX = 9;
    const GY = 5;
    const net = new Float32Array((GX + 1) * (GY + 1) * 3);
    function patch(s, g, kind, alpha, at) {
      const { data } = s.paper;
      if (s.pn + GX * GY * 6 >= PAPER_MAX) return;
      const pad = 15 * g.unit;
      for (let j = 0, k = 0; j <= GY; j++)
        for (let i = 0; i <= GX; i++, k += 3) {
          const r = at((i / GX * 2 - 1) * (g.hx + pad), (j / GY * 2 - 1) * (g.hy + pad));
          net[k] = r[0];
          net[k + 1] = r[1];
          net[k + 2] = r[2];
        }
      const vert = (i, j) => {
        const k = (j * (GX + 1) + i) * 3;
        const lx = (i / GX * 2 - 1) * (g.hx + pad);
        const ly = (j / GY * 2 - 1) * (g.hy + pad);
        let o = s.pn++ * PF;
        data[o++] = net[k];
        data[o++] = net[k + 1];
        data[o++] = lx;
        data[o++] = ly;
        data[o++] = g.hx;
        data[o++] = g.hy;
        data[o++] = g.x + lx;
        data[o++] = g.y + ly;
        data[o++] = g.seed;
        data[o++] = kind;
        data[o++] = net[k + 2];
        data[o] = alpha;
      };
      for (let j = 0; j < GY; j++)
        for (let i = 0; i < GX; i++) {
          vert(i, j);
          vert(i, j + 1);
          vert(i + 1, j);
          vert(i + 1, j);
          vert(i, j + 1);
          vert(i + 1, j + 1);
        }
    }
    
    function bend(s, w, h, move) {
      const { data } = s.sheet;
      const [sx, sy] = SHEET;
      for (let j = 0, k = 0; j <= sy; j++)
        for (let i = 0; i <= sx; i++, k += 4) {
          // past the screen on every side, so a jolt never shows what is behind the sheet
          const x = (w * i) / sx + (i === 0 ? -60 : i === sx ? 60 : 0);
          const y = (h * j) / sy + (j === 0 ? -60 : j === sy ? 60 : 0);
          const d = move(x, y);
          data[k] = x + d[0];
          data[k + 1] = y + d[1];
          data[k + 2] = x / w;
          data[k + 3] = y / h;
        }
    }
    
    // ---- one frame ----
    
    function paint(s, { w, h, unit, ox, oy, rim, rough, all, dark, light, plain, known, holes }) {
      const { gl, use, canvas } = s;
      const size = [w, h];
      const k = 0.085 / unit;
      gl.bindBuffer(gl.ARRAY_BUFFER, s.skin.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.skin.data, 0, s.n * F);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.blotBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.blots, 0, s.bn * 3);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, s.rimTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, RAYS, 1, gl.RED, gl.FLOAT, rim);
    
      // where the black is
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.soft[0].fbo);
      gl.viewport(0, 0, s.soft[0].w, s.soft[0].h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      // a limb crosses itself where it bends, so limbs take the most and not the sum
      gl.blendEquationSeparate(gl.FUNC_ADD, gl.MAX);
      use.body.use({ u_rim: s.rimTex, u_size: size, u_from: [ox, oy], u_k: k });
      gl.bindVertexArray(s.full.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      use.limb.use({ u_size: size, u_cast: [0, 0, 60 * unit], u_k: k });
      gl.bindVertexArray(s.skin.vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, s.n);
      if (s.bn) {
        use.blot.use({ u_size: size, u_k: k });
        gl.bindVertexArray(s.blot.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.bn);
      }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.soft[1].fbo);
      use.mass.use({ u_sum: s.soft[0].tex, u_size: size, u_k: k, u_rough: rough, u_all: all, u_unit: unit });
      gl.bindVertexArray(s.full.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
    
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (light) {
        use.sheet.use({ u_page: light, u_size: size });
        gl.bindVertexArray(s.sheet.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, s.sheet.buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.sheet.data);
        gl.drawElements(gl.TRIANGLES, SHEET[0] * SHEET[1] * 6, gl.UNSIGNED_SHORT, 0);
      }
      const scraps = (from, to) => {
        if (to <= from) return;
        use.paper.use({ u_light: light, u_dark: dark, u_size: size, u_unit: unit });
        gl.bindVertexArray(s.paper.vao);
        gl.drawArrays(gl.TRIANGLES, from, to - from);
      };
      if (s.pn) {
        gl.bindBuffer(gl.ARRAY_BUFFER, s.paper.buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.paper.data, 0, s.pn * PF);
      }
      scraps(0, holes);
      use.page.use({ u_page: dark || s.soft[1].tex, u_mass: s.soft[1].tex, u_size: size, u_plain: plain, u_known: dark ? known : 0, u_unit: unit });
      gl.bindVertexArray(s.full.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      scraps(holes, s.pn);
      gl.bindVertexArray(s.skin.vao);
      const px = [canvas.width, canvas.height];
      use.skin.use({ u_size: size, u_cast: [0, 5 * unit, 12 * unit], u_mass: s.soft[1].tex, u_px: px, u_unit: unit });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, s.n);
      use.skin.use({ u_size: size, u_cast: [0, 0, 0], u_mass: s.soft[1].tex, u_px: px, u_unit: unit });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, s.n);
    }
    
    __exports.F = F;
    __exports.MAX = MAX;
    __exports.RAYS = RAYS;
    __exports.MASS_AT = MASS_AT;
    __exports.stage = stage;
    __exports.existing = existing;
    __exports.fit = fit;
    __exports.clear = clear;
    __exports.point = point;
    __exports.strip = strip;
    __exports.blob = blob;
    __exports.patch = patch;
    __exports.bend = bend;
    __exports.paint = paint;
  },
  "core/venom.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Adapted for venom-theme-fx: adapter view keys, FlowField snapshot capture, view-aware prey,
    // beforePlay/afterPlay hooks, bounded capture wait, runtime slow-frame FBO scaling and invalidation.
    
    const { clamp, lerp, noise } = __require("core/gl.js");
    const { capturePage, captureStats, captureSupported, resetCaptureCache, warmCapture } = __require("core/capture.js");
    const { rng } = __require("core/rng.js");
    const { getAdapter, ground, isDark, origin, pressHit, seenButton, speed } = __require("core/page.js");
    const { pieces } = __require("core/words.js");
    const { RAYS, bend, blob, clear, existing, fit, paint, patch, point, stage, strip } = __require("core/venom-gl.js");
    // a creature that lives in the toggle and wants what is on the page.
    // it strikes at real words and pictures, tears them off like paper and eats them. the dark page is what was underneath
    // - what happens when is one clock (me.T), so it can be turned round at any moment and gives everything back
    // - how it moves is simulated on top of that clock: limbs are ropes with weight, and they get thrown about
    // - one canvas, nothing else moves in the browser, so it keeps up with a 120hz screen
    
    const TAU = Math.PI * 2;
    let ink = [0.03, 0.03, 0.035];
    const WAKE = 0.045;
    // how fast the story runs. the limbs keep more of their own speed, so it takes its time but still snaps
    const TEMPO = 0.5;
    const SNAP = 0.78;
    
    // ---- pictures of the page in both themes, taken when nothing is happening ----
    
    const view = () => {
      const a = getAdapter();
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      const q = (a && typeof a.quality === "function" && a.quality()) || {};
      const dprCap = Number(q.dprCap) || 2;
      const areaCap = Number(q.areaCap) || 8_000_000;
      const areaDpr = Math.sqrt(areaCap / Math.max(1, w * h));
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap, areaDpr);
      let key = `${location.pathname}|${w}|${h}|${Math.round(window.scrollY)}`;
      if (a && a.capture && typeof a.capture.viewKey === "function") key = a.capture.viewKey(key);
      return {
        w, h, dpr, key,
        fboScale: Number(q.fboScale) || 1,
        maxPieces: Number(q.maxPieces) || (w < 640 ? 9 : 13),
      };
    };
    const unitOf = (v) => clamp(Math.min(v.h, v.w * 1.25) / 900, 0.55, 1.35);
    
    let shooting = null;
    const hasTextures = () => {
      const v = view();
      const s = existing();
      const ok = (x) => !!(x && x.key === v.key && x.valid !== false && x.tex);
      return !!(s && ok(s.shots[false]) && ok(s.shots[true]));
    };
    
    // Cheap 64x40 downsample check so a transitional/empty snapshot (solid ground, opacity 0 content,
    // pre-paint foreignObject) is never stored as a cached texture and never painted over the page.
    function textureContentOk(pic) {
      try {
        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 40;
        const g = c.getContext("2d", { willReadFrequently: true });
        if (!g) return { ok: true };
        g.drawImage(pic, 0, 0, 64, 40);
        const d = g.getImageData(0, 0, 64, 40).data;
        const n = 64 * 40;
        const counts = new Uint16Array(4096);
        for (let i = 0; i < d.length; i += 4) {
          const key = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
          counts[key]++;
        }
        let distinct = 0;
        let dom = 0;
        let domKey = 0;
        for (let k = 0; k < 4096; k++) {
          const cnt = counts[k];
          if (!cnt) continue;
          distinct++;
          if (cnt > dom) {
            dom = cnt;
            domKey = k;
          }
        }
        const dr = ((domKey >> 8) & 15) * 16 + 8;
        const dg = ((domKey >> 4) & 15) * 16 + 8;
        const db = (domKey & 15) * 16 + 8;
        const domL = 0.299 * dr + 0.587 * dg + 0.114 * db;
        let far = 0;
        let minL = 255;
        let maxL = 0;
        for (let i = 0; i < d.length; i += 4) {
          const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (l < minL) minL = l;
          if (l > maxL) maxL = l;
          if (Math.abs(l - domL) > 22) far++;
        }
        const domRatio = dom / n;
        const farRatio = far / n;
        const ok = distinct >= 8 && domRatio <= 0.985 && farRatio >= 0.012 && maxL - minL >= 22;
        return { ok, distinct, domRatio: +domRatio.toFixed(4), farRatio: +farRatio.toFixed(4), range: Math.round(maxL - minL) };
      } catch {
        return { ok: true };
      }
    }
    async function shoot(dark, v = view(), force = false) {
      const s = stage();
      const cached = s.shots[dark];
      // Never overwrite the shared GL texture while an animation is using it: the running frame
      // holds a reference to s.shots[dark].tex, so a mid-flight texImage2D makes it flash blank.
      if (now) return cached?.key === v.key ? cached.tex : null;
      if (!force && cached?.key === v.key && cached.valid !== false) return cached.tex;
      let pic = await capturePage(v.dpr, dark);
      let verdict = textureContentOk(pic);
      if (!verdict.ok) {
        // let a transient view/opacity transition settle, then re-capture exactly once
        try {
          await new Promise((r) => requestAnimationFrame(() => r()));
        } catch {}
        pic = await capturePage(v.dpr, dark);
        verdict = textureContentOk(pic);
      }
      if (!verdict.ok) {
        if (s.shots[dark]?.key === v.key) s.shots[dark] = null;
        try {
          console.info("[venom-theme-fx] discarded invalid empty capture", dark ? "dark" : "light", verdict);
        } catch {}
        return null;
      }
      const { gl } = s;
      const tex = s.shots[dark]?.tex || gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      s.shots[dark] = { tex, key: v.key, valid: true };
      return tex;
    }
    const prey = (v) => {
      const s = stage();
      const a = getAdapter();
      if (s.prey?.key !== v.key) {
        const visible = a && a.capture && typeof a.capture.visible === "function" ? a.capture.visible : undefined;
        const loose = a && a.capture && typeof a.capture.loose === "function" ? a.capture.loose : undefined;
        const max = v.maxPieces || (v.w < 640 ? 9 : 13);
        s.prey = { key: v.key, list: pieces({ w: v.w, h: v.h, unit: unitOf(v), avoid: seenButton(), max, visible, loose }) };
      }
      return s.prey.list;
    };
    // Compile every shader pipeline / allocate the render targets while the page is idle, so the
    // first real frame after a click is not a 1 s driver compile stall (SwiftShader especially).
    function prime() {
      if (now) return;
      try {
        const s = stage();
        const v = view();
        const hasShots = !!(s.shots[false]?.key === v.key && s.shots[true]?.key === v.key);
        const token = `${v.key}|${hasShots ? "shots" : "bare"}`;
        if (s.primed === token) return;
        fit(s, v);
        const unit = unitOf(v);
        const ox = v.w - 48;
        const oy = v.h - 32;
        const list = [{ x: v.w * 0.4, y: v.h * 0.42, hx: 110 * unit, hy: 42 * unit }];
        const body = plan({ ...v, ox, oy, unit, list });
        const me = {
          ...v, body, ox, oy, unit, toDark: true, flip: null, peek: false, sec: 0, T: toDark0(body),
          pace: 1, dir: 1, stop: 0, stops: new Set(), last: null, known: 0, whole: false,
          light: s.shots[false]?.key === v.key ? s.shots[false].tex : null,
          done: null, promise: null, raf: 0, grown: 0, R: 0, slow: 0, dropped: false, frames: 0, elapsed: 0,
        };
        // step the simulation across the whole story so every program (arms, paper, holes, blot) is drawn once
        const step = 0.0042 * SNAP;
        for (let target = 0.04; target < body.D; target += 0.08) {
          const n = Math.max(1, Math.round(0.08 / step));
          for (let i = 0; i < n; i++) move(me, step);
          draw(s, me);
        }
        s.gl.finish();
        s.primed = token;
      } catch (e) {
        try { console.warn("[venom] prime failed", e); } catch {}
      }
    }
    const toDark0 = (body) => 0.012;
    
    // One-time silent rehearsal once both textures exist: the first real play in a fresh page pays a
    // ~0.8 s SwiftShader/compositor pipeline warm-up on its 4th frame (JS stays idle; GPU process
    // compiles). Running a hidden 8-frame dry run at idle moves that cost off the click.
    let rehearsal = null;
    function stopRehearsal() {
      if (!rehearsal) return;
      const r = rehearsal;
      rehearsal = null;
      try { stage().rehearsed = r.me.frames; } catch {}
      cancelAnimationFrame(r.me.raf);
      try {
        const ad = getAdapter();
        if (ad && typeof ad.afterPlay === "function") ad.afterPlay();
      } catch {}
      if (!now) park(r.canvas, r.me.w, r.me.h);
    }
    function rehearse() {
      if (rehearsal || now) return;
      // Sky runs a visible animated WebGL background: a hidden dry-run would pause/resume it.
      if (document.body && document.body.classList.contains("in-sky-view")) return;
      const s = stage();
      const v = view();
      if (!(s.shots[false]?.key === v.key && s.shots[true]?.key === v.key)) return;
      try {
        const unit = unitOf(v);
        const ox = v.w - 48;
        const oy = v.h - 32;
        const body = plan({ ...v, ox, oy, unit, list: prey(v) });
        const me = {
          ...v, body, ox, oy, unit, toDark: true, flip: null, peek: false, sec: 0, T: toDark0(body),
          pace: 1, dir: 1, stop: 0, stops: new Set(), last: null, known: 0, whole: true,
          light: s.shots[false].tex, done: null, promise: null, raf: 0, grown: 0, R: 0,
          slow: 0, dropped: false, frames: 0, elapsed: 0, started: performance.now(),
        };
        const { canvas } = s;
        const prevStyle = canvas.getAttribute("style") || "";
        const ad = getAdapter();
        try { if (ad && typeof ad.beforePlay === "function") ad.beforePlay(); } catch {}
        rehearsal = { me, prevStyle, canvas };
        canvas.style.cssText = `position:fixed;left:0;top:0;width:${v.w}px;height:${v.h}px;z-index:2147483000;pointer-events:none;opacity:0.01;background:transparent`;
        if (!canvas.isConnected) document.body.append(canvas);
        let last = performance.now();
        const step = (t) => {
          if (!rehearsal || rehearsal.me !== me) return;
          if (now) return stopRehearsal();
          const dt = clamp((t - last) / 1000, 0.001, 0.34);
          last = t;
          me.frames += 1;
          me.last = t;
          const n = Math.max(1, Math.round(dt / 0.0042));
          for (let i = 0; i < n; i++) move(me, (dt / n) * SNAP * speed());
          try { draw(s, me); } catch {}
          if (me.frames >= 9 || me.T >= body.D * 0.6) return stopRehearsal();
          me.raf = requestAnimationFrame(step);
        };
        me.raf = requestAnimationFrame(step);
      } catch (e) {
        rehearsal = null;
      }
    }
    
    const ready = () => {
      if (now) return Promise.resolve(false);
      if (hasTextures()) {
        if (!now && !rehearsal) {
          try { prey(view()); prime(); rehearse(); } catch {}
        }
        return Promise.resolve(true);
      }
      shooting ||= (async () => {
        const started = performance.now();
        let shotIndex = 0;
        ink = ground(true).rgb;
        // Capture both themes against the same view snapshot. Running them in parallel overlaps the
        // expensive SVG decode/draw; each side is stored under that exact view key.
        for (let attempt = 0; attempt < 2; attempt++) {
          const v = view();
          const s = stage();
          const sides = [false, true].filter((d) => !(s.shots[d]?.key === v.key && s.shots[d].valid !== false));
          if (!sides.length) break;
          // Sequential: overlapping two multi-megabyte SVG decodes only contends with the same main/GPU
          // thread (and makes the second capture wait behind the first's serialize/decode anyway).
          let invalid = false;
          for (const d of sides) {
            const tex = await shoot(d, v);
            if (tex === null) invalid = true;
            if (!shotIndex++ && !captureStats.firstMs) captureStats.firstMs = captureStats.lastMs;
          }
          // shoot() already retried once on invalid content; do not loop-capture invalid empty frames.
          if (hasTextures() || invalid) break;
        }
        if (!hasTextures()) throw new Error("page textures do not match the current view");
        captureStats.prewarmMs = Math.round(performance.now() - started);
        prey(view());
        prime();
        rehearse();
        return true;
      })()
        .finally(() => (shooting = null));
      return shooting;
    };
    let timer = 0;
    const soon = (ms = 250) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (now || document.hidden) return;
        const run = () => {
          if (now) return;
          ready().catch(() => {});
        };
        if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1200 });
        else run();
      }, ms);
    };
    
    // ---- what is going to happen ----
    
    // a shove: there in two or three frames, too far, then back
    const shove = (x, tau = 0.042, w = 40) => (x <= 0 ? 0 : 1 - Math.exp(-x / tau) * Math.cos(x * w));
    const ring = (x, tau, w) => (x <= 0 ? 0 : Math.exp(-x / tau) * Math.sin(x * w));
    
    function plan({ w, h, ox, oy, unit, list }) {
      const r = rng(7717);
      const far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
      // roughly near to far, but it is an animal and not a sweep
      const order = list
        .map((p) => ({ ...p, d: Math.hypot(p.x - ox, p.y - oy) }))
        .sort((a, b) => a.d - b.d)
        .map((p, i) => ({ ...p, rank: i + (r() - 0.5) * 5 }))
        .sort((a, b) => a.rank - b.rank);
      let t = 0.05;
      const grabs = order.map((p, i) => {
        // two or three go together, then a beat
        t += i % 3 === 0 ? 0.05 + 0.025 * r() : 0.01 + 0.012 * r();
        const t0 = i === 0 ? 0.04 : t;
        const th = t0 + 0.055 + (p.d / far) * 0.06;
        const tr = th + 0.055 + 0.06 * r();
        const te = tr + 0.15 + (p.d / far) * 0.1;
        const a = Math.atan2(p.y - oy, p.x - ox);
        return {
          ...p, unit, a, t0, th, tr, te,
          seed: r(),
          side: r() > 0.5 ? 1 : -1,
          arc: 0.1 + 0.2 * r(),
          spin: (r() - 0.5) * 1.9,
          gx: -Math.cos(a) * p.hx * 0.3,
          gy: -Math.sin(a) * p.hy * 0.3,
          pull: (16 + 16 * r()) * unit,
          fat: (9 + 7 * r()) * unit,
          wet: Array.from({ length: 9 }, () => ({ a: a + (r() - 0.5) * 2.6, d: (26 + 105 * r() ** 1.6) * unit, r: (1.6 + 7.5 * r() ** 2.4) * unit })),
          claws: Array.from({ length: 9 }, (_, k) => ({ a: (k / 9) * TAU + (r() - 0.5) * 1.3, len: 0.3 + 1.05 * r() ** 1.4, curl: (r() - 0.5) * 4.4, fat: (1.6 + 4.2 * r() ** 1.6) * unit, seed: r() })),
          // the hole goes on bleeding once the scrap is gone, in jerks
          gush: [0, 0.1 + 0.05 * r(), 0.2 + 0.08 * r(), 0.32 + 0.08 * r()],
          size: (0.75 + 0.5 * r()) * Math.min(270 * unit, far * 0.3),
          rope: null,
        };
      });
      const last = grabs.length ? Math.max(...grabs.map((g) => g.te)) : 0.55;
      const D = last + (grabs.length ? 0.05 : 0.4);
    
      // the body only grows in lunges. every scrap it swallows is another one, thrown towards the next thing it wants
      const lunges = [
        { t: 0, by: 40 * unit, a: 0, wide: 9 },
        { t: 0.055, by: 46 * unit, a: Math.PI * 0.8, wide: 2.2 },
        { t: 0.1, by: 60 * unit, a: Math.PI * 0.62, wide: 1.1 },
      ];
      const fed = [...grabs].sort((p, q) => p.te - q.te);
      fed.forEach((g, i) => {
        const next = fed[(i + 4) % fed.length];
        lunges.push({ t: g.te - 0.012, by: far * 0.055, a: next.a + (r() - 0.5) * 0.5, wide: 0.5 + 0.5 * r() });
        lunges.push({ t: g.te - 0.012, by: far * 0.022, a: 0, wide: 9 });
      });
      [0.25, 0.13, 0.05].forEach((back, i) => lunges.push({ t: D - back, by: far * (0.13 + 0.06 * i), a: 0, wide: 9 }, { t: D - back + 0.03, by: far * 0.14, a: Math.PI * (0.55 + 0.3 * r()), wide: 0.6 }));
    
      const limbs = [];
      const N = 30;
      for (let i = 0; i < N; i++) {
        const big = i % 2 === 0;
        limbs.push(limb(r, ((i + (r() - 0.5) * 1.1) / N) * TAU, { len: (big ? 220 + 300 * r() ** 1.5 : 110 + 190 * r()) * unit, fat: (big ? 14 + 13 * r() ** 1.5 : 6 + 6 * r()) * unit, nodes: big ? 13 : 9, unit }));
      }
      // and a few that crawl out of every hole
      for (const g of grabs) for (let i = 0; i < 5; i++) limbs.push({ ...limb(r, g.a + ((i + r() * 0.8) / 5) * TAU, { len: (90 + 170 * r()) * unit, fat: (6 + 8 * r()) * unit, nodes: 10, unit }), from: g });
      const dirs = Array.from({ length: RAYS }, (_, i) => ({ a: (i / RAYS) * TAU, c: Math.cos((i / RAYS) * TAU), s: Math.sin((i / RAYS) * TAU) }));
      for (const l of lunges) l.at = dirs.map((q) => (l.wide > 5 ? 1 : Math.exp(-((Math.atan2(Math.sin(q.a - l.a), Math.cos(q.a - l.a)) / l.wide) ** 2))));
      // the hits you feel
      const knocks = grabs.flatMap((g) => [{ t: g.th, a: g.a, by: 3.2 * unit }, { t: g.tr, a: g.a + Math.PI, by: 5 * unit }]);
      const stops = grabs.filter((_, i) => i % 4 === 1).map((g) => g.th + 0.004);
      return { D, far, grabs, lunges, limbs, dirs, knocks, stops, rim: new Float32Array(RAYS) };
    }
    
    function limb(r, a, o) {
      const l = {
        a: ((a % TAU) + TAU) % TAU, len: o.len, fat: o.fat, n: o.nodes,
        lean: (r() - 0.5) * 1.5, bend: (r() - 0.5) * 3, hook: (r() - 0.5) * 4, kink: 0.5 + 0.9 * r(),
        beat: 2.2 + 2.6 * r(), seed: r() * 90, stiff: 0.5 + 0.6 * r(),
        p: new Float32Array(o.nodes * 2), v: new Float32Array(o.nodes * 2), born: false, kids: [],
      };
      const many = o.fat > 9 * o.unit ? 2 : r() < 0.5 ? 1 : 0;
      for (let k = 0; k < many; k++)
        l.kids.push({ at: Math.round(o.nodes * (0.25 + 0.4 * r())), side: k ? -1 : 1, open: 0.5 + 0.8 * r(), n: 7, len: o.len * (0.25 + 0.4 * r()), fat: o.fat * (0.2 + 0.16 * r()), bend: (r() - 0.5) * 4, hook: 0, kink: 0.6, stiff: 0.5, seed: r() * 90, p: new Float32Array(14), v: new Float32Array(14), born: false });
      return l;
    }
    
    // where a tip is, at any time. the strike gets faster until it hits, the tear sticks and slips, the haul is a yank
    const tipAt = (me, g, t, out) => {
      const tx = g.x + g.gx;
      const ty = g.y + g.gy;
      const bx = Math.cos(g.a);
      const by = Math.sin(g.a);
      if (t <= g.th) {
        const u = clamp((t - g.t0) / (g.th - g.t0)) ** 1.5;
        const side = Math.sin(u * Math.PI) * g.arc * 0.5 * g.side * g.d;
        out[0] = lerp(me.ox, tx, u) - by * side;
        out[1] = lerp(me.oy, ty, u) + bx * side;
      } else if (t <= g.tr) {
        const u = (t - g.th) / (g.tr - g.th);
        const slip = (Math.floor(u * 3) + clamp((u * 3 % 1) * 4)) / 4 + 0.25 * u;
        const e = g.pull * slip + ring(t - g.th, 0.02, 120) * 5 * g.unit;
        out[0] = tx - bx * e;
        out[1] = ty - by * e;
      } else {
        const u = clamp((t - g.tr) / (g.te - g.tr));
        const k = u ** 1.7;
        const side = Math.sin(Math.min(1, u * 1.05) * Math.PI) * g.arc * -g.side * g.d * 0.8;
        out[0] = lerp(tx - bx * g.pull, me.ox, k) - by * side;
        out[1] = lerp(ty - by * g.pull, me.oy, k) + bx * side;
      }
      return out;
    };
    
    // ---- one life of it ----
    
    let now = null;
    let pendingPlayToken = 0;
    let weakRuns = 0;
    let degraded = false;
    
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    
    function begin({ origin, toDark, flip, peek }) {
      if (now) return now.promise;
      const s = stage();
      const a = getAdapter();
      const v = view();
      const shots = [s.shots[false], s.shots[true]].map((x) => (x?.key === v.key ? x.tex : null));
      const light = shots[0] || null;
      const whole = !!(shots[0] && shots[1]);
      // Never cover the real page with a bare/solid texture: both sides of the CURRENT view must exist.
      if (!whole) throw new Error("page textures are not ready for the current view");
      stopRehearsal();
      const [ox, oy] = origin;
      const unit = unitOf(v);
      fit(s, v);
      const { canvas } = s;
      try {
        if (a && typeof a.beforePlay === "function") a.beforePlay();
      } catch {}
      try {
        canvas.style.cssText = `position:fixed;left:0;top:0;width:${v.w}px;height:${v.h}px;z-index:2147483000;pointer-events:none;background:transparent`;
        canvas.dataset.themeFx = "";
        canvas.removeAttribute("aria-hidden");
        if (!canvas.isConnected) document.body.append(canvas);
    
        const body = plan({ ...v, ox, oy, unit, list: light ? prey(v) : [] });
        // the clock runs from nothing (0) to everything (D). going to light it runs back
        const me = {
          ...v, body, ox, oy, unit, toDark, flip, peek, sec: 0, T: toDark ? 0.012 : body.D - 0.05,
          pace: 1, dir: toDark ? 1 : -1, stop: 0, stops: new Set(), last: null, known: 0, whole,
          light, done: null, promise: null, raf: 0, grown: 0, R: 0,
          slow: 0, dropped: false, frames: 0, elapsed: 0, started: performance.now(),
        };
        now = me;
        me.promise = new Promise((r) => (me.done = r));
        const loop = (t) => {
          me.raf = 0;
          if (now !== me) return;
          try {
            if (frame(s, me, t)) me.raf = requestAnimationFrame(loop);
          } catch (e) {
            console.warn("[theme-fx]", e);
            finish(me, true);
          }
        };
        loop(performance.now());
        return me.promise;
      } catch (e) {
        try {
          park(canvas, v.w, v.h);
        } catch {}
        try {
          if (a && typeof a.afterPlay === "function") a.afterPlay();
        } catch {}
        throw e;
      }
    }
    
    function park(canvas, w, h) {
      // keep the WebGL canvas layer mounted (opacity 0, no pointer events) so the next click doesn't pay
      // a fresh compositor-layer creation (~300 ms in software rendering) before its first rAF.
      const vw = w || window.innerWidth;
      const vh = h || window.innerHeight;
      canvas.style.cssText = `position:fixed;left:0;top:0;width:${vw}px;height:${vh}px;z-index:2147483000;pointer-events:none;opacity:0;background:transparent`;
      delete canvas.dataset.themeFx;
      canvas.setAttribute("aria-hidden", "true");
      if (!canvas.isConnected) document.body.append(canvas);
    }
    
    function finish(me, arrived) {
      if (now !== me) return;
      now = null;
      cancelAnimationFrame(me.raf);
      const { canvas } = stage();
      const a = getAdapter();
      // quality bookkeeping: sustained very low fps across runs turns the effect off for the session
      if (!me.peek && me.frames >= 12) {
        const avg = me.elapsed / me.frames;
        if (avg > 0.16) weakRuns += 1;
        else weakRuns = 0;
        if (weakRuns >= 3) degraded = true;
      }
      const after = () => {
        try {
          if (a && typeof a.afterPlay === "function") a.afterPlay();
        } catch {}
      };
      if (arrived) {
        // The final full-coverage frame has already been drawn; switch the real DOM and hide the
        // overlay synchronously in the same task, before the browser composites anything, so the
        // next painted frame is pure new-theme DOM with zero leftover corner scraps.
        const still = document.createElement("style");
        still.textContent = "*,*::before,*::after{transition:none!important}";
        document.head.append(still);
        try {
          me.flip && me.flip();
        } catch (e) {
          console.warn("[theme-fx]", e);
        }
        after();
        void document.documentElement.offsetWidth;
        if (!now) park(canvas, me.w, me.h);
        still.remove();
      } else {
        park(canvas, me.w, me.h);
        after();
      }
      try {
        const st = stage();
        st.prey = null;
      } catch {}
      me.done?.();
      soon(300);
    }
    
    function frame(s, me, t) {
      // real time, always. if the machine is late the creature is further on, not slower
      const raw = me.last === null ? 0.008 : (t - me.last) / 1000;
      const dt = clamp(raw, 0.001, 0.34);
      me.last = t;
      me.frames += 1;
      me.elapsed += raw;
      // performance adaptation: sustained slow frames drop the FBO (mass/paper) resolution
      if (!me.peek) {
        if (raw > 0.036) me.slow += 1;
        else if (me.slow > 0) me.slow -= 1;
        if (me.slow >= 30 && me.fboScale > 0.5) {
          me.fboScale = Math.max(0.5, me.fboScale * 0.72);
          fit(s, { w: me.w, h: me.h, dpr: me.dpr, fboScale: me.fboScale });
          me.slow = 0;
          me.dropped = true;
        }
      }
      const { D } = me.body;
      const steps = Math.max(1, Math.round(dt / 0.0042));
      for (let i = 0; i < steps; i++) move(me, (dt / steps) * SNAP * speed());
      if (!me.peek) {
        if (me.T >= D && me.dir > 0) {
          me.T = D;
          draw(s, me);
          return void finish(me, me.toDark);
        }
        if (me.T <= 0.004 && me.dir < 0) {
          me.T = 0;
          draw(s, me);
          return void finish(me, !me.toDark);
        }
      } else if (me.dir < 0 && me.T <= 0.004) {
        me.T = 0;
        draw(s, me);
        return void finish(me, false);
      }
      draw(s, me);
      return true;
    }
    
    const tip = [0, 0];
    function move(me, dt) {
      const { body, unit, ox, oy } = me;
      const { D, grabs, lunges, limbs, rim, dirs, stops } = body;
      me.sec += dt;
      me.pace += ((me.dir > 0 ? 0.88 : -1) - me.pace) * (1 - Math.exp(-dt / (me.sec < 0.02 ? 0.001 : 0.035)));
      let step = (me.pace * dt * TEMPO) / SNAP;
      // a hit stops the world for two frames
      if (me.stop > 0) {
        me.stop -= dt;
        step *= 0.12;
      }
      const was = me.T;
      me.T = clamp(me.T + step, 0, D);
      if (me.peek && me.dir > 0) me.T = Math.min(me.T, WAKE);
      for (const x of stops) if (was < x !== me.T < x && !me.stops.has(x)) (me.stop = 0.02), me.stops.add(x);
    
      const T = me.T;
      const live = lunges.filter((l) => T > l.t);
      let mean = 0;
      for (let i = 0; i < RAYS; i++) {
        const q = dirs[i];
        let d = 0;
        for (const l of live) d += l.by * l.at[i] * shove(T - l.t);
        // it never holds still
        d *= 1 + (noise(q.c * 1.8 + 9 + me.sec * 2.4, q.s * 1.8 + 5) - 0.5) * 0.34;
        rim[i] = d;
        mean += d / RAYS;
      }
      const kick = mean - me.R;
      me.R = mean;
    
      const size = clamp(mean / (300 * unit), 0, 1) ** 0.62;
      for (const l of limbs) {
        let x, y, k;
        if (l.from) {
          const g = l.from;
          const R = bleed(g, T, D);
          k = clamp(R / (90 * unit), 0, 1);
          x = g.x + Math.cos(l.a) * R * 0.8;
          y = g.y + Math.sin(l.a) * R * 0.8;
        } else {
          const i = Math.floor((l.a / TAU) * RAYS) % RAYS;
          k = size;
          x = ox + dirs[i].c * rim[i];
          y = oy + dirs[i].s * rim[i];
        }
        if (k < 0.04) {
          l.born = false;
          continue;
        }
        // twitches: mostly it hangs there, then it whips
        const n = noise(me.sec * l.beat + l.seed, l.seed) - 0.5;
        l.dir = l.a + l.lean * 0.5 + n * Math.abs(n) * 9;
        const jolt = Math.abs(kick) > 3 * unit ? kick * 30 : 0;
        chain(l, dt, x, y, l.dir, (l.len * k) / (l.n - 1), k, jolt);
        for (const c of l.kids) {
          const i = c.at * 2;
          const h = Math.atan2(l.p[i + 1] - l.p[i - 1], l.p[i] - l.p[i - 2]);
          chain(c, dt, l.p[i], l.p[i + 1], h + c.side * c.open + (noise(me.sec * 4 + c.seed, 3) - 0.5) * 1.6, (c.len * k) / (c.n - 1), k, 0);
        }
      }
      for (const g of grabs) rope(me, g, dt);
    }
    
    const bleed = (g, T, D) => {
      if (T <= g.tr) return 0;
      let k = 0;
      for (const x of g.gush) k += 0.13 * shove(T - g.tr - x, 0.03, 34);
      return g.size * (k + 0.75 * clamp((T - g.tr) / (D - g.tr)) ** 1.8);
    };
    
    // joints with weight, on springs that want a crooked shape. loose enough to be thrown
    function chain(l, dt, x, y, dir, seg, k, jolt) {
      const { p, v, n } = l;
      const mx = x - p[0];
      const my = y - p[1];
      const swell = l.born ? k / l.k : 1;
      l.k = k;
      p[0] = x;
      p[1] = y;
      let rx = x;
      let ry = y;
      for (let j = 1; j < n; j++) {
        const s = j / (n - 1);
        const h = dir + l.bend * s * s * 0.7 + l.hook * s * s * s * 0.5 + (noise(j * 1.7 + l.seed, 7) - 0.5) * 2 * l.kink;
        rx += Math.cos(h) * seg;
        ry += Math.sin(h) * seg;
        const i = j * 2;
        if (!l.born) {
          p[i] = rx;
          p[i + 1] = ry;
          v[i] = v[i + 1] = 0;
          continue;
        }
        const stiff = lerp(1300, 190, Math.sqrt(s)) * l.stiff;
        const damp = 2 * 0.3 * Math.sqrt(stiff);
        const ride = 1 - 0.3 * s * k;
        p[i] = x + (p[i] + mx * ride - x) * swell;
        p[i + 1] = y + (p[i + 1] + my * ride - y) * swell;
        const throw_ = jolt * (noise(j + l.seed, l.k * 40) - 0.5) * s;
        v[i] += ((rx - p[i]) * stiff - v[i] * damp) * dt - Math.sin(h) * throw_;
        v[i + 1] += ((ry - p[i + 1]) * stiff - v[i + 1] * damp) * dt + Math.cos(h) * throw_;
        p[i] += v[i] * dt;
        p[i + 1] += v[i + 1] * dt;
        const dx = p[i] - p[i - 2];
        const dy = p[i + 1] - p[i - 1];
        const e = Math.hypot(dx, dy) || 1e-3;
        const ok = clamp(e, seg * 0.7, seg * 1.45);
        if (ok !== e) {
          p[i] = p[i - 2] + (dx / e) * ok;
          p[i + 1] = p[i - 1] + (dy / e) * ok;
        }
      }
      l.born = true;
    }
    
    // the arm that has hold of something: a rope between the mouth and the tip. slack when thrown, a bar when it pulls
    const JOINTS = 17;
    function rope(me, g, dt) {
      const T = me.T;
      if (T <= g.t0 || T >= g.te + 0.05) {
        g.rope = null;
        return;
      }
      tipAt(me, g, T, tip);
      const [x, y] = tip;
      const { unit } = me;
      const from = g.a + g.side * (0.25 + g.arc * 2);
      const out = Math.min(me.R * 0.62, Math.hypot(x - me.ox, y - me.oy) * 0.5);
      const ox = me.ox + Math.cos(from) * out;
      const oy = me.oy + Math.sin(from) * out;
      const dx = x - ox;
      const dy = y - oy;
      const d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d;
      const ny = dx / d;
      const taut = T > g.th && T < g.tr ? 1 : T >= g.tr ? 0.25 : 0;
      const curl = (1 - taut) * d * g.arc * 0.55 * g.side * (T < g.th ? 1 : -1.3);
      const hum = ring(T - g.th, 0.05, 190) * 11 * unit + ring(T - g.tr, 0.07, 90) * 30 * unit;
      const fresh = !g.rope;
      g.rope ||= { p: new Float32Array(JOINTS * 2), v: new Float32Array(JOINTS * 2) };
      const { p, v } = g.rope;
      for (let j = 0; j < JOINTS; j++) {
        const s = j / (JOINTS - 1);
        const b = Math.sin(s * Math.PI);
        const w = (noise(s * 5 + g.seed * 50, me.sec * 3) - 0.5) * 2 * Math.min(d * 0.16, 50 * unit) * b * (1 - taut * 0.72);
        const off = curl * b * (0.6 + 0.8 * s) + w + hum * Math.sin(s * TAU);
        const rx = ox + dx * s + nx * off;
        const ry = oy + dy * s + ny * off;
        const i = j * 2;
        if (fresh || j === 0 || j === JOINTS - 1) {
          p[i] = rx;
          p[i + 1] = ry;
          v[i] = v[i + 1] = 0;
          continue;
        }
        const k = lerp(2600, 14000, taut);
        const damp = 2 * 0.34 * Math.sqrt(k);
        v[i] += ((rx - p[i]) * k - v[i] * damp) * dt;
        v[i + 1] += ((ry - p[i + 1]) * k - v[i + 1] * damp) * dt;
        p[i] += v[i] * dt;
        p[i + 1] += v[i + 1] * dt;
      }
    }
    
    // ---- turning that into shapes ----
    
    // knots: a limb is never an even taper
    const knot = (u, seed) => 0.72 + 0.62 * noise(u * 7 + seed, seed * 3.1) + 0.25 * noise(u * 19 + seed, 4);
    
    function curve(s, p, n, sub, shape, seed, keep, lead) {
      let m = 0;
      const all = (n - 1) * sub + (lead ? 4 : 0);
      if (lead)
        for (let i = 0; i < 4; i++, m++) point(m, p[0] - lead[0] * (1 - i / 4), p[1] - lead[1] * (1 - i / 4), shape(m / all));
      for (let j = 0; j < n - 1; j++) {
        const a = Math.max(0, j - 1) * 2;
        const b = j * 2;
        const c = (j + 1) * 2;
        const d = Math.min(n - 1, j + 2) * 2;
        for (let k = 0; k < sub; k++, m++) {
          const t = k / sub;
          const t2 = t * t;
          const t3 = t2 * t;
          const w0 = -0.5 * t3 + t2 - 0.5 * t;
          const w1 = 1.5 * t3 - 2.5 * t2 + 1;
          const w2 = -1.5 * t3 + 2 * t2 + 0.5 * t;
          const w3 = 0.5 * t3 - 0.5 * t2;
          point(m, p[a] * w0 + p[b] * w1 + p[c] * w2 + p[d] * w3, p[a + 1] * w0 + p[b + 1] * w1 + p[c + 1] * w2 + p[d + 1] * w3, shape(m / all));
        }
      }
      point(m, p[(n - 1) * 2], p[(n - 1) * 2 + 1], shape(1));
      strip(s, m + 1, seed, keep);
    }
    
    // where one point of a torn scrap is. the held end goes first and the rest is dragged after it
    const spot = [0, 0, 1];
    const pose = [0, 0];
    function scrapAt(me, g, lx, ly) {
      const qx = lx - g.gx;
      const qy = ly - g.gy;
      const q = Math.hypot(qx, qy);
      const reach = q / Math.hypot(g.hx, g.hy);
      const t = me.T - 0.016 * reach * (me.dir > 0 ? 1 : -1) * clamp((me.T - g.tr) / 0.03);
      tipAt(me, g, t, pose);
      const held = Math.exp(-q / (55 * me.unit));
      const lift = clamp((t - g.tr) / 0.028);
      const hx = g.x + lx + (pose[0] - g.x - g.gx) * held;
      const hy = g.y + ly + (pose[1] - g.y - g.gy) * held;
      spot[2] = 1 - 0.1 * (1 - held) * (1 - lift);
      if (lift <= 0) {
        spot[0] = hx;
        spot[1] = hy;
        return spot;
      }
      const u = clamp((t - g.tr) / (g.te - g.tr));
      const near = Math.hypot(pose[0] - me.ox, pose[1] - me.oy);
      const scale = clamp(near / (170 * me.unit) + 0.04, 0.04, 1) ** 0.8;
      const a = g.spin * u + Math.sin(u * 9 + g.seed * 9) * 0.12;
      // it folds as it goes
      const fold = Math.sin(qx * 0.035 / me.unit + t * 46 + g.seed * 20) * Math.min(1, u * 5);
      const c = Math.cos(a) * scale * (1 - 0.1 * Math.abs(fold));
      const s = Math.sin(a) * scale;
      const x = pose[0] + c * qx - s * qy;
      const y = pose[1] + s * qx + c * qy + fold * 7 * me.unit * scale;
      spot[0] = lerp(hx, x, lift);
      spot[1] = lerp(hy, y, lift);
      spot[2] = lerp(spot[2], (0.9 + fold * 0.17) * clamp(near / (120 * me.unit) + 0.15), lift);
      return spot;
    }
    
    const hung = [0, 0];
    function draw(s, me) {
      const { body, unit, w, h, T, ox, oy } = me;
      const { D, grabs, limbs, knocks, rim } = body;
      clear(s);
      const size = clamp(me.R / (300 * unit), 0, 1) ** 0.62;
      const out = 380 * unit;
    
      let jx = 0;
      let jy = 0;
      for (const k of knocks) {
        const x = T - k.t;
        if (x <= 0 || x > 0.3) continue;
        const e = k.by * Math.exp(-x / 0.045) * Math.cos(x * 85);
        jx += Math.cos(k.a) * e;
        jy += Math.sin(k.a) * e;
      }
      const busy = grabs.filter((g) => T > g.th && T < g.tr + 0.25);
      if (me.light) {
        for (const g of busy) {
          if (T < g.tr) (tipAt(me, g, T, tip), (g.mx = tip[0] - g.x - g.gx), (g.my = tip[1] - g.y - g.gy));
          else {
            const e = -g.pull * Math.exp(-(T - g.tr) / 0.05) * Math.cos((T - g.tr) * 70);
            g.mx = Math.cos(g.a) * e;
            g.my = Math.sin(g.a) * e;
          }
        }
        // the whole sheet jolts, and is dragged along round every grip
        bend(s, w, h, (x, y) => {
          hung[0] = jx;
          hung[1] = jy;
          for (const g of busy) {
            const dx = (x - g.x) / (g.hx + 90 * unit);
            const dy = (y - g.y) / (g.hy + 70 * unit);
            const e = Math.exp(-(dx * dx + dy * dy)) * 0.8;
            hung[0] += g.mx * e;
            hung[1] += g.my * e;
          }
          return hung;
        });
        for (const g of grabs) if (T > g.th) patch(s, g, 0, 1, (x, y) => ((spot[0] = g.x + x + jx), (spot[1] = g.y + y + jy), (spot[2] = 1), spot));
      }
      const holes = s.pn;
      if (me.light) for (const g of grabs) if (T > g.th && T < g.te) patch(s, g, 1, 1, (x, y) => scrapAt(me, g, x, y));
    
      for (const g of grabs) {
        const hit = shove(T - g.th, 0.016, 60);
        if (hit > 0 && T < g.te + 0.3) for (const b of g.wet) blob(s, g.x + Math.cos(b.a) * b.d * (0.6 + 0.4 * hit), g.y + Math.sin(b.a) * b.d * (0.6 + 0.4 * hit), b.r * hit);
        const R = bleed(g, T, D);
        if (R > 1) {
          blob(s, g.x, g.y, R);
          // wide things bleed all along
          if (g.hx > 70 * unit) (blob(s, g.x - g.hx * 0.6, g.y, R * 0.72), blob(s, g.x + g.hx * 0.6, g.y, R * 0.8));
        }
      }
      for (const l of limbs) {
        if (!l.born || l.p[0] < -out || l.p[1] < -out || l.p[0] > w + out || l.p[1] > h + out) continue;
        const fat = l.fat * lerp(0.3, 1, l.k);
        for (const c of l.kids) curve(s, c.p, c.n, 3, (u) => Math.max(0.2, c.fat * lerp(0.4, 1, l.k) * (1 - u) ** 1.1 * knot(u, c.seed)), c.seed, 0);
        const back = Math.min(fat * 2.6, me.R * 0.8);
        curve(s, l.p, l.n, 3, (u) => Math.max(0.2, fat * (u < 0.16 ? Math.sin((u / 0.16) * 1.5708) : (1 - (u - 0.16) / 0.84) ** 1.35) * knot(u, l.seed)), l.seed, 0, [Math.cos(l.a) * back, Math.sin(l.a) * back]);
      }
      for (const g of grabs) {
        if (!g.rope) continue;
        const on = clamp((T - g.t0) / 0.02) * clamp((g.te + 0.05 - T) / 0.05);
        const { p } = g.rope;
        const thin = T > g.th && T < g.tr ? 0.78 : 1;
        const fat = g.fat * on * thin;
        // a second cord wound round the first
        const q = (g.cord ||= new Float32Array(JOINTS * 2));
        for (let j = 0; j < JOINTS; j++) {
          const a = Math.max(0, j - 1) * 2;
          const b = Math.min(JOINTS - 1, j + 1) * 2;
          const e = Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1]) || 1;
          const off = Math.sin(j * 1.15 + g.seed * 20 + me.sec * 9) * fat * 0.95;
          q[j * 2] = p[j * 2] - ((p[b + 1] - p[a + 1]) / e) * off;
          q[j * 2 + 1] = p[j * 2 + 1] + ((p[b] - p[a]) / e) * off;
        }
        curve(s, q, JOINTS, 3, (u) => Math.max(0.2, fat * 0.34 * knot(u, g.seed * 7 + 3)), g.seed + 0.3, 1);
        curve(s, p, JOINTS, 3, (u) => Math.max(0.3, fat * lerp(1.25, 0.42, u ** 0.7) * knot(u, g.seed * 40)), g.seed, 1);
        claws(s, me, g, on);
      }
    
      const dark = s.shots[true]?.key === me.key ? s.shots[true].tex : null;
      me.known = dark ? Math.min(1, me.known + (me.sec < 0.03 ? 1 : 0.12)) : 0;
      paint(s, {
        w, h, unit, ox, oy, rim, holes, dark, light: me.light, plain: ink, known: me.known,
        rough: unit * (5 + 40 * clamp((T - 0.03) / 0.3)),
        all: 420 * unit * clamp((T - (D - 0.06)) / 0.055) ** 2,
      });
    }
    
    // splayed out as it comes, shut on what it hits
    const claw = new Float32Array(10);
    function claws(s, me, g, on) {
      const { T, unit } = me;
      const { p } = g.rope;
      const e = (JOINTS - 1) * 2;
      const head = Math.atan2(p[e + 1] - p[e - 3], p[e] - p[e - 4]);
      const shut = clamp((T - g.th + 0.012) / 0.02);
      const near = Math.hypot(p[e] - me.ox, p[e + 1] - me.oy);
      const scale = T > g.tr ? clamp(near / (170 * unit) + 0.1, 0.1, 1) ** 0.8 : 1;
      const turn = T > g.tr ? g.spin * clamp((T - g.tr) / (g.te - g.tr)) : 0;
      for (const c of g.claws) {
        const wrap = Math.min(Math.abs(g.hx / (Math.cos(c.a) || 0.01)), Math.abs(g.hy / (Math.sin(c.a) || 0.01)), 78 * unit) + 12 * unit;
        const open = Math.atan2(Math.sin(c.a - head), Math.cos(c.a - head)) * 0.42;
        const a = lerp(head + open, c.a + turn, shut);
        const len = lerp(34 * unit, wrap, shut) * c.len * scale * on;
        let x = p[e];
        let y = p[e + 1];
        for (let j = 0; j < 5; j++) {
          claw[j * 2] = x;
          claw[j * 2 + 1] = y;
          const k = a + c.curl * (j / 4) * (shut > 0.5 ? 1 : 0.3) + (noise(j * 2 + c.seed * 30, me.sec * 5) - 0.5) * 0.9;
          x += (Math.cos(k) * len) / 4;
          y += (Math.sin(k) * len) / 4;
        }
        curve(s, claw, 5, 4, (u) => Math.max(0.2, c.fat * scale * on * 1.5 * (1 - u) ** 0.8 * knot(u, c.seed * 9)), c.seed, 2);
      }
    }
    
    // ---- the button ----
    
    const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    
    let listening = false;
    let picked = false;
    let busyProbe = () => false;
    function listen() {
      if (listening) return;
      listening = true;
      const other = () => (now ? finish(now, now.toDark ? now.dir > 0 && !now.peek : now.dir < 0) : soon());
      window.addEventListener("scroll", other, { passive: true });
      window.addEventListener("resize", other);
      // the finger is down: it is already stirring before the click is a click
      document.addEventListener("pointerdown", (e) => {
        const hit = picked && !now && !calm() && !isDark() && e.button === 0 ? pressHit(e.target, e) : null;
        if (!hit) return;
        if (!hasTextures()) {
          ready().catch(() => {});
          return;
        }
        try {
          begin({ origin: origin(hit.el, e), toDark: true, flip: () => {}, peek: true });
        } catch {
          return;
        }
        const me = now;
        const up = () => {
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          setTimeout(() => {
            if (now === me && me.peek) me.dir = -1;
          }, 60);
        };
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      });
      document.addEventListener("pointerover", (e) => picked && !now && !busyProbe() && pressHit(e.target, e) && ready(), { passive: true });
    }
    
    // Steer the running animation toward the explicitly requested target (no blind dir flip).
    function setDirection(toDark) {
      if (!now || now.peek) return false;
      const want = !!toDark;
      now.toDark = want;
      now.dir = want ? 1 : -1;
      return true;
    }
    
    function turn(toDark) {
      if (!now || now.peek) return false;
      return setDirection(typeof toDark === "boolean" ? toDark : !now.toDark);
    }
    
    function quiesce() {
      if (now) return;
      try {
        const s = existing();
        if (!s || !s.canvas) return;
        const c = s.canvas;
        if (c.dataset.themeFx !== undefined || parseFloat(c.style.opacity || "1") !== 0) park(c, s.w, s.h);
      } catch {}
    }
    
    const TEXTURE_WAIT_MS = 3500;
    async function play({ toDark, origin, flip, getTargetDark }) {
      const token = ++pendingPlayToken;
      // The controller may have been steered by a newer click; always start/continue toward the
      // latest requested direction rather than the direction captured by the first click.
      const latestDark = () => (typeof getTargetDark === "function" ? !!getTargetDark() : toDark);
      if (now?.peek) {
        // the click arrived: what was stirring is let go
        now.peek = false;
        now.dir = 1;
        now.flip = flip;
        now.toDark = latestDark() === false ? false : true;
        return now.promise;
      }
      if (now) {
        setDirection(!!latestDark());
        return now.promise;
      }
      stopRehearsal();
      // While textures are still being captured the real DOM stays fully visible (no canvas cover,
      // no opacity changes). Wait for a real, complete page capture up to a hard cap, then start at
      // t=0 so the wait time never leaks into the animation clock.
      if (!hasTextures()) {
        let to = 0;
        try {
          await Promise.race([
            ready(),
            new Promise((_, reject) => {
              to = setTimeout(() => reject(new Error("page texture capture timed out")), TEXTURE_WAIT_MS);
            }),
          ]);
        } catch (e) {
          clearTimeout(to);
          if (token !== pendingPlayToken) return "superseded";
          try {
            console.info("[venom-theme-fx] instant fallback: " + ((e && e.message) || e));
          } catch {}
          try {
            if (typeof flip === "function") flip();
          } catch {}
          return "instant";
        }
        clearTimeout(to);
        // Align with the newest click received while textures were being captured.
        toDark = !!latestDark();
      }
      // A newer play()/cancel() superseded this request while it awaited textures: abandon it cleanly.
      if (token !== pendingPlayToken) {
        quiesce();
        return "superseded";
      }
      if (now) {
        if (now.peek) {
          now.peek = false;
          now.dir = 1;
          now.flip = flip;
          now.toDark = !!latestDark();
        } else {
          setDirection(!!latestDark());
        }
        return now.promise;
      }
      if (!hasTextures()) {
        quiesce();
        try {
          if (typeof flip === "function") flip();
        } catch {}
        return "instant";
      }
      try {
        return await begin({ origin, toDark, flip });
      } catch (e) {
        if (token !== pendingPlayToken) {
          quiesce();
          return "superseded";
        }
        try {
          console.info("[venom-theme-fx] instant fallback: " + ((e && e.message) || e));
        } catch {}
        try {
          if (typeof flip === "function") flip();
        } catch {}
        return "instant";
      }
    }
    
    const venom = {
      id: "venom",
      name: "Venom",
      async warm() {
        if (!captureSupported()) throw new Error("page capture needs http(s)");
        stage();
        listen();
        prime();
        await warmCapture();
        // Immediately capture BOTH themes for the post-loader DOM so the first click never waits.
        await ready();
      },
      hold() {
        picked = true;
        soon(80);
      },
      drop() {
        picked = false;
      },
      bindBusy(fn) {
        busyProbe = typeof fn === "function" ? fn : () => false;
      },
      isPlaying: () => !!now,
      setDirection,
      turn,
      play,
      // Re-capture only the CURRENT theme side after a completed setTheme switch so its cached
      // texture reflects the latest DOM (quotes/logo/etc); the other side stays usable as background.
      async refresh() {
        if (!captureSupported()) return false;
        if (now) return false;
        if (shooting) {
          try { await shooting; } catch {}
        }
        const s = stage();
        const v = view();
        const dark = isDark();
        ink = ground(true).rgb;
        await shoot(dark, v, true);
        const v2 = view();
        s.prey = null;
        if (!(s.shots[!dark]?.key === v2.key)) ready().catch(() => {});
        return true;
      },
      cancel() {
        pendingPlayToken++;
        if (now) finish(now, false);
        else quiesce();
      },
      invalidate() {
        const s = existing();
        if (s) {
          s.prey = null;
          s.shots = {};
          s.primed = "";
        }
      },
      isDegraded: () => degraded,
      resetQuality() {
        degraded = false;
        weakRuns = 0;
      },
      resetCaptureCache,
      debug() {
        const s = existing();
        if (!s) return null;
        return {
          prey: s.prey ? s.prey.list : null,
          preyKey: s.prey ? s.prey.key : null,
          shots: Object.keys(s.shots),
          viewKey: view().key,
          shotKeys: { false: s.shots[false]?.key || null, true: s.shots[true]?.key || null },
          fboScale: s.fboScale || 1,
          warm: s.canvas.isConnected && s.canvas.width > 0,
          primed: s.primed || false,
          warming: !!rehearsal,
          rehearsed: s.rehearsed || 0,
          warmFrames: rehearsal ? rehearsal.me.frames : null,
          canvas: s.canvas,
          capture: { ...captureStats },
          active: now
            ? {
                T: now.T,
                D: now.body ? now.body.D : 0,
                frames: now.frames,
                elapsed: now.elapsed,
                wall: Math.round(performance.now() - now.started),
                dir: now.dir,
                peek: !!now.peek,
                whole: !!now.whole,
                key: now.key || null,
              }
            : null,
        };
      },
    };
    
    __exports.default = venom;
    
    __exports.venom = venom;
  },
  "core/index.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Reusable theme-switch controller for venom-theme-fx: capture-phase click shim, adapter-driven
    // theme switching, mid-flight turn(), runtime enable switch, file:// instant fallback, idle warm-up.
    
    const { isDark, origin, paintTheme, pressed, setSite } = __require("core/page.js");
    const { captureSupported } = __require("core/capture.js");
    const { venom } = __require("core/venom.js");
    const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    
    /** Clear the cached page captures / prey list (call after a view, route or font change). */
    function invalidateCapture(effect = venom) {
      try {
        effect?.invalidate?.();
      } catch {}
    }
    
    /**
     * Turn the adapter's theme buttons into a venom-themed switch.
     *
     * options:
     *   effect     effect module (default: venom)
     *   adapter    adapter object (required; see README for the contract)
     *   speed      1 normal, 0.5 twice as long, 2 twice as fast
     *   from       default origin (adapter.origin wins when present)
     *   enabled    start enabled (default true)
     *   autoBind   install the capture-phase click shim (default true)
     */
    function themeSwitch(options = {}) {
      const { effect = venom, adapter = null, from = null, speed = 1, enabled = true, autoBind = true } = options;
      if (!adapter || typeof adapter.setTheme !== "function" || typeof adapter.current !== "function") {
        throw new Error("[venom-theme-fx] themeSwitch needs an adapter with current() and setTheme(value)");
      }
      setSite({ adapter, from, speed });
    
      let current = effect || null;
      let busy = false;
      let activeDesired = null;
      let userEnabled = enabled !== false;
      let unavailable = null;
      let informed = false;
      let destroyed = false;
    
      const info = (msg) => {
        if (informed) return;
        informed = true;
        try {
          console.info("[venom-theme-fx] " + msg);
        } catch {}
      };
    
      const norm = (value) => (typeof adapter.normalize === "function" ? adapter.normalize(value) : value);
      const cur = () => {
        try {
          return adapter.current();
        } catch {
          return undefined;
        }
      };
      const toDarkOf = (value) =>
        typeof adapter.isDarkValue === "function" ? !!adapter.isDarkValue(value) : value === (adapter.dark ?? "dark");
    
      const change = (desired) => {
        if (typeof adapter.setTheme === "function") return adapter.setTheme(desired);
        if (typeof adapter.paint === "function") adapter.paint(desired);
        if (typeof adapter.writePref === "function") adapter.writePref(desired);
      };
    
      const effectAllowed = () => {
        if (!userEnabled || !current) return false;
        if (unavailable) return false;
        if (typeof adapter.enabled === "function" && !adapter.enabled()) return false;
        if (typeof current.isDegraded === "function" && current.isDegraded()) return false;
        return true;
      };
    
      let retryTimer = 0;
      let retryAttempt = 0;
      let waitTimer = 0;
      let pendingDesired = null;
      const loaderHidden = () => {
        const l = document.getElementById("loader");
        if (!l) return true;
        if (l.classList.contains("is-hidden") || l.getAttribute("aria-hidden") === "true") return true;
        const cs = getComputedStyle(l);
        return cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0;
      };
      const pageReady = () =>
        document.readyState === "complete" && !!document.body && !document.body.classList.contains("is-booting") && loaderHidden();
    
      const startWarm = () => {
        const fx = current;
        Promise.resolve(fx.warm?.())
          .then(() => {
            retryAttempt = 0;
            if (fx === current && !destroyed && !unavailable) fx.hold?.();
          })
          .catch((e) => {
            if (fx !== current || destroyed || !userEnabled || unavailable) return;
            const msg = String((e && e.message) || e || "unavailable");
            if (/http\(s\)|file:\/\//.test(msg)) {
              unavailable = "file://";
              info("page capture needs http(s):// — using the instant theme switch on file://");
              return;
            }
            retryAttempt += 1;
            try {
              console.info(`[venom-theme-fx] prewarm failed (${msg}) — retrying (${retryAttempt})`);
            } catch {}
            const wait = Math.min(3000, 300 * Math.pow(1.8, retryAttempt - 1));
            clearTimeout(retryTimer);
            retryTimer = setTimeout(() => ready(), wait);
          });
      };
    
      const ready = () => {
        if (destroyed || !current || !userEnabled || unavailable || busy) return;
        if (!captureSupported()) {
          unavailable = "file://";
          info("page capture needs http(s):// — using the instant theme switch on file://");
          return;
        }
        if (typeof adapter.enabled === "function" && !adapter.enabled()) return;
        if (calm()) return;
        // Wait until the page has finished loading AND the loader has exited, then warm immediately.
        if (!pageReady()) {
          clearTimeout(waitTimer);
          const tick = () => {
            waitTimer = 0;
            if (destroyed || !current || !userEnabled || unavailable) return;
            if (!pageReady()) {
              waitTimer = setTimeout(tick, 100);
              return;
            }
            startWarm();
          };
          if (document.readyState !== "complete") {
            window.addEventListener("load", () => {
              clearTimeout(waitTimer);
              waitTimer = setTimeout(tick, 0);
            }, { once: true });
          }
          waitTimer = setTimeout(tick, 100);
          return;
        }
        startWarm();
      };
    
      async function request(opts = {}) {
        if (!opts || opts.desired === undefined) return "noop";
        const desired = norm(opts.desired);
        const applyTarget = (target) => {
          if (cur() === target) return;
          const r = change(target);
          const refresh = () => {
            try {
              const p = current && typeof current.refresh === "function" ? current.refresh() : null;
              if (p && typeof p.catch === "function") p.catch(() => {});
            } catch {}
          };
          if (r && typeof r.then === "function") r.then(refresh, refresh);
          // Defer the re-capture slightly so the freshly painted theme isn't blocked by the
          // (heavy) SVG capture in the same tick as the flip.
          else setTimeout(refresh, 80);
        };
    
        if (busy) {
          // While the effect is mid-flight the final theme is always the latest valid click.
          // Pressing the same target again is a duplicate — ignore it and keep the direction.
          if (desired === activeDesired) return "ignored";
          activeDesired = desired;
          const targetDark = toDarkOf(desired);
          if (current && typeof current.setDirection === "function") {
            if (current.setDirection(targetDark)) return "turned";
          } else if (current && typeof current.turn === "function") {
            current.turn(targetDark);
            return "turned";
          }
          // Still awaiting textures: play() re-reads getTargetDark() after the wait and starts
          // toward the latest target, so remembering it here is enough.
          pendingDesired = desired;
          return "queued";
        }
        if (desired === cur()) return "noop";
        if (!captureSupported()) {
          if (!unavailable) {
            unavailable = "file://";
            info("page capture needs http(s):// — using the instant theme switch on file://");
          }
        }
        if (!effectAllowed() || calm()) {
          applyTarget(desired);
          return "instant";
        }
        busy = true;
        activeDesired = desired;
        let flipped = false;
        const once = () => {
          if (flipped) return;
          flipped = true;
          // Read the live target, not the desired value captured by this first click: a mid-flight
          // reversal updates activeDesired and the final flip must land on the newest target.
          applyTarget(activeDesired);
        };
        try {
          const originPt =
            typeof adapter.origin === "function" ? adapter.origin(opts.trigger || null, opts.event || null) : origin(opts.trigger || null, opts.event || null, from);
          await current.play({
            toDark: toDarkOf(desired),
            origin: originPt,
            flip: once,
            desired,
            getTargetDark: () => toDarkOf(activeDesired),
          });
        } catch (e) {
          if (!informed) info(`effect unavailable (${(e && e.message) || e}) — using the instant theme switch`);
          try {
            once();
          } catch {}
        } finally {
          busy = false;
          activeDesired = cur();
          const queued = pendingDesired;
          pendingDesired = null;
          // keep the captured light/dark textures for this view: a reverse switch reuses them,
          // and a real view change invalidates through hashchange / viewKey.
          if (queued !== null && queued !== cur() && !destroyed) setTimeout(() => request({ desired: queued }), 0);
        }
        return "played";
      }
    
      function click(e) {
        if (destroyed) return;
        if (typeof adapter.isApplyingNative === "function" && adapter.isApplyingNative()) return;
        let hit = null;
        if (typeof adapter.trigger === "function") {
          hit = adapter.trigger(e.target, e);
        } else {
          const b = pressed(e.target);
          if (b) hit = { el: b };
        }
        if (!hit) return;
        // Always swallow theme-button clicks for the effect's lifetime: never let the site's native
        // handler mutate the real DOM while an animation or texture wait is in flight.
        e.preventDefault();
        e.stopImmediatePropagation();
        let desired;
        if (hit.toggle) {
          const night = adapter.dark ?? "dark";
          const light = adapter.light ?? "light";
          // Mid-animation a toggle points opposite to the animation's current target, so tapping the
          // mobile top-bar button reverses the switch in progress.
          const base = busy ? activeDesired : cur();
          desired = norm(toDarkOf(base) ? light : night);
        } else if (hit.desired !== undefined && hit.desired !== null) desired = norm(hit.desired);
        else {
          const el = hit.el;
          const raw = el && el.dataset ? el.dataset.themeToggle ?? el.dataset.setTheme ?? el.dataset.theme : null;
          if (raw != null) desired = norm(raw);
          else desired = norm(toDarkOf(cur()) ? (adapter.light ?? "light") : (adapter.dark ?? "dark"));
        }
        request({ desired, trigger: hit.el, event: e });
      }
    
      const onHash = () => invalidateCapture(current);
      // Scrolling changes what a capture of the current view looks like (window scroll on mobile,
      // #stream-scroll on desktop). Debounce, then drop stale textures and pre-warm the new offset
      // once the page is idle so the next click starts from the real on-screen content.
      let scrollTimer = 0;
      const onScroll = () => {
        if (destroyed || !userEnabled) return;
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          scrollTimer = 0;
          if (destroyed || !userEnabled) return;
          if (busy) return;
          if (current && typeof current.isPlaying === "function" && current.isPlaying()) return;
          invalidateCapture(current);
          try {
            const p = ready();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch {}
        }, 180);
      };
      const bindBusy = (fx) => {
        try {
          if (fx && typeof fx.bindBusy === "function") fx.bindBusy(() => busy);
        } catch {}
      };
      bindBusy(current);
      if (autoBind) {
        document.addEventListener("click", click, true);
        window.addEventListener("hashchange", onHash);
        window.addEventListener("scroll", onScroll, { passive: true, capture: true });
      }
      if (typeof requestIdleCallback === "function") requestIdleCallback(ready, { timeout: 2000 });
      else setTimeout(ready, 600);
    
      return {
        adapter,
        request,
        play: (opts) => request(typeof opts === "object" && opts ? opts : { desired: opts }),
        ready,
        busy: () => busy,
        setEnabled(value) {
          userEnabled = !!value;
          if (!userEnabled) {
            try {
              current?.cancel?.();
            } catch {}
            try {
              current?.drop?.();
            } catch {}
          } else {
            unavailable = null;
            try {
              current?.resetQuality?.();
            } catch {}
            ready();
          }
          return userEnabled;
        },
        isEnabled: () => userEnabled && effectAllowed(),
        invalidate: () => invalidateCapture(current),
        use(next) {
          try {
            current?.drop?.();
          } catch {}
          current = next || null;
          bindBusy(current);
          unavailable = null;
          ready();
        },
        destroy() {
          destroyed = true;
          clearTimeout(retryTimer);
          clearTimeout(waitTimer);
          clearTimeout(scrollTimer);
          try {
            current?.cancel?.();
          } catch {}
          try {
            current?.drop?.();
          } catch {}
          document.removeEventListener("click", click, true);
          window.removeEventListener("hashchange", onHash);
          window.removeEventListener("scroll", onScroll, { capture: true });
        },
      };
    }
    
    __exports.venom = venom;
    __exports.default = themeSwitch;
    
    __exports.invalidateCapture = invalidateCapture;
    __exports.themeSwitch = themeSwitch;
  },
  "adapters/default.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Generic DefaultAdapter for venom-theme-fx: any site that switches data-theme="light"|"dark".
    
    const isEl = (v) => v && typeof v === "object" && typeof v.getBoundingClientRect === "function";
    
    function parseColor(css) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#000";
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const d = [...ctx.getImageData(0, 0, 1, 1).data];
      return { css, rgb: d.slice(0, 3).map((v) => v / 255) };
    }
    
    function createDefaultAdapter(options = {}) {
      const opt = {
        root: options.root || (() => document.documentElement),
        attribute: options.attribute || "data-theme",
        light: options.light || "light",
        dark: options.dark || "dark",
        storageKey: options.storageKey === undefined ? "theme" : options.storageKey,
        selector: options.selector || "[data-theme-toggle], .theme-btn[data-theme], [data-set-theme]",
        toggleClass: options.toggleClass !== false,
        persist: options.persist !== false,
        origin: options.origin || null,
        ground: options.ground || null,
        viewKey: options.viewKey || null,
        enabled: options.enabled || null,
        quality: options.quality || null,
        visible: options.visible || null,
        buttons: options.buttons || null,
        cleanClone: options.cleanClone || null,
        onThemeChange: options.onThemeChange || null,
      };
    
      const root = () => (typeof opt.root === "function" ? opt.root() : opt.root);
      const normalize = (value) => {
        if (typeof value === "boolean") return value ? opt.dark : opt.light;
        const v = String(value == null ? "" : value).toLowerCase();
        if (v === String(opt.dark).toLowerCase() || v === "night" || v === "dark" || v === "1" || v === "true") return opt.dark;
        return opt.light;
      };
      const isDarkValue = (value) => normalize(value) === opt.dark;
    
      const readPref = () => {
        try {
          const v = localStorage.getItem(opt.storageKey);
          return v === opt.light || v === opt.dark ? v : null;
        } catch {
          return null;
        }
      };
      const writePref = (value) => {
        if (!opt.persist) return;
        try {
          localStorage.setItem(opt.storageKey, normalize(value));
        } catch {}
      };
    
      const current = () => {
        const el = root();
        if (el) {
          const a = el.getAttribute(opt.attribute);
          if (a === opt.light || a === opt.dark) return a;
          if (opt.toggleClass && el.classList.contains(opt.dark)) return opt.dark;
        }
        return readPref() || opt.light;
      };
    
      const buttons = () => [...document.querySelectorAll(opt.selector)];
    
      const btnValue = (el) => {
        if (!el || !el.dataset) return null;
        const raw = el.dataset.themeToggle ?? el.dataset.setTheme ?? el.dataset.theme ?? null;
        return raw == null ? null : normalize(raw);
      };
    
      const syncButtons = () => {
        const cur = current();
        for (const b of buttons()) {
          const v = btnValue(b);
          if (v == null) continue;
          const active = v === cur;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        }
      };
    
      const paint = (value) => {
        const v = normalize(value);
        const dark = v === opt.dark;
        const el = root();
        if (!el) return v;
        el.setAttribute(opt.attribute, v);
        if (opt.toggleClass) {
          el.classList.toggle(opt.dark, dark);
          el.classList.toggle(opt.light, !dark);
        }
        el.style.colorScheme = dark ? "dark" : "light";
        syncButtons();
        return v;
      };
    
      const lookAs = (dark, read) => {
        const el = root();
        const want = dark ? opt.dark : opt.light;
        if (current() === want) return read();
        const wasAttr = el.getAttribute(opt.attribute);
        const wasDark = el.classList.contains(opt.dark);
        const wasLight = el.classList.contains(opt.light);
        const wasScheme = el.style.colorScheme;
        const still = document.createElement("style");
        still.textContent = "*,*::before,*::after{transition:none!important}";
        document.head.append(still);
        paint(want);
        try {
          return read();
        } finally {
          if (wasAttr === null) el.removeAttribute(opt.attribute);
          else el.setAttribute(opt.attribute, wasAttr);
          if (opt.toggleClass) {
            el.classList.toggle(opt.dark, wasDark);
            el.classList.toggle(opt.light, wasLight);
          }
          el.style.colorScheme = wasScheme;
          void el.offsetWidth;
          still.remove();
          syncButtons();
        }
      };
    
      const measure = (dark) => {
        if (opt.ground) {
          const g = typeof opt.ground === "function" ? opt.ground(dark) : opt.ground[dark ? "dark" : "light"];
          if (g) return typeof g === "string" ? parseColor(g) : { css: g.css || "#000", rgb: g.rgb || parseColor(g.css || "#000").rgb };
        }
        const css = lookAs(dark, () => {
          for (const el of [document.body, document.documentElement]) {
            if (!el) continue;
            const c = getComputedStyle(el).backgroundColor;
            if (c && c !== "transparent" && !/[,/]\s*0\)$/.test(c)) return c;
          }
          return dark ? "#0a0a0a" : "#ffffff";
        });
        return parseColor(css);
      };
    
      return {
        id: "default",
        light: opt.light,
        dark: opt.dark,
        normalize,
        isDarkValue,
        root,
        current,
        isDark: () => current() === opt.dark,
        paint,
        paintClone(html, body, dark) {
          const v = dark ? opt.dark : opt.light;
          html.setAttribute(opt.attribute, v);
          if (opt.toggleClass) {
            html.classList.toggle(opt.dark, !!dark);
            html.classList.toggle(opt.light, !dark);
          }
          if (body) {
            body.setAttribute(opt.attribute, v);
            if (opt.toggleClass) {
              body.classList.toggle(opt.dark, !!dark);
              body.classList.toggle(opt.light, !dark);
            }
          }
          html.style.colorScheme = dark ? "dark" : "light";
        },
        lookAs,
        ground: measure,
        buttons,
        trigger(target) {
          const el = target && target.closest ? target.closest(opt.selector) : null;
          if (!el) return null;
          const raw = btnValue(el);
          return raw == null ? null : { el, desired: raw };
        },
        origin(trigger, event) {
          if (Array.isArray(opt.origin)) return opt.origin;
          if (typeof opt.origin === "function") return opt.origin(trigger, event);
          if (isEl(opt.origin)) {
            const r = opt.origin.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
          }
          if (trigger && trigger.getClientRects().length) {
            const r = trigger.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
          }
          return [window.innerWidth - 48, window.innerHeight - 32];
        },
        readPref,
        writePref,
        setTheme(value) {
          const v = paint(value);
          writePref(v);
          if (opt.onThemeChange) {
            try {
              opt.onThemeChange(v, v === opt.dark);
            } catch {}
          }
          return v;
        },
        capture: {
          viewKey: opt.viewKey,
          cleanClone: opt.cleanClone,
          visible: opt.visible,
        },
        enabled() {
          if (opt.enabled) return !!opt.enabled();
          if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
          const c = navigator.connection;
          if (c && (c.saveData || c.effectiveType === "slow-2g" || c.effectiveType === "2g")) return false;
          if (navigator.deviceMemory && navigator.deviceMemory <= 2 && (navigator.hardwareConcurrency || 8) <= 2) return false;
          return true;
        },
        quality() {
          if (opt.quality) return typeof opt.quality === "function" ? opt.quality() : opt.quality;
          const w = window.innerWidth;
          const h = window.innerHeight;
          const mem = navigator.deviceMemory || 8;
          let dprCap = mem <= 2 || w <= 820 ? 1.25 : 1.5;
          if (mem <= 2 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches && w <= 520)) dprCap = 1;
          return { dprCap, maxPieces: w < 640 ? 9 : 13, fboScale: mem <= 2 ? 0.72 : 1, areaCap: 8_000_000 };
        },
      };
    }
    
    const defaultAdapter = createDefaultAdapter();
    
    __exports.default = defaultAdapter;
    
    __exports.createDefaultAdapter = createDefaultAdapter;
  },
  "adapters/linmod-home.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Adapter for linmod-home (aiyuki): body[data-theme="day"|"night"], aiYuki-theme-pref, FlowField snapshot, SPA views.
    // Zero app.js edits: the core themeSwitch shim captures clicks in the capture phase and replays the native
    // `.theme-btn[data-theme]` click only at the very end (or instantly when the effect is unavailable).
    
    const LIGHT = "day";
    const DARK = "night";
    const BTN = ".theme-btn[data-theme]";
    const STORE = "aiyuki-theme-pref";
    const FLIP_BTN = "#persona-flip-btn";
    const M_BTN = "#m-theme-btn";
    
    let applyingNative = false;
    
    const normalize = (value) => {
      if (value === true) return DARK;
      if (value === false) return LIGHT;
      const v = String(value == null ? "" : value).toLowerCase();
      return v === "night" || v === "dark" ? DARK : LIGHT;
    };
    
    const current = () => (document.body && document.body.dataset.theme === DARK ? DARK : LIGHT);
    const isDarkValue = (value) => normalize(value) === DARK;
    const isDark = () => current() === DARK;
    const bodyEl = () => document.body;
    
    function themeButtons() {
      return [...document.querySelectorAll(BTN)];
    }
    
    function visibleButtons() {
      return themeButtons().filter((el) => el.getClientRects().length > 0);
    }
    
    function readPref() {
      try {
        const v = localStorage.getItem(STORE);
        return v === LIGHT || v === DARK ? v : null;
      } catch {
        return null;
      }
    }
    
    function writePref(value) {
      try {
        localStorage.setItem(STORE, normalize(value));
      } catch {}
    }
    
    function paint(value) {
      const v = normalize(value);
      if (document.body) document.body.dataset.theme = v;
      return v;
    }
    
    function paintClone(html, body, dark) {
      const v = dark ? DARK : LIGHT;
      body.dataset.theme = v;
      html.setAttribute("data-theme", v);
      html.style.colorScheme = dark ? "dark" : "light";
    }
    
    function syncFlowForTheme(theme) {
      try {
        const ff = window.FlowField;
        if (!ff) return;
        const mode = theme === DARK ? "dark" : "light";
        // syncMode snaps darkSmooth to targetDark and renders immediately even while paused, so a
        // WebGL snapshot always shows the requested theme's colours (not the current theme's).
        if (typeof ff.syncMode === "function") ff.syncMode(mode);
        else if (typeof ff.setMode === "function") ff.setMode(mode);
      } catch {}
    }
    
    function lookAs(dark, read) {
      const body = document.body;
      const want = dark ? DARK : LIGHT;
      const was = body.dataset.theme;
      if (current() === want) {
        syncFlowForTheme(want);
        return read();
      }
      const still = document.createElement("style");
      still.textContent = "*,*::before,*::after{transition:none!important}";
      document.head.append(still);
      body.dataset.theme = want;
      let logoRestore = null;
      const sky = window.AiyukiSky;
      const inSky = body.classList.contains("in-sky-view");
      try {
        syncFlowForTheme(want);
        // Brand logo is painted by app.js in the live theme colour; recolour its pixels for the
        // target-theme capture and restore them in finally.
        const logo = document.getElementById("brand-logo");
        if (logo && typeof logo.getContext === "function") {
          try {
            const lc = logo.getContext("2d");
            const w = logo.width;
            const h = logo.height;
            const orig = lc.getImageData(0, 0, w, h);
            const data = new ImageData(new Uint8ClampedArray(orig.data), w, h);
            const rgb = dark ? [0xdc, 0xe5, 0xe8] : [0x2a, 0x33, 0x36];
            const d = data.data;
            for (let i = 0; i < d.length; i += 4) {
              if (d[i + 3]) {
                d[i] = rgb[0];
                d[i + 1] = rgb[1];
                d[i + 2] = rgb[2];
              }
            }
            lc.putImageData(data, 0, 0);
            logoRestore = { lc, orig };
          } catch {}
        }
        if (sky && typeof sky.setTheme === "function" && inSky) {
          try {
            sky.setTheme(want);
          } catch {}
        }
        return read();
      } finally {
        if (sky && typeof sky.setTheme === "function" && inSky) {
          try {
            sky.setTheme(was === DARK ? DARK : LIGHT);
          } catch {}
        }
        if (logoRestore) {
          try {
            logoRestore.lc.putImageData(logoRestore.orig, 0, 0);
          } catch {}
        }
        if (was === undefined) delete body.dataset.theme;
        else body.dataset.theme = was;
        syncFlowForTheme(was === DARK ? DARK : LIGHT);
        void body.offsetWidth;
        still.remove();
      }
    }
    
    // The site's own polish rule hides the aurora ribbon on Writing/Friends/About only under
    // max-width:820px; apply the same intended rule at every width so those views stay clean and
    // the captured page texture matches the real DOM.
    function installViewRules() {
      try {
        if (typeof document === "undefined" || document.getElementById("venom-linmod-view-rules")) return;
        const st = document.createElement("style");
        st.id = "venom-linmod-view-rules";
        st.textContent = "html body:not(.on-home):not(.in-sky-view) #flow-canvas{display:none!important;opacity:0!important}";
        (document.head || document.documentElement).append(st);
      } catch {}
    }
    
    // solid approximations of the page ground in each theme (used for the capture's base fill)
    function ground(dark) {
      const d = !!dark;
      const home = document.body && document.body.classList.contains("on-home");
      const mobile = window.innerWidth <= 820;
      let css;
      if (home) css = d ? "#09152e" : "#fdeee5";
      else if (mobile) css = d ? "#0b1830" : "#fff7f2";
      else css = d ? "#0a1119" : "#d6e1e2";
      return colourOf(css);
    }
    
    function colourOf(css) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#000";
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const data = [...ctx.getImageData(0, 0, 1, 1).data];
      return { css, rgb: data.slice(0, 3).map((v) => v / 255) };
    }
    
    function trigger(target, event) {
      if (!target || !target.closest) return null;
      const el = target.closest(BTN);
      if (el) return { el, desired: normalize(el.dataset.theme) };
      // The mobile top-bar button is a toggle: mobile.js would derive its direction from the live
      // body[data-theme], which has not flipped yet during an animation. Hand the toggle to the
      // controller so it can steer/ignore using the animation's current target instead.
      const m = target.closest(M_BTN);
      if (m) return { el: m, toggle: true };
      const flip = target.closest(FLIP_BTN);
      if (flip) return { el: flip, toggle: true };
      return null;
    }
    
    function origin(btn, event) {
      const m = document.getElementById("m-theme-btn");
      const visible = (el) => {
        if (!el || !el.getClientRects().length) return false;
        const cs = getComputedStyle(el);
        return cs.visibility !== "hidden" && cs.display !== "none";
      };
      const pick = [m, btn, ...themeButtons()].find(visible);
      if (pick) {
        const r = pick.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      }
      if (event && typeof event.clientX === "number" && (event.clientX || event.clientY)) return [event.clientX, event.clientY];
      return [window.innerWidth - 48, window.innerHeight - 32];
    }
    
    // Replay the native click so state.theme, localStorage, .active/aria-pressed, drawBrandLogo,
    // FlowField.setMode, updatePersonaCopy and AiyukiSky.setTheme all run exactly as app.js intends.
    function setTheme(value) {
      const v = normalize(value);
      const btn = themeButtons().find((b) => b.dataset.theme === v);
      if (!btn) {
        // last-resort direct apply (should not happen on linmod-home)
        paint(v);
        writePref(v);
        return v;
      }
      const prev = applyingNative;
      applyingNative = true;
      try {
        btn.click();
      } finally {
        applyingNative = prev;
      }
      return v;
    }
    
    // ---- capture hooks ---------------------------------------------------------------
    
    const HIDE_SELECTOR = ".view:not(.is-active), .view.is-leaving, [hidden], #loader, #toast, #lang-transition";
    
    function visible(el) {
      if (!el || !el.closest) return true;
      return !el.closest('[data-theme-fx], #loader, #toast, #lang-transition, [hidden], .view:not(.is-active), .view.is-leaving');
    }
    
    // linmod-home wraps the whole app in a fixed-position .stage shell; the default fixed-position
    // filter would skip every word. Hidden views/loader/toast are already excluded by visible().
    function loose() {
      return false;
    }
    
    function cleanClone(body) {
      body.querySelectorAll("#loader, #lang-transition, #toast, .view:not(.is-active), .view.is-leaving, [hidden]").forEach((n) => n.remove());
      // The parked venom overlay is an id-less canvas with opacity 0; never capture it.
      body.querySelectorAll("canvas:not([id])").forEach((n) => n.remove());
    }
    
    function viewKey(base) {
      const active = document.querySelector(".view.is-active");
      const view = active ? active.id || active.dataset.view || "" : "";
      // keep layout-defining body classes, drop transient boot/transition ones so an idle
      // pre-warm taken during boot is still valid after the loader finishes.
      const cls = document.body
        ? String(document.body.className || "")
            .split(/\s+/)
            .filter((c) => c && !/^(is-|is-booting|is-leaving|is-entering|no-)/.test(c))
            .join(" ")
        : "";
      const root = String(base);
      // Language is part of the cache identity: a zh texture must never be reused after switching
      // to en/ja (or vice versa), and the text in the page capture changes with data-lang.
      const lang = (document.body && document.body.dataset.lang) || "zh";
      // Scroll position is part of the view identity: desktop scrolls the inner #stream-scroll while
      // mobile scrolls the whole window, and a texture captured at another offset shows the wrong
      // part of the page. Round to whole pixels so prewarm and click keys match.
      const stream = document.getElementById("stream-scroll");
      const sy = Math.round(window.scrollY || 0);
      const sx = Math.round(window.scrollX || 0);
      const st = stream ? Math.round(stream.scrollTop || 0) : 0;
      const sl = stream ? Math.round(stream.scrollLeft || 0) : 0;
      return `${root}|${location.hash || ""}|${view}|${cls}|scroll:${sx},${sy},${sl},${st}|${lang}`;
    }
    
    // Called while lookAs() has the target theme active and inside the active view context.
    // flow-canvas is the shared aurora ribbon: visible on Home (faint) and Sky, hidden by CSS on
    // Writing/Friends/About; omit it whenever the page would not show it. View-specific canvases
    // from an inactive view are omitted too, and capture.js additionally skips hidden/zero-size ones.
    function omitCanvases() {
      const set = new Set(["snow-canvas", "loader-logo"]);
      const body = document.body;
      const home = !!(body && body.classList.contains("on-home"));
      const sky = !!(body && body.classList.contains("in-sky-view"));
      const active = document.querySelector(".view.is-active");
      const viewId = active ? active.id || "" : "";
      const ribbon = home || sky || viewId === "view-home" || viewId === "view-sky";
      if (!ribbon) set.add("flow-canvas");
      if (viewId !== "view-sky" && !sky) {
        for (const id of ["sky-canvas", "sky-stars", "star-canvas", "aurora-canvas"]) set.add(id);
      }
      return set;
    }
    
    // FlowField.snapshot() renders the WebGL scene + PNG-encodes it (~1s in software GL), and the
    // light/dark captures (and any recapture in the same theme/view) share the same background.
    // Cache the last snapshot per theme+view so it is rendered once, not twice per prewarm.
    const snapshotCache = new Map();
    
    function snapshotCanvas(liveCanvas, id) {
      if (id !== "flow-canvas" && id !== "brand-logo") return undefined;
      const key = `${id}|${current()}|${viewKey(`${location.pathname}|${window.innerWidth}|${window.innerHeight}|0`)}`;
      if (snapshotCache.has(key)) return snapshotCache.get(key);
      try {
        let url;
        if (id === "flow-canvas") {
          const ff = window.FlowField;
          if (!ff || typeof ff.snapshot !== "function") return null;
          url = ff.snapshot();
        } else {
          url = liveCanvas.toDataURL();
        }
        if (url) {
          if (snapshotCache.size > 8) snapshotCache.clear();
          snapshotCache.set(key, url);
        }
        return url || null;
      } catch (e) {
        return null;
      }
    }
    
    function beforePlay() {
      try {
        if (window.FlowField && typeof window.FlowField.setPaused === "function") window.FlowField.setPaused(true);
      } catch {}
    }
    
    function afterPlay() {
      try {
        const sky = document.body && document.body.classList.contains("in-sky-view");
        const ff = window.FlowField;
        if (!ff) return;
        if (typeof ff.setPaused === "function") ff.setPaused(!sky);
        // Match app.js router: FlowField stays paused on every non-Sky view. Force the canvas to
        // redraw one frame aligned with body[data-theme], so no stale light/dark frame survives after
        // the effect ends (Sky resumes animating from the correct target colours).
        syncFlowForTheme(current());
      } catch {}
    }
    
    // ---- gating and performance budgets -----------------------------------------------
    
    let webglCache = null;
    function webglOK() {
      if (webglCache !== null) return webglCache;
      try {
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl2");
        if (!gl) return (webglCache = false);
        const ok = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
        const lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
        return (webglCache = ok);
      } catch {
        return (webglCache = false);
      }
    }
    
    function enabled() {
      if (typeof window === "undefined" || !document.body) return false;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      const c = navigator.connection;
      if (c && (c.saveData || c.effectiveType === "slow-2g" || c.effectiveType === "2g")) return false;
      if (navigator.deviceMemory && navigator.deviceMemory <= 2 && (navigator.hardwareConcurrency || 8) <= 2) return false;
      if (!webglOK()) return false;
      return true;
    }
    
    function quality() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mem = navigator.deviceMemory || 8;
      const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      let dprCap = mem <= 2 || w <= 820 ? 1.25 : 1.5;
      if (coarse || w <= 520 || mem <= 2) dprCap = 1;
      return { dprCap, maxPieces: w < 640 ? 9 : 13, fboScale: mem <= 2 ? 0.75 : 1, areaCap: 8_000_000 };
    }
    
    const capture = {
      viewKey,
      cleanClone,
      omitCanvases,
      snapshotCanvas,
      visible,
      loose,
    };
    
    const linmodHome = {
      id: "linmod-home",
      light: LIGHT,
      dark: DARK,
      normalize,
      isDarkValue,
      current,
      isDark,
      root: bodyEl,
      paint,
      paintClone,
      lookAs,
      installViewRules,
      ground,
      buttons: themeButtons,
      trigger,
      origin,
      readPref,
      writePref,
      setTheme,
      isApplyingNative: () => applyingNative,
      capture,
      beforePlay,
      afterPlay,
      enabled,
      quality,
    };
    
    __exports.default = linmodHome;
    __exports.linmodHome = linmodHome;
  },
  "boot/linmod-home.entry.js": function(__exports, __require) {
    // MIT License — Copyright (c) 2026 Siddharth Meena (theme-fx)
    // Entry for the linmod-home bundle: pre-bound adapter + automatic mount when enabled.
    
    const { themeSwitch, invalidateCapture, venom } = __require("core/index.js");
    const linmodHome = __require("adapters/linmod-home.js").default;
    const __m = __require("adapters/default.js"); const defaultAdapter = __m.default; const { createDefaultAdapter } = __m;
    let boot = null;
    function mount(options = {}) {
      if (boot) return boot;
      try {
        if (typeof document === "undefined") return null;
        if (!linmodHome.enabled()) return null;
        if (typeof linmodHome.installViewRules === "function") linmodHome.installViewRules();
        boot = themeSwitch({ effect: venom, adapter: linmodHome, ...options });
        watchLanguage(boot);
      } catch (e) {
        try {
          console.info("[venom-theme-fx] effect disabled: " + ((e && e.message) || e));
        } catch {}
      }
      return boot;
    }
    
    // ---- language-aware capture cache ----
    // The page capture key includes body[data-lang], so switching languages already makes the old
    // textures stale. Re-warm proactively once the language transition has settled and no venom
    // effect is running, so the next theme click is instant and shows the new language.
    let langWatcher = null;
    function watchLanguage(instance) {
      if (!instance || langWatcher || typeof document === "undefined" || typeof MutationObserver === "undefined") return;
      const body = document.body || document.documentElement;
      if (!body) return;
      let lastLang = (document.body && document.body.dataset.lang) || "zh";
      let timer = 0;
      const overlayVisible = () => {
        const o = document.getElementById("lang-transition");
        if (!o) return false;
        const cs = typeof getComputedStyle === "function" ? getComputedStyle(o) : null;
        return o.classList.contains("is-visible") || o.getAttribute("aria-hidden") === "false" || (cs && cs.display !== "none" && parseFloat(cs.opacity) > 0.02);
      };
      const idle = () => {
        const d = venom.debug?.();
        return !(d && d.active) && !(typeof instance.busy === "function" && instance.busy());
      };
      const run = (attempt = 0) => {
        const langNow = (document.body && document.body.dataset.lang) || "zh";
        if (langNow !== lastLang) { lastLang = langNow; attempt = 0; }
        if (overlayVisible() || !idle()) {
          if (attempt < 120) {
            timer = setTimeout(() => run(attempt + 1), 100);
          }
          return;
        }
        timer = setTimeout(() => {
          const settledLang = (document.body && document.body.dataset.lang) || "zh";
          if (settledLang !== lastLang) { run(0); return; }
          if (overlayVisible() || !idle()) { run(0); return; }
          try { invalidateCapture(venom); } catch {}
          try { instance.ready(); } catch {}
        }, 650);
      };
      const trigger = () => {
        const langNow = (document.body && document.body.dataset.lang) || "zh";
        if (langNow === lastLang) return;
        lastLang = langNow;
        clearTimeout(timer);
        timer = setTimeout(() => run(0), 120);
      };
      langWatcher = new MutationObserver(trigger);
      langWatcher.observe(document.body, { attributes: true, attributeFilter: ["data-lang"] });
    }
    
    function bootAndWatch() {
      const instance = mount();
      watchLanguage(instance);
      return instance;
    }
    
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bootAndWatch(), { once: true });
      else bootAndWatch();
    }
    
    const VenomThemeFX = {
      version: "1.0.0",
      themeSwitch,
      invalidateCapture,
      venom,
      venomDebug: () => venom.debug?.(),
      adapter: linmodHome,
      adapters: { linmodHome, default: defaultAdapter, createDefaultAdapter },
      get boot() {
        return boot;
      },
      mount,
      langState: () => ({
        lang: (document.body && document.body.dataset.lang) || "zh",
        watched: !!langWatcher,
        shots: venom.debug?.()?.shotKeys || null,
        viewKey: venom.debug?.()?.viewKey || null,
      }),
    };
    
    if (typeof window !== "undefined") window.VenomThemeFX = VenomThemeFX;
    
    __exports.default = VenomThemeFX;
    __exports.themeSwitch = themeSwitch; __exports.invalidateCapture = invalidateCapture; __exports.venom = venom; __exports.linmodHome = linmodHome; __exports.mount = mount;
  }
  };
  var __cache = {};
  function __require(id) {
    var m = __cache[id];
    if (!m) {
      m = __cache[id] = { exports: {} };
      __defs[id](m.exports, __require);
    }
    return m.exports;
  }
  var entry = __require("boot/linmod-home.entry.js");
  return entry.default || entry;
})();
