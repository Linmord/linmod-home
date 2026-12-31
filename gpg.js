/* OpenPGP key section on About view — native About rows (standalone, no edits to app.js/styles.css) */
(function () {
  "use strict";

  const FPR = "7CB17E11B5DD43B322D3AE94AFFC662568257C1E";
  const FPR_PARTS = [FPR.slice(0, 20), FPR.slice(20)].map(function (part) {
    return part.replace(/(.{4})(?=.)/g, "$1 ");
  });
  const CMD = "gpg --keyserver hkps://keys.openpgp.org --recv-keys " + FPR;
  const CMD_SHORT = "gpg --recv-keys 7CB17E11…5C1E";
  const KSRV = "https://keys.openpgp.org/search?q=" + FPR;

  const T = {
    zh: {
      title: "OpenPGP 公钥",
      desc: "加密来信 / 验签 · 后量子混合加密",
      emails: "绑定邮箱：linmod@yeah.net · w2638301509@gmail.com",
      fprLabel: "密钥指纹",
      cmdLabel: "导入命令",
      fileLabel: "公钥文件",
      download: "下载 .asc",
      keyserverLabel: "钥匙服务器",
      keyserverText: "keys.openpgp.org ↗",
      copy: "复制",
      copied: "已复制 ✓"
    },
    en: {
      title: "OpenPGP Key",
      desc: "Encrypt mail / verify signatures · post-quantum hybrid",
      emails: "Bound to: linmod@yeah.net · w2638301509@gmail.com",
      fprLabel: "Fingerprint",
      cmdLabel: "Import",
      fileLabel: "Public Key",
      download: "Download .asc",
      keyserverLabel: "Keyserver",
      keyserverText: "keys.openpgp.org ↗",
      copy: "Copy",
      copied: "Copied ✓"
    },
    ja: {
      title: "OpenPGP 公開鍵",
      desc: "暗号化メール / 署名検証 · 耐量子ハイブリッド",
      emails: "紐付けメール：linmod@yeah.net · w2638301509@gmail.com",
      fprLabel: "指紋",
      cmdLabel: "インポート",
      fileLabel: "公開鍵ファイル",
      download: ".asc をダウンロード",
      keyserverLabel: "キーサーバー",
      keyserverText: "keys.openpgp.org ↗",
      copy: "コピー",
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
      ".gpg-key-section{margin-top:26px;border-top:1px solid var(--line);max-width:100%}",
      ".gpg-key-section .link-row{gap:14px}",
      ".gpg-key-section .gpg-desc-row{align-items:center}",
      ".gpg-key-section .gpg-desc{margin:0;color:var(--ink-mid);font-family:var(--font-serif);font-size:14px;line-height:1.6;letter-spacing:.02em;text-align:right}",
      ".gpg-key-section .gpg-right{display:inline-flex;align-items:center;justify-content:flex-end;gap:12px;min-width:0;flex:1 1 auto}",
      ".gpg-key-section .gpg-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace !important;font-size:12.5px !important;line-height:1.6 !important;letter-spacing:0 !important;color:var(--ink) !important;text-decoration:none}",
      ".gpg-key-section .gpg-fpr{display:inline-flex;flex-direction:column;align-items:flex-end;min-width:0;user-select:all}",
      ".gpg-key-section .gpg-fpr span{display:block;white-space:nowrap}",
      ".gpg-key-section .gpg-cmd{display:block;min-width:0;text-align:right;overflow-wrap:anywhere}",
      ".gpg-key-section .copy-mini{flex:0 0 auto}",
      "@media (max-width:520px){",
      ".gpg-key-section .gpg-desc{font-size:12px;line-height:1.5}",
      ".gpg-key-section .gpg-mono{font-size:11px !important}",
      ".gpg-key-section .gpg-right{gap:8px}",
      ".gpg-key-section .link-row{gap:10px}",
      "}",
      "@media (max-width:360px){",
      ".gpg-key-section .gpg-fpr span{letter-spacing:-.02em}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    btn.textContent = T[lang()].copied;
    clearTimeout(btn._gpgTimer);
    btn._gpgTimer = setTimeout(function () {
      btn._gpgTimer = null;
      btn.textContent = T[lang()].copy;
    }, 1600);
  }

  function buildSection() {
    const section = document.createElement("section");
    section.id = "gpg-card";
    section.className = "gpg-key-section";
    section.setAttribute("aria-label", "OpenPGP");

    const descRow = document.createElement("div");
    descRow.className = "link-row gpg-desc-row";
    const title = document.createElement("span");
    title.className = "row-label";
    title.setAttribute("data-gpg", "title");
    const desc = document.createElement("span");
    desc.className = "gpg-desc";
    desc.setAttribute("data-gpg", "desc");
    descRow.appendChild(title);
    descRow.appendChild(desc);

    const fprRow = document.createElement("div");
    fprRow.className = "link-row gpg-fpr-row";
    const fprLabel = document.createElement("span");
    fprLabel.className = "row-label";
    fprLabel.setAttribute("data-gpg", "fprLabel");
    const fprRight = document.createElement("span");
    fprRight.className = "gpg-right";
    const fprValue = document.createElement("span");
    fprValue.className = "gpg-mono gpg-fpr";
    fprValue.title = FPR;
    for (let i = 0; i < FPR_PARTS.length; i++) {
      const line = document.createElement("span");
      line.textContent = FPR_PARTS[i];
      fprValue.appendChild(line);
    }
    const fprCopy = document.createElement("button");
    fprCopy.type = "button";
    fprCopy.className = "copy-mini";
    fprCopy.setAttribute("data-gpg-copy", "fpr");
    fprCopy.addEventListener("click", function () { copyText(FPR, fprCopy); });
    fprRight.appendChild(fprValue);
    fprRight.appendChild(fprCopy);
    fprRow.appendChild(fprLabel);
    fprRow.appendChild(fprRight);

    const cmdRow = document.createElement("div");
    cmdRow.className = "link-row gpg-cmd-row";
    const cmdLabel = document.createElement("span");
    cmdLabel.className = "row-label";
    cmdLabel.setAttribute("data-gpg", "cmdLabel");
    const cmdRight = document.createElement("span");
    cmdRight.className = "gpg-right";
    const cmdValue = document.createElement("span");
    cmdValue.className = "gpg-mono gpg-cmd";
    cmdValue.textContent = CMD_SHORT;
    cmdValue.title = CMD;
    const cmdCopy = document.createElement("button");
    cmdCopy.type = "button";
    cmdCopy.className = "copy-mini";
    cmdCopy.setAttribute("data-gpg-copy", "cmd");
    cmdCopy.addEventListener("click", function () { copyText(CMD, cmdCopy); });
    cmdRight.appendChild(cmdValue);
    cmdRight.appendChild(cmdCopy);
    cmdRow.appendChild(cmdLabel);
    cmdRow.appendChild(cmdRight);

    const fileRow = document.createElement("div");
    fileRow.className = "link-row gpg-file-row";
    const fileLabel = document.createElement("span");
    fileLabel.className = "row-label";
    fileLabel.setAttribute("data-gpg", "fileLabel");
    const fileLink = document.createElement("a");
    fileLink.className = "row-link";
    fileLink.href = "pubkey.asc";
    fileLink.download = "pubkey-7CB17E11.asc";
    fileLink.setAttribute("data-gpg", "download");
    fileRow.appendChild(fileLabel);
    fileRow.appendChild(fileLink);

    const ksRow = document.createElement("div");
    ksRow.className = "link-row gpg-ks-row";
    const ksLabel = document.createElement("span");
    ksLabel.className = "row-label";
    ksLabel.setAttribute("data-gpg", "keyserverLabel");
    const ksLink = document.createElement("a");
    ksLink.className = "row-link";
    ksLink.href = KSRV;
    ksLink.target = "_blank";
    ksLink.rel = "noopener noreferrer";
    ksLink.setAttribute("data-gpg", "keyserver");
    ksRow.appendChild(ksLabel);
    ksRow.appendChild(ksLink);

    section.appendChild(descRow);
    section.appendChild(fprRow);
    section.appendChild(cmdRow);
    section.appendChild(fileRow);
    section.appendChild(ksRow);
    return section;
  }

  function renderTexts(section) {
    const t = T[lang()];
    const set = function (key, text) {
      const el = section.querySelector('[data-gpg="' + key + '"]');
      if (el) {
        el.textContent = text;
        if (key === "desc") el.title = t.emails;
      }
    };
    set("title", t.title);
    set("desc", t.desc);
    set("fprLabel", t.fprLabel);
    set("cmdLabel", t.cmdLabel);
    set("fileLabel", t.fileLabel);
    set("download", t.download);
    set("keyserverLabel", t.keyserverLabel);
    set("keyserver", t.keyserverText);

    const fprCopy = section.querySelector('[data-gpg-copy="fpr"]');
    const cmdCopy = section.querySelector('[data-gpg-copy="cmd"]');
    if (fprCopy) {
      if (!fprCopy._gpgTimer) fprCopy.textContent = t.copy;
      fprCopy.setAttribute("aria-label", t.copy + " " + t.fprLabel);
    }
    if (cmdCopy) {
      if (!cmdCopy._gpgTimer) cmdCopy.textContent = t.copy;
      cmdCopy.setAttribute("aria-label", t.copy + " " + t.cmdLabel);
    }
    section.setAttribute("aria-label", t.title);
    section.title = t.emails;
  }

  function mount() {
    const wrap = document.querySelector("#view-about .about-wrap");
    const links = document.getElementById("about-links");
    if (!wrap || !links) return;
    injectStyle();

    let section = document.getElementById("gpg-card");
    if (!section || !section.classList.contains("gpg-key-section")) {
      if (section) section.remove();
      section = buildSection();
    }
    if (section.parentElement !== wrap || section.previousElementSibling !== links) {
      links.insertAdjacentElement("afterend", section);
    }
    renderTexts(section);
  }

  function boot() {
    mount();
    const langBtn = document.getElementById("lang-btn");
    if (langBtn) {
      langBtn.addEventListener("click", function () { setTimeout(mount, 30); });
    }
    new MutationObserver(function () { mount(); }).observe(document.body, {
      attributes: true,
      attributeFilter: ["data-lang"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
