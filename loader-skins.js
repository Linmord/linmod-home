/* loader-skins.js — 20 款「小林爱月」开屏效果库
 * 通过 URL ?loader=01 ~ ?loader=20 预览指定开屏；?loaderHold=1 保持开屏不关闭。
 * 正式默认开屏由 window.LOADER_DEFAULT_SKIN 控制（0 = 现有默认文字开屏）。
 */
(function (root) {
  "use strict";

  var FONT_KAI = '"LXGW WenKai", "Kaiti SC", "STKaiti", serif';
  var FONT_SERIF = '"Cormorant Garamond", Georgia, serif';
  var FONT_MONO = '"JetBrains Mono", Consolas, monospace';

  // 四个字的通用逐字 span 结构（霞鹜文楷）
  function kaiChars(cls) {
    return '<span class="' + (cls || "ls-ch") + '">小</span><span class="' + (cls || "ls-ch") + '">林</span><span class="' + (cls || "ls-ch") + '">爱</span><span class="' + (cls || "ls-ch") + '">月</span>';
  }

  var SKINS = [
    // 01 双环交辉
    {
      id: 1, name: "双环交辉", en: "Orbit Rings", tone: "light", tags: ["几何", "光暗双面"],
      desc: "粉橘与冰蓝双环旋转靠近、交织成环，名字在圆心浮现",
      html: '<div class="s01-stage"><div class="s01-ring r-peach"></div><div class="s01-ring r-blue"></div><div class="s01-core"><div class="ls-title ls-kai">' + kaiChars() + '</div><div class="s01-sub">LIGHT &amp; NIGHT</div></div></div>'
    },
    // 02 月相盈缺
    {
      id: 2, name: "月相盈缺", en: "Moon Phases", tone: "light", tags: ["月亮", "温柔"],
      desc: "五枚月相依次圆满，满月化作柔光托出名字",
      html: '<div class="s02-stage"><div class="s02-moons"><i class="m1"></i><i class="m2"></i><i class="m3"></i><i class="m4"></i><i class="m5"></i></div><div class="s02-title ls-title ls-kai">' + kaiChars() + '</div><div class="s02-sub">月 色 渐 满 · 小 林 爱 月</div></div>'
    },
    // 03 猫与弯月（暗）
    {
      id: 3, name: "猫与弯月", en: "Cat & Crescent", tone: "dark", tags: ["猫咪", "暗夜"],
      desc: "深蓝夜幕里弯月亮起，黑猫剪影端坐望月，星光点缀",
      html: '<div class="s03-stage"><svg viewBox="0 0 200 160" class="s03-svg"><defs><mask id="cresMask"><rect x="0" y="0" width="200" height="160" fill="white"/><circle cx="112" cy="56" r="42" fill="black"/></mask></defs><g class="s03-stars"><circle cx="40" cy="34" r="1.8"/><circle cx="156" cy="26" r="2.2"/><circle cx="172" cy="72" r="1.5"/><circle cx="62" cy="20" r="1.3"/><circle cx="30" cy="86" r="1.4"/></g><circle cx="98" cy="68" r="42" fill="#ffd9b8" mask="url(#cresMask)" class="s03-moon"/><path class="s03-cat" d="M72 136 C68 118 72 104 80 98 L77 84 L87 91 C91 90 95 90 99 92 L108 84 L106 99 C113 107 114 122 110 136 Z"/></svg><div class="s03-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    },
    // 04 一笔流光签名
    {
      id: 4, name: "一笔流光", en: "Stroke & Ink", tone: "light", tags: ["手绘", "文艺"],
      desc: "细金橘曲线一笔画成圆弧，名字如墨迹依次晕开",
      html: '<div class="s04-stage"><svg viewBox="0 0 420 170" class="s04-svg"><defs><linearGradient id="g04" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9c73" stop-opacity="0"/><stop offset="0.2" stop-color="#ff8a65"/><stop offset="0.8" stop-color="#e5677f"/><stop offset="1" stop-color="#e5677f" stop-opacity="0"/></linearGradient><linearGradient id="g04n" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8cc8ff" stop-opacity="0"/><stop offset="0.2" stop-color="#8cc8ff"/><stop offset="0.75" stop-color="#ffd39b"/><stop offset="1" stop-color="#ff9d7e" stop-opacity="0"/></linearGradient></defs><g class="s04-day-art"><path d="M16 112 C92 34, 148 26, 210 62 C268 95, 318 96, 404 42" fill="none" stroke="url(#g04)" stroke-width="2.6" stroke-linecap="round"/><path d="M44 128 C132 96, 264 96, 376 118" fill="none" stroke="url(#g04)" stroke-width="1.6" stroke-linecap="round" style="animation-delay:.25s"/></g><g class="s04-night-art"><path d="M16 112 C92 34, 148 26, 210 62 C268 95, 318 96, 404 42" fill="none" stroke="url(#g04n)" stroke-width="2.6" stroke-linecap="round"/><path d="M44 128 C132 96, 264 96, 376 118" fill="none" stroke="url(#g04n)" stroke-width="1.6" stroke-linecap="round" style="animation-delay:.25s"/></g></svg><div class="s04-title ls-title ls-kai">' + kaiChars("s04-ch") + '</div><div class="s04-en">AiTsuki · Lin</div></div>'
    },
    // 05 终端 whoami（暗）
    {
      id: 5, name: "终端登录", en: "Terminal whoami", tone: "dark", tags: ["运维", "极客"],
      desc: "黑蓝终端窗里敲下 whoami，回显出「小林爱月」",
      html: '<div class="s05-win"><div class="s05-bar"><i></i><i></i><i></i><span>aiyue — zsh</span></div><div class="s05-body"><div class="s05-line1"><b>➜</b> <span class="s05-cmd">whoami</span><span class="s05-cur"></span></div><div class="s05-out"><span class="ls-kai">小林爱月</span><em>@linmod</em></div><div class="s05-sub">ssh: connected · 22ms · uptime 24y</div></div></div>'
    },
    // 06 百叶光栅
    {
      id: 6, name: "百叶晨光", en: "Venetian Dawn", tone: "light", tags: ["光影", "几何"],
      desc: "五道粉橘光栅依次展开，透过晨光显露出名字",
      html: '<div class="s06-stage"><div class="s06-bars"><i></i><i></i><i></i><i></i><i></i></div><div class="s06-inner"><div class="ls-title ls-kai">' + kaiChars() + '</div><div class="s06-line"></div></div></div>'
    },
    // 07 流光丝带
    {
      id: 7, name: "流光丝带", en: "Ribbon Flow", tone: "light", tags: ["丝带", "呼应主页"],
      desc: "粉橘丝带划出主页标志性的极光弧线，名字随光浮现",
      html: '<div class="s07-stage"><svg viewBox="0 0 520 220" class="s07-svg" preserveAspectRatio="none"><defs><linearGradient id="rb7" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a59" stop-opacity="0"/><stop offset="0.4" stop-color="#ff8e6e"/><stop offset="0.75" stop-color="#ffb58a"/><stop offset="1" stop-color="#ff7a59" stop-opacity="0.3"/></linearGradient></defs><path d="M-20 165 C110 20, 230 210, 540 55" fill="none" stroke="url(#rb7)" stroke-width="26" stroke-linecap="round" class="s07-path1"/><path d="M-20 185 C130 50, 260 225, 540 85" fill="none" stroke="url(#rb7)" stroke-width="8" stroke-linecap="round" class="s07-path2" opacity="0.6"/></svg><div class="s07-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    },
    // 08 星轨刻度盘（暗）
    {
      id: 8, name: "星轨罗盘", en: "Astral Dial", tone: "dark", tags: ["星盘", "几何"],
      desc: "细金刻度星盘缓转，十字星芒定位后名字浮现",
      html: '<div class="s08-stage"><svg viewBox="0 0 340 340" class="s08-svg"><g class="s08-ring-slow" stroke="#f2cf92" opacity="0.65"><line x1="170.0" y1="28.0" x2="170.0" y2="16.0" stroke-width="1.4"/><line x1="182.8" y1="23.6" x2="183.4" y2="16.6" stroke-width="0.8"/><line x1="195.5" y1="25.2" x2="196.7" y2="18.3" stroke-width="0.8"/><line x1="208.0" y1="28.0" x2="209.9" y2="21.2" stroke-width="0.8"/><line x1="220.3" y1="31.9" x2="222.7" y2="25.3" stroke-width="0.8"/><line x1="232.1" y1="36.8" x2="235.1" y2="30.4" stroke-width="0.8"/><line x1="241.0" y1="47.0" x2="247.0" y2="36.6" stroke-width="1.4"/><line x1="254.3" y1="49.6" x2="258.3" y2="43.9" stroke-width="0.8"/><line x1="264.5" y1="57.4" x2="269.0" y2="52.0" stroke-width="0.8"/><line x1="273.9" y1="66.1" x2="278.9" y2="61.1" stroke-width="0.8"/><line x1="282.6" y1="75.5" x2="288.0" y2="71.0" stroke-width="0.8"/><line x1="290.4" y1="85.7" x2="296.1" y2="81.7" stroke-width="0.8"/><line x1="293.0" y1="99.0" x2="303.4" y2="93.0" stroke-width="1.4"/><line x1="303.2" y1="107.9" x2="309.6" y2="104.9" stroke-width="0.8"/><line x1="308.1" y1="119.7" x2="314.7" y2="117.3" stroke-width="0.8"/><line x1="312.0" y1="132.0" x2="318.8" y2="130.1" stroke-width="0.8"/><line x1="314.8" y1="144.5" x2="321.7" y2="143.3" stroke-width="0.8"/><line x1="316.4" y1="157.2" x2="323.4" y2="156.6" stroke-width="0.8"/><line x1="312.0" y1="170.0" x2="324.0" y2="170.0" stroke-width="1.4"/><line x1="316.4" y1="182.8" x2="323.4" y2="183.4" stroke-width="0.8"/><line x1="314.8" y1="195.5" x2="321.7" y2="196.7" stroke-width="0.8"/><line x1="312.0" y1="208.0" x2="318.8" y2="209.9" stroke-width="0.8"/><line x1="308.1" y1="220.3" x2="314.7" y2="222.7" stroke-width="0.8"/><line x1="303.2" y1="232.1" x2="309.6" y2="235.1" stroke-width="0.8"/><line x1="293.0" y1="241.0" x2="303.4" y2="247.0" stroke-width="1.4"/><line x1="290.4" y1="254.3" x2="296.1" y2="258.3" stroke-width="0.8"/><line x1="282.6" y1="264.5" x2="288.0" y2="269.0" stroke-width="0.8"/><line x1="273.9" y1="273.9" x2="278.9" y2="278.9" stroke-width="0.8"/><line x1="264.5" y1="282.6" x2="269.0" y2="288.0" stroke-width="0.8"/><line x1="254.3" y1="290.4" x2="258.3" y2="296.1" stroke-width="0.8"/><line x1="241.0" y1="293.0" x2="247.0" y2="303.4" stroke-width="1.4"/><line x1="232.1" y1="303.2" x2="235.1" y2="309.6" stroke-width="0.8"/><line x1="220.3" y1="308.1" x2="222.7" y2="314.7" stroke-width="0.8"/><line x1="208.0" y1="312.0" x2="209.9" y2="318.8" stroke-width="0.8"/><line x1="195.5" y1="314.8" x2="196.7" y2="321.7" stroke-width="0.8"/><line x1="182.8" y1="316.4" x2="183.4" y2="323.4" stroke-width="0.8"/><line x1="170.0" y1="312.0" x2="170.0" y2="324.0" stroke-width="1.4"/><line x1="157.2" y1="316.4" x2="156.6" y2="323.4" stroke-width="0.8"/><line x1="144.5" y1="314.8" x2="143.3" y2="321.7" stroke-width="0.8"/><line x1="132.0" y1="312.0" x2="130.1" y2="318.8" stroke-width="0.8"/><line x1="119.7" y1="308.1" x2="117.3" y2="314.7" stroke-width="0.8"/><line x1="107.9" y1="303.2" x2="104.9" y2="309.6" stroke-width="0.8"/><line x1="99.0" y1="293.0" x2="93.0" y2="303.4" stroke-width="1.4"/><line x1="85.7" y1="290.4" x2="81.7" y2="296.1" stroke-width="0.8"/><line x1="75.5" y1="282.6" x2="71.0" y2="288.0" stroke-width="0.8"/><line x1="66.1" y1="273.9" x2="61.1" y2="278.9" stroke-width="0.8"/><line x1="57.4" y1="264.5" x2="52.0" y2="269.0" stroke-width="0.8"/><line x1="49.6" y1="254.3" x2="43.9" y2="258.3" stroke-width="0.8"/><line x1="47.0" y1="241.0" x2="36.6" y2="247.0" stroke-width="1.4"/><line x1="36.8" y1="232.1" x2="30.4" y2="235.1" stroke-width="0.8"/><line x1="31.9" y1="220.3" x2="25.3" y2="222.7" stroke-width="0.8"/><line x1="28.0" y1="208.0" x2="21.2" y2="209.9" stroke-width="0.8"/><line x1="25.2" y1="195.5" x2="18.3" y2="196.7" stroke-width="0.8"/><line x1="23.6" y1="182.8" x2="16.6" y2="183.4" stroke-width="0.8"/><line x1="28.0" y1="170.0" x2="16.0" y2="170.0" stroke-width="1.4"/><line x1="23.6" y1="157.2" x2="16.6" y2="156.6" stroke-width="0.8"/><line x1="25.2" y1="144.5" x2="18.3" y2="143.3" stroke-width="0.8"/><line x1="28.0" y1="132.0" x2="21.2" y2="130.1" stroke-width="0.8"/><line x1="31.9" y1="119.7" x2="25.3" y2="117.3" stroke-width="0.8"/><line x1="36.8" y1="107.9" x2="30.4" y2="104.9" stroke-width="0.8"/><line x1="47.0" y1="99.0" x2="36.6" y2="93.0" stroke-width="1.4"/><line x1="49.6" y1="85.7" x2="43.9" y2="81.7" stroke-width="0.8"/><line x1="57.4" y1="75.5" x2="52.0" y2="71.0" stroke-width="0.8"/><line x1="66.1" y1="66.1" x2="61.1" y2="61.1" stroke-width="0.8"/><line x1="75.5" y1="57.4" x2="71.0" y2="52.0" stroke-width="0.8"/><line x1="85.7" y1="49.6" x2="81.7" y2="43.9" stroke-width="0.8"/><line x1="99.0" y1="47.0" x2="93.0" y2="36.6" stroke-width="1.4"/><line x1="107.9" y1="36.8" x2="104.9" y2="30.4" stroke-width="0.8"/><line x1="119.7" y1="31.9" x2="117.3" y2="25.3" stroke-width="0.8"/><line x1="132.0" y1="28.0" x2="130.1" y2="21.2" stroke-width="0.8"/><line x1="144.5" y1="25.2" x2="143.3" y2="18.3" stroke-width="0.8"/><line x1="157.2" y1="23.6" x2="156.6" y2="16.6" stroke-width="0.8"/></g><g class="s08-spin"><circle cx="170" cy="170" r="128" fill="none" stroke="rgba(242,207,146,.35)" stroke-width="1"/><circle cx="170" cy="170" r="112" fill="none" stroke="rgba(140,195,255,.28)" stroke-width="1" stroke-dasharray="3 6"/></g><g class="s08-cross" stroke="rgba(255,214,150,.55)" stroke-width="1"><line x1="170" y1="12" x2="170" y2="34"/><line x1="170" y1="306" x2="170" y2="328"/><line x1="12" y1="170" x2="34" y2="170"/><line x1="306" y1="170" x2="328" y2="170"/></g></svg><div class="s08-star">✦</div><div class="s08-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    },
    // 09 翻牌字卡
    {
      id: 9, name: "翻牌字卡", en: "Flip Cards", tone: "light", tags: ["卡片", "立体"],
      desc: "四张白瓷卡片像机场翻牌钟依次翻开四字",
      html: '<div class="s09-stage"><div class="s09-cards"><div class="s09-card"><div class="s09-face">' + '<span>小</span>' + '</div></div><div class="s09-card"><div class="s09-face"><span>林</span></div></div><div class="s09-card"><div class="s09-face"><span>爱</span></div></div><div class="s09-card"><div class="s09-face"><span>月</span></div></div></div><div class="s09-sub">AIYUE · ARCHIVE</div></div>'
    },
    // 10 拍立得晚霞
    {
      id: 10, name: "晚霞拍立得", en: "Polaroid", tone: "light", tags: ["照片", "温柔"],
      desc: "拍立得从下方推入，相纸里慢慢显影晚霞与月牙",
      html: '<div class="s10-stage"><div class="s10-pola"><div class="s10-photo"><i class="s10-sun"></i><i class="s10-moon"></i></div><div class="s10-cap ls-kai">小林爱月 · 存档中</div></div></div>'
    },
    // 11 呼吸水晕
    {
      id: 11, name: "呼吸水晕", en: "Soft Ripples", tone: "light", tags: ["极简", "治愈"],
      desc: "三层水波柔晕轻轻扩散，圆环中心落字",
      html: '<div class="s11-stage"><i class="s11-h h1"></i><i class="s11-h h2"></i><i class="s11-h h3"></i><div class="s11-circle"><div class="ls-title ls-kai">' + kaiChars() + '</div></div></div>'
    },
    // 12 竖排朱印
    {
      id: 12, name: "竖排朱印", en: "Vertical & Seal", tone: "light", tags: ["东方", "手帖"],
      desc: "和纸底上竖排墨字落下，右下角钤一方朱印",
      html: '<div class="s12-stage"><div class="s12-col ls-kai"><span>小</span><span>林</span><span>爱</span><span>月</span></div><div class="s12-seal ls-kai">月</div><div class="s12-side">AIYUE NOTE</div></div>'
    },
    // 13 马赛克拼格
    {
      id: 13, name: "像素拼格", en: "Mosaic Grid", tone: "light", tags: ["像素", "几何"],
      desc: "方格像素依次点亮拼成画框，中央浮现名字",
      html: '<div class="s13-stage"><div class="s13-grid">' + '<i></i>'.repeat(36) + '</div><div class="s13-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    },
    // 14 声波律动（暗）
    {
      id: 14, name: "夜曲声波", en: "Night Equalizer", tone: "dark", tags: ["音乐", "暗夜"],
      desc: "冰蓝粉橘声波条轻轻起伏，名字在上方呼吸",
      html: '<div class="s14-stage"><div class="s14-title ls-title ls-kai">' + kaiChars() + '</div><div class="s14-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="s14-sub">now playing · lullaby for myself</div></div>'
    },
    // 15 双扉开合（光暗交界）
    {
      id: 15, name: "光影双扉", en: "Two Doors", tone: "split", tags: ["光暗双面", "仪式"],
      desc: "深色左扉与暖色右扉向两侧滑开，门后是晨光",
      html: '<div class="s15-stage"><div class="s15-bg"><div class="s15-sun"></div><div class="ls-title ls-kai">' + kaiChars() + '</div></div><div class="s15-door d-left"></div><div class="s15-door d-right"></div></div>'
    },
    // 16 霓虹点阵（暗）
    {
      id: 16, name: "灯泡点阵", en: "Marquee Dots", tone: "dark", tags: ["点阵", "复古"],
      desc: "暖琥珀点阵灯泡拼出 AIYUE，下方手书名字",
      html: '<div class="s16-stage"><div class="s16-dotname" id="dots-tmpl"></div><div class="s16-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    },
    // 17 星尘落纱（暗）
    {
      id: 17, name: "星尘落纱", en: "Stardust Fall", tone: "dark", tags: ["星空", "温柔"],
      desc: "细星尘缓缓飘落，聚成一道发光地平线托住名字",
      html: '<div class="s17-stage"><div class="s17-dust">' + '<i></i>'.repeat(18) + '</div><div class="s17-glow"></div><div class="s17-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    },
    // 18 手帖书签
    {
      id: 18, name: "手帖书签", en: "Bookmark", tone: "light", tags: ["手帐", "文艺"],
      desc: "粉橘书签从页顶垂落轻摆，旁边排开手帖标题",
      html: '<div class="s18-stage"><div class="s18-bm"><span class="ls-kai">爱月</span></div><div class="s18-txt"><div class="ls-title ls-kai">' + kaiChars() + '</div><div class="s18-sub">小林の手帖 · PRIVATE ARCHIVE</div></div></div>'
    },
    // 19 棱镜色散
    {
      id: 19, name: "棱镜色散", en: "Prism Light", tone: "light", tags: ["光学", "光暗双面"],
      desc: "一束白光穿过三角棱镜，散成粉橘冰蓝光谱托起名字",
      html: '<div class="s19-stage"><svg viewBox="0 0 620 260" class="s19-svg"><defs><linearGradient id="triG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.95)"/><stop offset="1" stop-color="rgba(255,220,205,.45)"/></linearGradient><linearGradient id="pr19" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6f91" stop-opacity=".85"/><stop offset="0.28" stop-color="#ff9d6f" stop-opacity=".85"/><stop offset="0.55" stop-color="#ffd166" stop-opacity=".8"/><stop offset="0.8" stop-color="#8be0c9" stop-opacity=".7"/><stop offset="1" stop-color="#7cc4ff" stop-opacity="0"/></linearGradient></defs><g class="s19-fan"><polygon points="326,124 620,52 620,208" fill="url(#pr19)"/></g><line x1="14" y1="158" x2="252" y2="132" stroke="#fff" stroke-width="5" stroke-linecap="round" class="s19-in"/><polygon points="276,42 358,196 194,196" fill="url(#triG)" stroke="rgba(170,120,120,.65)" stroke-width="2" class="s19-tri"/><polygon points="276,42 358,196 276,196" fill="rgba(255,180,150,.18)"/></svg><div class="s19-title ls-title ls-kai"><span class="ls-ch">小</span><span class="ls-ch">林</span><span class="ls-ch">爱</span><span class="ls-ch">月</span></div></div>'
    },
    // 20 四时之窗（光暗双面）
    {
      id: 20, name: "四时之窗", en: "Four Windows", tone: "split", tags: ["光暗双面", "插画感"],
      desc: "四扇小窗装下晨昏昼夜，窗格散开后露出名字",
      html: '<div class="s20-stage"><div class="s20-grid"><div class="s20-w w1"><i></i></div><div class="s20-w w2"><i></i></div><div class="s20-w w3"><i></i></div><div class="s20-w w4"><i></i></div></div><div class="s20-title ls-title ls-kai">' + kaiChars() + '</div></div>'
    }
  ];

  var CSS = `
#loader.l-skin { background: var(--ls-bg) !important; overflow: hidden; font-family: "LXGW WenKai", serif; }
#loader.l-skin .loader-card, #loader.l-skin .ls-old-card { display: none !important; }
#loader.l-skin .ls-stage { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
.ls-title { display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 48px; font-weight: 400; line-height: 1.2; letter-spacing: 0; margin: 0; }
.ls-kai { font-family: "LXGW WenKai", "Kaiti SC", serif; font-weight: 400; }
.ls-ch { display: inline-block; }

/* 01 双环交辉 */
#loader.l-skin-1 { --ls-bg: radial-gradient(circle at 50% 42%, #fff6ef 0%, #ffe9dc 55%, #fbe0d4 100%); }
.s01-stage { position: relative; width: 380px; height: 380px; display: flex; align-items: center; justify-content: center; }
.s01-ring { position: absolute; width: 220px; height: 220px; border-radius: 50%; border: 3px solid transparent; }
.s01-ring.r-peach { border-color: #ff8563; border-left-color: transparent; box-shadow: 0 0 28px rgba(255,133,99,.22); animation: s01a 4.2s cubic-bezier(.4,0,.2,1) infinite; }
.s01-ring.r-blue { border-color: #6fb4ff; border-right-color: transparent; box-shadow: 0 0 28px rgba(111,180,255,.22); animation: s01b 4.2s cubic-bezier(.4,0,.2,1) infinite; }
.s01-core { position: relative; z-index: 2; text-align: center; color: #3b2d36; animation: s01in 4.2s ease infinite; }
.s01-sub { margin-top: 12px; font: 11px/1 "JetBrains Mono", monospace; letter-spacing: 4px; color: #a07978; }
@keyframes s01a { 0% { transform: translateX(-90px) rotate(0deg) scale(.8); opacity: 0; } 30% { transform: translateX(-42px) rotate(180deg) scale(1); opacity: 1; } 62% { transform: translateX(-32px) rotate(420deg) scale(1); opacity: 1; } 85%,100% { transform: translateX(-32px) rotate(540deg) scale(1); opacity: 1; } }
@keyframes s01b { 0% { transform: translateX(90px) rotate(0deg) scale(.8); opacity: 0; } 30% { transform: translateX(42px) rotate(180deg) scale(1); opacity: 1; } 62% { transform: translateX(32px) rotate(420deg) scale(1); opacity: 1; } 85%,100% { transform: translateX(32px) rotate(540deg) scale(1); opacity: 1; } }
@keyframes s01in { 0%,32% { opacity: 0; transform: scale(.92); } 52%,100% { opacity: 1; transform: scale(1); } }

/* 02 月相盈缺 */
#loader.l-skin-2 { --ls-bg: radial-gradient(circle at 50% 44%, #fffaf3 0%, #fff0df 62%, #f8e2d0 100%); }
.s02-stage { text-align: center; position: relative; }
.s02-moons { display: flex; justify-content: center; gap: 20px; margin-bottom: 36px; }
.s02-moons i { width: 34px; height: 34px; border-radius: 50%; background: rgba(255,255,255,.55); border: 1.5px solid rgba(214,120,90,.28); position: relative; overflow: hidden; animation: s02fill 4.2s ease infinite; }
.s02-moons i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(135deg, #ffb27d, #f07b62); transform: scale(0); transform-origin: left bottom; }
.s02-moons i:nth-child(1)::after { animation: s02p 4.2s ease infinite .05s; }
.s02-moons i:nth-child(2)::after { animation: s02p 4.2s ease infinite .25s; }
.s02-moons i:nth-child(3)::after { animation: s02p 4.2s ease infinite .45s; }
.s02-moons i:nth-child(4)::after { animation: s02p 4.2s ease infinite .65s; }
.s02-moons i:nth-child(5)::after { animation: s02p 4.2s ease infinite .85s; }
.s02-moons i:nth-child(5) { box-shadow: 0 0 0 0 rgba(255,158,115,0); animation: s02glow 4.2s ease infinite .85s; }
@keyframes s02p { 0% { transform: scale(0); } 22%,100% { transform: scale(1.05); } }
@keyframes s02glow { 0%,25% { box-shadow: 0 0 0 0 rgba(255,158,115,0); } 45%,100% { box-shadow: 0 0 34px 10px rgba(255,158,115,.28); } }
.s02-title { color: #472f3b; animation: s02up 4.2s cubic-bezier(.2,.8,.2,1) infinite; }
.s02-sub { margin-top: 16px; font-size: 12px; letter-spacing: 3px; color: #a47d74; opacity: 0; animation: s02fade 4.2s ease infinite; }
@keyframes s02up { 0%,24% { opacity: 0; transform: translateY(14px); } 42%,100% { opacity: 1; transform: translateY(0); } }
@keyframes s02fade { 0%,32% { opacity: 0; } 50%,100% { opacity: 1; } }

/* 03 猫与弯月 */
#loader.l-skin-3 { --ls-bg: radial-gradient(ellipse at 50% 30%, #19315c 0%, #0c1a36 55%, #070f22 100%); }
.s03-stage { text-align: center; }
.s03-svg { width: 230px; height: 184px; overflow: visible; }
.s03-moon { filter: drop-shadow(0 0 22px rgba(255,217,184,.35)); animation: s03m 4.4s ease infinite; transform-origin: 98px 68px; }
.s03-cat { fill: #050b1a; stroke: rgba(255,217,184,.25); stroke-width: 1; transform-origin: 92px 136px; animation: s03c 4.4s cubic-bezier(.2,.8,.2,1) infinite; }
.s03-stars circle { fill: #d9ecff; animation: s03tw 2.6s ease-in-out infinite alternate; }
.s03-stars circle:nth-child(2n) { animation-delay: .9s; }
@keyframes s03m { 0% { opacity: 0; transform: scale(.86); } 28%,100% { opacity: 1; transform: scale(1); } }
@keyframes s03c { 0%,18% { opacity: 0; transform: translateY(14px); } 36%,100% { opacity: 1; transform: translateY(0); } }
@keyframes s03tw { from { opacity: .25; } to { opacity: 1; } }
.s03-title { margin-top: 12px; color: #f4f7ff; font-size: 40px; letter-spacing: 8px; animation: s03t 4.4s ease infinite; }
@keyframes s03t { 0%,30% { opacity: 0; transform: translateY(8px); } 50%,100% { opacity: 1; transform: translateY(0); } }

/* 04 一笔流光 */
#loader.l-skin-4 { --ls-bg: radial-gradient(circle at 50% 45%, #fffaf5 0%, #fcefe6 100%); }
.s04-stage { position: relative; width: 440px; height: 190px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.s04-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.s04-svg path { stroke-dasharray: 520; stroke-dashoffset: 520; animation: s04draw 4.4s cubic-bezier(.4,0,.2,1) infinite; }
@keyframes s04draw { 0% { stroke-dashoffset: 520; opacity: 1; } 30% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 1; } }
.s04-title { color: #3d2c36; font-size: 50px; position: relative; }
.s04-ch { opacity: 0; animation: s04ink 4.4s ease infinite; }
.s04-ch:nth-child(1) { animation-delay: .25s; } .s04-ch:nth-child(2) { animation-delay: .4s; } .s04-ch:nth-child(3) { animation-delay: .55s; } .s04-ch:nth-child(4) { animation-delay: .7s; }
@keyframes s04ink { 0% { opacity: 0; transform: scale(1.35); filter: blur(8px); } 14%,100% { opacity: 1; transform: scale(1); filter: blur(0); } }
.s04-en { margin-top: 14px; font: italic 15px/1 "Cormorant Garamond", Georgia, serif; letter-spacing: 3px; color: #b26e5b; opacity: 0; animation: s02fade 4.4s ease infinite 1s; }

/* 05 终端登录 */
#loader.l-skin-5 { --ls-bg: radial-gradient(circle at 50% 40%, #152747 0%, #091326 70%, #060c1a 100%); }
.s05-win { width: min(480px, 86vw); border-radius: 16px; background: rgba(10, 22, 44, .88); border: 1px solid rgba(110, 175, 255, .22); box-shadow: 0 30px 80px rgba(0,0,0,.45), 0 0 50px rgba(70,140,255,.1); overflow: hidden; animation: s05in 4.6s cubic-bezier(.2,.8,.2,1) infinite; font-family: "JetBrains Mono", Consolas, monospace; }
.s05-bar { display: flex; align-items: center; gap: 7px; padding: 11px 15px; background: rgba(255,255,255,.04); border-bottom: 1px solid rgba(255,255,255,.06); }
.s05-bar i { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,.18); }
.s05-bar i:nth-child(1) { background: #ff8a75; } .s05-bar i:nth-child(2) { background: #ffd08a; } .s05-bar i:nth-child(3) { background: #7ee0b8; }
.s05-bar span { margin-left: 8px; font-size: 11px; color: rgba(200,222,255,.5); }
.s05-body { padding: 26px 28px 30px; color: #d8ecff; }
.s05-line1 { font-size: 17px; display: flex; align-items: center; gap: 9px; }
.s05-line1 b { color: #7ef0c4; }
.s05-cmd { display: inline-block; width: 0; overflow: hidden; white-space: nowrap; border-right: 2px solid #7ef0c4; animation: s05type 4.6s steps(6, end) infinite; }
.s05-cur { display: inline-block; width: 9px; height: 19px; background: #7ef0c4; animation: s05blink .8s step-end infinite; margin-left: -9px; }
.s05-out { margin-top: 22px; display: flex; align-items: baseline; gap: 14px; opacity: 0; animation: s05out 4.6s ease infinite; }
.s05-out span { font-size: 36px; color: #ffffff; letter-spacing: 4px; }
.s05-out em { font-style: normal; font-size: 14px; color: #6fb4ff; }
.s05-sub { margin-top: 16px; font-size: 11px; color: rgba(160,200,255,.48); opacity: 0; animation: s05out 4.6s ease infinite .35s; }
@keyframes s05type { 0%,8% { width: 0; } 28%,100% { width: 48px; } }
@keyframes s05blink { 50% { opacity: 0; } }
@keyframes s05out { 0%,30% { opacity: 0; transform: translateY(6px); } 38%,100% { opacity: 1; transform: translateY(0); } }
@keyframes s05in { 0% { opacity: 0; transform: translateY(22px) scale(.97); } 18%,100% { opacity: 1; transform: translateY(0) scale(1); } }

/* 06 百叶晨光 */
#loader.l-skin-6 { --ls-bg: #fff4ec; }
.s06-stage { position: relative; width: 520px; height: 280px; display: flex; align-items: center; justify-content: center; }
.s06-bars { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; }
.s06-bars i { display: block; height: 44px; border-radius: 12px; background: linear-gradient(90deg, #ff9a76, #ffc29e, #ff8568); transform: scaleX(0); opacity: .9; }
.s06-bars i:nth-child(1) { animation: s06bar 4.4s cubic-bezier(.65,0,.35,1) infinite; }
.s06-bars i:nth-child(2) { animation: s06bar 4.4s cubic-bezier(.65,0,.35,1) infinite .12s; }
.s06-bars i:nth-child(3) { animation: s06bar 4.4s cubic-bezier(.65,0,.35,1) infinite .24s; }
.s06-bars i:nth-child(4) { animation: s06bar 4.4s cubic-bezier(.65,0,.35,1) infinite .36s; }
.s06-bars i:nth-child(5) { animation: s06bar 4.4s cubic-bezier(.65,0,.35,1) infinite .48s; }
@keyframes s06bar { 0% { transform: scaleX(0); } 24% { transform: scaleX(1); } 46%,100% { transform: scaleX(1); opacity: .18; } }
.s06-inner { position: relative; z-index: 2; text-align: center; background: rgba(255,247,240,.86); backdrop-filter: blur(8px); border-radius: 24px; padding: 26px 44px; box-shadow: 0 20px 50px rgba(230,120,90,.12); opacity: 0; animation: s06in 4.4s ease infinite; }
.s06-inner .ls-title { color: #3d2a33; }
.s06-line { width: 48px; height: 3px; border-radius: 3px; background: #f07b5c; margin: 16px auto 0; }
@keyframes s06in { 0%,38% { opacity: 0; transform: scale(.95); } 55%,100% { opacity: 1; transform: scale(1); } }

/* 07 流光丝带 */
#loader.l-skin-7 { --ls-bg: linear-gradient(160deg, #fff7f1 0%, #ffe6d7 50%, #ffd4bf 100%); }
.s07-stage { position: relative; width: min(560px, 92vw); height: 240px; display: flex; align-items: center; justify-content: center; }
.s07-svg { position: absolute; left: -5%; width: 110%; top: 0; height: 220px; overflow: visible; }
.s07-path1 { stroke-dasharray: 900; stroke-dashoffset: 900; animation: s07p1 4.2s cubic-bezier(.3,0,.2,1) infinite; }
.s07-path2 { stroke-dasharray: 900; stroke-dashoffset: 900; animation: s07p1 4.2s cubic-bezier(.3,0,.2,1) infinite .15s; }
@keyframes s07p1 { 0% { stroke-dashoffset: 900; } 34%,100% { stroke-dashoffset: 0; } }
.s07-title { position: relative; z-index: 2; color: #3f2933; font-size: 52px; text-shadow: 0 4px 24px rgba(255,245,238,.9); }
.s07-title .ls-ch { opacity: 0; animation: s07ch 4.2s ease infinite; }
.s07-title .ls-ch:nth-child(1) { animation-delay: .5s; } .s07-title .ls-ch:nth-child(2) { animation-delay: .64s; } .s07-title .ls-ch:nth-child(3) { animation-delay: .78s; } .s07-title .ls-ch:nth-child(4) { animation-delay: .92s; }
@keyframes s07ch { 0% { opacity: 0; transform: translateY(16px); } 18%,100% { opacity: 1; transform: translateY(0); } }

/* 08 星轨罗盘 */
#loader.l-skin-8 { --ls-bg: radial-gradient(circle at 50% 50%, #16294f 0%, #0a1630 60%, #060d1d 100%); }
.s08-stage { position: relative; width: 340px; height: 340px; display: flex; align-items: center; justify-content: center; }
.s08-svg { position: absolute; inset: 0; width: 100%; height: 100%; animation: s08fade 4.4s ease infinite; }
.s08-spin { transform-origin: 170px 170px; animation: s08spin 24s linear infinite; }
.s08-ring-slow { transform-origin: 170px 170px; animation: s08spin 90s linear infinite reverse; }
.s08-star { position: absolute; top: -6px; font-size: 24px; color: #ffd79a; text-shadow: 0 0 18px rgba(255,215,154,.9); animation: s08tw 2s ease-in-out infinite alternate; }
.s08-title { position: relative; color: #f7f2ea; font-size: 38px; letter-spacing: 6px; opacity: 0; animation: s08t 4.4s ease infinite; }
@keyframes s08fade { 0% { opacity: 0; transform: scale(.92); } 24%,100% { opacity: 1; transform: scale(1); } }
@keyframes s08spin { to { transform: rotate(360deg); } }
@keyframes s08tw { from { opacity: .45; transform: scale(.85); } to { opacity: 1; transform: scale(1.12); } }
@keyframes s08t { 0%,20% { opacity: 0; letter-spacing: 18px; } 45%,100% { opacity: 1; letter-spacing: 6px; } }

/* 09 翻牌字卡 */
#loader.l-skin-9 { --ls-bg: linear-gradient(180deg, #fdf3ec 0%, #f6e5da 100%); }
.s09-stage { text-align: center; }
.s09-cards { display: flex; gap: 14px; perspective: 900px; }
.s09-card { width: 76px; height: 98px; background: #ffffff; border-radius: 14px; box-shadow: 0 16px 32px rgba(160,95,75,.14), inset 0 -3px 0 #efe0d6; display: flex; align-items: center; justify-content: center; transform-origin: center; transform: rotateX(-90deg); animation: s09flip 4.4s cubic-bezier(.2,.8,.2,1) infinite; }
.s09-card:nth-child(2) { animation-delay: .18s; } .s09-card:nth-child(3) { animation-delay: .36s; } .s09-card:nth-child(4) { animation-delay: .54s; }
.s09-face span { font: 400 44px/1 "LXGW WenKai", serif; color: #3d2b34; }
.s09-sub { margin-top: 26px; font: 11px/1 "JetBrains Mono", monospace; letter-spacing: 4px; color: #a47c72; opacity: 0; animation: s02fade 4.4s ease infinite .8s; }
@keyframes s09flip { 0% { transform: rotateX(-90deg); opacity: 0; } 18%,100% { transform: rotateX(0deg); opacity: 1; } }

/* 10 晚霞拍立得 */
#loader.l-skin-10 { --ls-bg: radial-gradient(circle at 50% 30%, #fff8f0 0%, #f7e3d4 100%); }
.s10-stage { display: flex; align-items: center; justify-content: center; }
.s10-pola { width: 236px; padding: 14px 14px 20px; background: #fffdfa; border-radius: 8px; box-shadow: 0 26px 60px rgba(130,80,60,.2); text-align: center; animation: s10in 4.4s cubic-bezier(.2,.8,.2,1) infinite; }
.s10-photo { position: relative; width: 208px; height: 208px; border-radius: 4px; overflow: hidden; background: linear-gradient(180deg, #8d6ba8 0%, #e87d78 42%, #ffaf7b 75%, #ffd7a8 100%); }
.s10-photo::after { content: ""; position: absolute; inset: 0; background: #dcd6d2; animation: s10dev 4.4s ease infinite; }
.s10-sun { position: absolute; left: 50%; top: 58%; width: 58px; height: 58px; margin-left: -29px; border-radius: 50%; background: #ffe3ae; box-shadow: 0 0 30px rgba(255,227,174,.8); }
.s10-cap { margin-top: 16px; font-size: 16px; color: #4b343e; letter-spacing: 2px; }
@keyframes s10in { 0% { opacity: 0; transform: translateY(90px) rotate(6deg); } 26%,100% { opacity: 1; transform: translateY(0) rotate(-3deg); } }
@keyframes s10dev { 0%,22% { opacity: 1; } 55%,100% { opacity: 0; } }

/* 11 呼吸水晕 */
#loader.l-skin-11 { --ls-bg: radial-gradient(circle at 50% 50%, #fff7f2 0%, #ffe8dc 100%); }
.s11-stage { position: relative; width: 360px; height: 360px; display: flex; align-items: center; justify-content: center; }
.s11-h { position: absolute; width: 240px; height: 240px; border-radius: 50%; background: radial-gradient(circle, rgba(255,140,100,.42) 0%, rgba(255,154,116,0) 70%); animation: s11rip 4.2s ease-out infinite; }
.s11-h.h2 { background: radial-gradient(circle, rgba(110,175,255,.36) 0%, rgba(126,185,255,0) 70%); animation-delay: 1.1s; }
.s11-h.h3 { animation-delay: 2.2s; }
@keyframes s11rip { 0% { transform: scale(.5); opacity: 0; } 25% { opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
.s11-circle { width: 250px; height: 250px; border-radius: 50%; border: 1px solid rgba(235,125,95,.35); background: rgba(255,252,248,.7); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; animation: s11c 4.2s ease infinite; }
.s11-circle .ls-title { font-size: 36px; color: #3f2c35; letter-spacing: 2px; }
@keyframes s11c { 0% { transform: scale(.85); opacity: 0; } 24%,100% { transform: scale(1); opacity: 1; } }

/* 12 竖排朱印 */
#loader.l-skin-12 { --ls-bg: radial-gradient(circle at 40% 40%, #fbf6ee 0%, #efe5d7 100%); }
.s12-stage { position: relative; width: 260px; height: 340px; display: flex; align-items: center; justify-content: center; }
.s12-col { writing-mode: vertical-rl; display: flex; gap: 14px; font-size: 54px; color: #2f2a2e; letter-spacing: 4px; }
.s12-col span { display: inline-block; opacity: 0; animation: s12ch 4.4s ease infinite; }
.s12-col span:nth-child(1) { animation-delay: .1s; } .s12-col span:nth-child(2) { animation-delay: .28s; } .s12-col span:nth-child(3) { animation-delay: .46s; } .s12-col span:nth-child(4) { animation-delay: .64s; }
@keyframes s12ch { 0% { opacity: 0; transform: translateY(-14px); } 16%,100% { opacity: 1; transform: translateY(0); } }
.s12-seal { position: absolute; right: 52px; bottom: 40px; width: 38px; height: 38px; border-radius: 5px; background: #c93b2b; color: #fff7ee; font-size: 23px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(201,59,43,.28); transform: rotate(-8deg) scale(1.6); opacity: 0; animation: s12seal 4.4s cubic-bezier(.2,.8,.2,1) infinite; }
@keyframes s12seal { 0%,38% { opacity: 0; transform: rotate(-8deg) scale(1.6); } 48%,100% { opacity: .94; transform: rotate(-8deg) scale(1); } }
.s12-side { position: absolute; left: 12px; top: 40px; writing-mode: vertical-rl; font: 10px/1 "JetBrains Mono", monospace; letter-spacing: 4px; color: rgba(110,95,90,.5); }

/* 13 马赛克拼格 */
#loader.l-skin-13 { --ls-bg: #fff5ef; }
.s13-stage { position: relative; width: 360px; height: 300px; display: flex; align-items: center; justify-content: center; }
.s13-grid { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(6, 1fr); grid-template-rows: repeat(6, 1fr); gap: 8px; }
.s13-grid i { border-radius: 8px; background: #ff9b7a; opacity: 0; animation: s13cell 4.4s ease infinite; }
.s13-grid i:nth-child(3n) { background: #ffc6a8; animation-delay: .12s; }
.s13-grid i:nth-child(3n+1) { background: #f2785b; animation-delay: .24s; }
.s13-grid i:nth-child(5n) { background: #9ec9ff; animation-delay: .18s; }
.s13-grid i:nth-child(n+8):nth-child(-n+12), .s13-grid i:nth-child(n+14):nth-child(-n+18), .s13-grid i:nth-child(n+20):nth-child(-n+24), .s13-grid i:nth-child(n+26):nth-child(-n+30) { animation-name: s13clear; }
@keyframes s13cell { 0% { opacity: 0; transform: scale(.5); } 18% { opacity: .9; transform: scale(1); } 34%,100% { opacity: .22; transform: scale(1); } }
@keyframes s13clear { 0% { opacity: 0; transform: scale(.5); } 16% { opacity: .85; transform: scale(1); } 32%,100% { opacity: 0; transform: scale(.85); } }
.s13-title { position: relative; z-index: 2; color: #3c2933; font-size: 46px; opacity: 0; animation: s02up 4.4s ease infinite .35s; }

/* 14 夜曲声波 */
#loader.l-skin-14 { --ls-bg: radial-gradient(ellipse at 50% 70%, #1b2c54 0%, #0b1730 60%, #060d1e 100%); }
.s14-stage { text-align: center; }
.s14-title { color: #eef5ff; font-size: 46px; letter-spacing: 8px; animation: s14b 2.8s ease-in-out infinite alternate; }
.s14-bars { display: flex; align-items: center; justify-content: center; gap: 9px; height: 90px; margin: 30px 0 20px; }
.s14-bars i { width: 7px; height: 26px; border-radius: 6px; background: linear-gradient(180deg, #86c5ff, #ff9b85); animation: s14eq 1.4s ease-in-out infinite alternate; }
.s14-bars i:nth-child(1) { animation-delay: 0s; } .s14-bars i:nth-child(2) { animation-delay: .2s; } .s14-bars i:nth-child(3) { animation-delay: .45s; } .s14-bars i:nth-child(4) { animation-delay: .12s; } .s14-bars i:nth-child(5) { animation-delay: .6s; } .s14-bars i:nth-child(6) { animation-delay: .3s; } .s14-bars i:nth-child(7) { animation-delay: .52s; } .s14-bars i:nth-child(8) { animation-delay: .15s; } .s14-bars i:nth-child(9) { animation-delay: .38s; }
.s14-sub { font: 11px/1 "JetBrains Mono", monospace; color: rgba(175,205,255,.55); letter-spacing: 1.5px; }
@keyframes s14eq { from { height: 16px; } to { height: 76px; } }
@keyframes s14b { from { opacity: .78; } to { opacity: 1; } }

/* 15 光影双扉 */
#loader.l-skin-15 { --ls-bg: #0b1834; }
.s15-stage { position: relative; width: 100%; height: 100%; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.s15-bg { position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, #fff7ea 0%, #ffd2b8 45%, #ff9878 100%); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.s15-bg .ls-title { color: #4a2b2b; font-size: 48px; letter-spacing: 4px; position: relative; }
.s15-sun { width: 92px; height: 92px; border-radius: 50%; background: #fff4d6; box-shadow: 0 0 60px rgba(255,244,214,.95); margin-bottom: 30px; }
.s15-door { position: absolute; top: 0; bottom: 0; width: 50.5%; }
.s15-door.d-left { left: 0; background: linear-gradient(90deg, #09142b, #162c56); border-right: 1px solid rgba(140,190,255,.4); animation: s15l 4.8s cubic-bezier(.65,0,.35,1) infinite; }
.s15-door.d-right { right: 0; background: linear-gradient(90deg, #ffbc9e, #ff8f6d); border-left: 1px solid rgba(255,255,255,.5); animation: s15r 4.8s cubic-bezier(.65,0,.35,1) infinite; }
@keyframes s15l { 0%,16% { transform: translateX(0); } 46%,100% { transform: translateX(-101%); } }
@keyframes s15r { 0%,16% { transform: translateX(0); } 46%,100% { transform: translateX(101%); } }

/* 16 灯泡点阵 */
#loader.l-skin-16 { --ls-bg: radial-gradient(circle at 50% 40%, #1b2844 0%, #0c1426 65%, #070b17 100%); }
.s16-stage { text-align: center; }
.s16-dotname { display: flex; gap: 22px; justify-content: center; margin-bottom: 34px; }
.s16-letter { display: grid; grid-template-columns: repeat(5, 10px); gap: 6px; }
.s16-letter i { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,.08); transition: background .3s; }
.s16-letter i.on { background: #ffbe6b; box-shadow: 0 0 12px rgba(255,190,107,.75); animation: s16pop 1.6s ease-in-out infinite alternate; }
@keyframes s16pop { from { box-shadow: 0 0 6px rgba(255,190,107,.5); } to { box-shadow: 0 0 16px rgba(255,190,107,.95); } }
.s16-title { color: #fff1de; font-size: 42px; letter-spacing: 10px; opacity: 0; animation: s02up 4s ease infinite .6s; }

/* 17 星尘落纱 */
#loader.l-skin-17 { --ls-bg: linear-gradient(180deg, #081226 0%, #122449 72%, #1b3568 100%); }
.s17-stage { position: relative; width: 420px; height: 340px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.s17-dust { position: absolute; inset: 0; }
.s17-dust i { position: absolute; top: -12px; width: 3px; height: 3px; border-radius: 50%; background: #cfe6ff; box-shadow: 0 0 8px rgba(180,220,255,.8); animation: s17fall 4s linear infinite; }
.s17-glow { position: absolute; bottom: 64px; width: 330px; height: 56px; border-radius: 50%; background: radial-gradient(ellipse, rgba(140,195,255,.45) 0%, rgba(255,175,145,.2) 45%, transparent 72%); }
.s17-title { position: relative; z-index: 2; margin-bottom: 20px; color: #f2f7ff; font-size: 44px; letter-spacing: 8px; opacity: 0; animation: s02up 4.2s ease infinite .3s; }
@keyframes s17fall { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 85% { opacity: .7; } 100% { transform: translateY(280px); opacity: 0; } }

/* 18 手帖书签 */
#loader.l-skin-18 { --ls-bg: linear-gradient(135deg, #fff8f2 0%, #f8e9dc 100%); }
.s18-stage { display: flex; align-items: center; gap: 34px; background: #fffdf9; padding: 38px 48px; border-radius: 10px; box-shadow: 0 22px 54px rgba(150,95,70,.12), 0 0 0 1px rgba(210,170,150,.18); position: relative; }
.s18-bm { align-self: flex-start; margin-top: -38px; width: 44px; height: 136px; background: linear-gradient(180deg, #ff8b68, #f06c52); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%); display: flex; justify-content: center; padding-top: 28px; transform-origin: top center; animation: s18sw 3.4s ease-in-out infinite alternate; }
.s18-bm span { writing-mode: vertical-rl; color: #fff7f0; font-size: 18px; letter-spacing: 4px; }
.s18-txt .ls-title { color: #3c2a33; font-size: 42px; }
.s18-sub { margin-top: 12px; font-size: 12px; letter-spacing: 2px; color: #a57d72; }
@keyframes s18sw { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }

/* 19 棱镜色散 */
#loader.l-skin-19 { --ls-bg: linear-gradient(180deg, #fffaf6 0%, #f5ece6 100%); }
.s19-stage { position: relative; width: min(600px, 92vw); height: 280px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 18px; }
.s19-svg { position: absolute; left: 0; top: -10px; width: 100%; height: 260px; overflow: visible; }
.s19-tri { stroke-dasharray: 600; stroke-dashoffset: 600; animation: s19tri 4.4s ease infinite; }
.s19-in { stroke: #ffe9dc; stroke-dasharray: 300; stroke-dashoffset: 300; filter: drop-shadow(0 0 6px rgba(255,180,140,.6)); animation: s19in 4.4s ease infinite; }
.s19-fan { transform-origin: 326px 124px; transform: scaleX(0); animation: s19fan 4.4s ease infinite; }
@keyframes s19tri { 0% { stroke-dashoffset: 600; } 25%,100% { stroke-dashoffset: 0; } }
@keyframes s19in { 0%,8% { stroke-dashoffset: 300; } 28%,100% { stroke-dashoffset: 0; } }
@keyframes s19fan { 0%,26% { transform: scaleX(0); opacity: 0; } 46%,100% { transform: scaleX(1); opacity: 1; } }
.s19-title { position: relative; z-index: 2; color: #3a2b35; font-size: 42px; letter-spacing: 8px; text-shadow: 0 2px 18px rgba(255,250,246,.95); opacity: 0; animation: s02up 4.4s ease infinite .8s; }

/* 20 四时之窗 */
#loader.l-skin-20 { --ls-bg: radial-gradient(circle at 50% 45%, #fff5ee 0%, #ffe3d1 100%); }
.s20-stage { position: relative; width: 380px; height: 380px; display: flex; align-items: center; justify-content: center; }
.s20-grid { position: absolute; width: 240px; height: 240px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; animation: s20burst 4.8s cubic-bezier(.65,0,.35,1) infinite; }
.s20-w { border-radius: 22px; position: relative; overflow: hidden; box-shadow: 0 10px 26px rgba(120,70,60,.16); }
.s20-w i { position: absolute; left: 50%; top: 50%; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; background: rgba(255,255,255,.85); animation: s20orb 4.8s ease-in-out infinite; }
.s20-w.w1 { background: linear-gradient(180deg, #ffd6ba, #ff9878); }
.s20-w.w2 { background: linear-gradient(180deg, #ffb199, #d9687d); }
.s20-w.w3 { background: linear-gradient(180deg, #0d1d40, #23477f); }
.s20-w.w4 { background: linear-gradient(180deg, #2c538c, #8cc5ff); }
.s20-title { position: relative; z-index: 3; color: #3b2732; font-size: 46px; letter-spacing: 4px; opacity: 0; animation: s20t 4.8s ease infinite; }
@keyframes s20orb { 0%,100% { transform: translateY(12px); } 50% { transform: translateY(-10px); } }
@keyframes s20burst { 0% { transform: scale(.45) rotate(-18deg); opacity: 0; } 20%,38% { transform: scale(1) rotate(0deg); opacity: 1; } 64%,100% { transform: scale(1.28) rotate(0deg); opacity: .16; } }
@keyframes s20t { 0%,44% { opacity: 0; transform: scale(.9); } 62%,100% { opacity: 1; transform: scale(1); } }
@media (max-width: 480px) { #loader.l-skin .ls-stage { transform: scale(0.8); } .s15-stage, .s07-stage, .s19-stage { transform: none; } .s07-title { font-size: 34px; } .s19-title { font-size: 30px; } }

/* 04 一笔流光 · 暗色适配 */
.s04-night-art { display: none; }
#loader.l-skin-4 { background: var(--ls-bg) !important; }
body[data-theme="night"] #loader.l-skin-4 {
  --ls-bg: radial-gradient(circle at 50% 42%, #1a2f58 0%, #0d1c3b 52%, #071124 100%) !important;
}
body[data-theme="night"] #loader.l-skin-4 .s04-day-art { display: none; }
body[data-theme="night"] #loader.l-skin-4 .s04-night-art { display: block; }
body[data-theme="night"] #loader.l-skin-4 .s04-svg path { filter: drop-shadow(0 0 10px rgba(140,200,255,.35)); }
body[data-theme="night"] #loader.l-skin-4 .s04-title { color: #f3f0ff; text-shadow: 0 4px 26px rgba(130,190,255,.22); }
body[data-theme="night"] #loader.l-skin-4 .s04-en { color: #9cc9ff; }
body[data-theme="night"] #loader.l-skin-4 .s04-stage::before {
  content: ""; position: absolute; width: 320px; height: 320px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,190,140,.08) 0%, rgba(130,185,255,.06) 42%, transparent 70%); pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  body[data-theme="night"] #loader.l-skin-4 .s04-stage::before { animation: s04aura 4.4s ease infinite; }
}
@keyframes s04aura { 0% { opacity: .3; transform: scale(.85); } 40%,100% { opacity: 1; transform: scale(1.05); } }
`;

  // 预生成 16 的 5x7 点阵字母 AIYUE
  var DOTMAP = {
    A: ["01110","10001","10001","11111","10001","10001","10001"],
    I: ["11111","00100","00100","00100","00100","00100","11111"],
    Y: ["10001","10001","01010","00100","00100","00100","00100"],
    U: ["10001","10001","10001","10001","10001","10001","01110"],
    E: ["11111","10000","10000","11110","10000","10000","11111"]
  };
  function dotMarkup() {
    var word = "AIYUE";
    var out = "";
    for (var k = 0; k < word.length; k++) {
      var rows = DOTMAP[word[k]];
      out += '<div class="s16-letter">';
      for (var r = 0; r < rows.length; r++) {
        for (var c = 0; c < rows[r].length; c++) {
          out += rows[r][c] === "1" ? '<i class="on"></i>' : "<i></i>";
        }
      }
      out += "</div>";
    }
    return out;
  }

  // 17 星尘随机位置固定下来（不用 JS 随机导致每次不同，使用确定性序列）
  function dustMarkup() {
    var out = "";
    for (var i = 0; i < 18; i++) {
      var left = 8 + ((i * 37) % 86);
      var delay = ((i * 53) % 40) / 10;
      var dur = 3.2 + ((i * 17) % 14) / 10;
      out += '<i style="left:' + left + "%;animation-delay:-" + delay + "s;animation-duration:" + dur + 's"></i>';
    }
    return out;
  }

  function getHtml(id) {
    for (var i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === Number(id)) {
        var h = SKINS[i].html;
        if (SKINS[i].id === 16) h = h.replace('<div class="s16-dotname" id="dots-tmpl"></div>', '<div class="s16-dotname">' + dotMarkup() + "</div>");
        if (SKINS[i].id === 17) h = h.replace('<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>', dustMarkup());
        return h;
      }
    }
    return "";
  }

  function mount(container, id) {
    var skin = null;
    for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === Number(id)) skin = SKINS[i];
    if (!skin) return false;
    container.innerHTML = '<div class="ls-stage">' + getHtml(skin.id) + "</div>";
    var cls = container.className || "";
    cls = cls.split(/\s+/).filter(function (c) { return c && c !== "l-skin" && c.indexOf("l-skin-") !== 0; }).join(" ");
    container.className = (cls ? cls + " " : "") + "l-skin l-skin-" + skin.id;
    return true;
  }

  function ensureCss(doc) {
    if (!doc.getElementById("loader-skins-style")) {
      var st = doc.createElement("style");
      st.id = "loader-skins-style";
      st.textContent = CSS;
      doc.head.appendChild(st);
    }
  }

  root.LoaderSkins = { list: SKINS, css: CSS, mount: mount, ensureCss: ensureCss, DEFAULT_SKIN: 4 };

  // 自动作用于真实主页 #loader
  function bootOnPage() {
    var loader = document.getElementById("loader");
    if (!loader) return;
    ensureCss(document);
    var params = new URLSearchParams(location.search);
    var q = parseInt(params.get("loader") || "", 10);
    var chosen = q >= 1 && q <= 20 ? q : (root.LoaderSkins.DEFAULT_SKIN || 0);
    if (chosen >= 1 && chosen <= 20) {
      mount(loader, chosen);
      root.__loaderSkinActive = chosen;
      if (params.get("loaderHold") === "1") root.__loaderHold = true;
    }
  }
  if (document.getElementById("loader")) bootOnPage();
  else document.addEventListener("DOMContentLoaded", bootOnPage, { once: true });
})(window);
