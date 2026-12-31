/* GPG / OpenPGP card on About view (standalone, no edits to app.js/styles.css) */
(function () {
  "use strict";

  const FPR = "7CB17E11B5DD43B322D3AE94AFFC662568257C1E";
  const FPR_PRETTY = FPR.replace(/(.{4})(?=.)/g, "$1 ").trim();
  const CMD = "gpg --keyserver hkps://keys.openpgp.org --recv-keys " + FPR;
  const KSRV = "https://keys.openpgp.org/search?q=" + FPR;

  const T = {
    zh: {
      label: "GPG",
      title: "OpenPGP 公钥",
      desc: "用于加密来信与验证我的签名。Ed25519 签名 + Kyber-1024 / X448 后量子混合加密，已发布至 keys.openpgp.org。",
      emails: "绑定邮箱：linmod@yeah.net · w2638301509@gmail.com",
      copyFpr: "复制指纹",
      copyCmd: "复制导入命令",
      download: "下载公钥 .asc",
      keyserver: "在 keyserver 查看 ↗",
      copied: "已复制 ✓"
    },
    en: {
      label: "GPG",
      title: "OpenPGP Public Key",
      desc: "Encrypt mail to me or verify my signatures. Ed25519 signing + Kyber-1024 / X448 post-quantum hybrid encryption, published on keys.openpgp.org.",
      emails: "Bound to: linmod@yeah.net · w2638301509@gmail.com",
      copyFpr: "Copy fingerprint",
      copyCmd: "Copy import command",
      download: "Download .asc",
      keyserver: "View on keyserver ↗",
      copied: "Copied ✓"
    },
    ja: {
      label: "GPG",
      title: "OpenPGP 公開鍵",
      desc: "暗号化メールの送信や署名の検証にどうぞ。Ed25519 署名 + Kyber-1024 / X448 耐量子ハイブリッド暗号。",
      emails: "紐付けメール：linmod@yeah.net · w2638301509@gmail.com",
      copyFpr: "指紋をコピー",
      copyCmd: "インポートコマンドをコピー",
      download: "公開鍵 (.asc)",
      keyserver: "keyserver で見る ↗",
      copied: "コピーしました ✓"
    }
  };

  function lang() {
    const l = (document.body.dataset.lang || "zh").toLowerCase();
    return T[l] ? l : "zh";
  }

  function injectStyle() {
    if (document.getElementById("gpg-card-style")) return;
    const st = document.createElement("style");
    st.id = "gpg-card-style";
    st.textContent = [
      ".gpg-card{margin-top:22px;padding:18px 20px;border-radius:16px;border:1px solid rgba(120,140,145,.22);background:rgba(255,255,255,.05);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);max-width:640px}",
      ".gpg-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}",
      ".gpg-badge{font-size:11px;letter-spacing:.08em;padding:2px 8px;border-radius:6px;border:1px solid currentColor;opacity:.75}",
      ".gpg-title{font-size:15px;font-weight:600;margin:0;opacity:.92}",
      ".gpg-desc{font-size:12.5px;line-height:1.7;opacity:.78;margin:0 0 6px}",
      ".gpg-emails{font-size:12px;opacity:.65;margin:0 0 10px}",
      ".gpg-fpr{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.6;word-break:break-all;padding:9px 12px;border-radius:9px;background:rgba(0,0,0,.08);border:1px solid rgba(120,140,145,.18);margin-bottom:12px;user-select:all}",
      "body[data-theme='night'] .gpg-fpr{background:rgba(255,255,255,.06)}",
      ".gpg-actions{display:flex;flex-wrap:wrap;gap:8px}",
      ".gpg-btn{font-size:12px;padding:6px 12px;border-radius:9px;border:1px solid rgba(120,140,145,.32);background:transparent;color:inherit;cursor:pointer;text-decoration:none;transition:background .2s,border-color .2s;display:inline-flex;align-items:center}",
      ".gpg-btn:hover{background:rgba(120,140,145,.14);border-color:rgba(120,140,145,.55)}",
      ".gpg-card{font-family:var(--font-sans,inherit)}"
    ].join("\n");
    document.head.appendChild(st);
  }

  async function copyText(text, btn, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    const old = label;
    btn.textContent = T[lang()].copied;
    setTimeout(function () { btn.textContent = old; }, 1600);
  }

  function renderCard() {
    const t = T[lang()];
    const card = document.getElementById("gpg-card");
    if (!card) return;
    card.querySelector(".gpg-title").textContent = t.title;
    card.querySelector(".gpg-desc").textContent = t.desc;
    card.querySelector(".gpg-emails").textContent = t.emails;
    card.querySelector(".gpg-fpr").textContent = FPR_PRETTY;
    const [bFpr, bCmd, bDl, bKs] = card.querySelectorAll(".gpg-btn");
    bFpr.textContent = t.copyFpr;
    bCmd.textContent = t.copyCmd;
    bDl.textContent = t.download;
    bKs.textContent = t.keyserver;
  }

  function mount() {
    const wrap = document.querySelector("#view-about .about-wrap");
    const links = document.getElementById("about-links");
    if (!wrap) return;
    injectStyle();

    let card = document.getElementById("gpg-card");
    if (!card) {
      card = document.createElement("div");
      card.id = "gpg-card";
      card.className = "gpg-card";
      card.innerHTML =
        '<div class="gpg-head"><span class="gpg-badge">GPG</span><h3 class="gpg-title"></h3></div>' +
        '<p class="gpg-desc"></p>' +
        '<p class="gpg-emails"></p>' +
        '<div class="gpg-fpr" title="Fingerprint"></div>' +
        '<div class="gpg-actions">' +
        '<button type="button" class="gpg-btn" data-gpg-act="fpr"></button>' +
        '<button type="button" class="gpg-btn" data-gpg-act="cmd"></button>' +
        '<a class="gpg-btn" href="pubkey.asc" download="pubkey-7CB17E11.asc"></a>' +
        '<a class="gpg-btn" target="_blank" rel="noopener noreferrer"></a>' +
        "</div>";
      const btns = card.querySelectorAll(".gpg-btn");
      btns[0].addEventListener("click", function () { copyText(FPR, this, T[lang()].copyFpr); });
      btns[1].addEventListener("click", function () { copyText(CMD, this, T[lang()].copyCmd); });
      btns[3].href = KSRV;
    }
    if (card.parentElement !== wrap) wrap.appendChild(card);
    renderCard();
  }

  function mountLinkRow() {
    const links = document.getElementById("about-links");
    if (!links || links.querySelector(".gpg-link-row")) return;
    const row = document.createElement("div");
    row.className = "link-row gpg-link-row";
    const label = document.createElement("span");
    label.className = "row-label";
    label.textContent = "GPG";
    const a = document.createElement("a");
    a.className = "row-link";
    a.href = "#gpg-card";
    a.textContent = "OpenPGP · Kyber-1024 ↓";
    a.addEventListener("click", function (e) {
      e.preventDefault();
      const card = document.getElementById("gpg-card");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    row.appendChild(label);
    row.appendChild(a);
    links.appendChild(row);
  }

  function boot() {
    mount();
    mountLinkRow();
    const target = document.getElementById("about-links");
    const langBtn = document.getElementById("lang-btn");
    if (target) {
      let busy = false;
      new MutationObserver(function () {
        if (busy) return;
        busy = true;
        mountLinkRow();
        const wrap = document.querySelector("#view-about .about-wrap");
        const card = document.getElementById("gpg-card");
        if (wrap && card && card.parentElement === wrap && wrap.lastElementChild !== card) {
          wrap.appendChild(card);
        }
        renderCard();
        busy = false;
      }).observe(target, { childList: true, subtree: true });
    }
    if (langBtn) langBtn.addEventListener("click", function () { setTimeout(function () { mountLinkRow(); renderCard(); }, 30); });
    new MutationObserver(function () { renderCard(); }).observe(document.body, { attributes: true, attributeFilter: ["data-lang"] });
    window.addEventListener("hashchange", function () { setTimeout(function () { mount(); mountLinkRow(); }, 30); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
