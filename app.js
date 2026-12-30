(function () {
  "use strict";

  /* ============================================================
     elm.fm 风格主页 · app.js
     原生 JS IIFE，无外部依赖
     ============================================================ */

  const LANG_ORDER = ["zh", "en", "ja"];
  const LANG_LABEL = { zh: "中文", en: "English", ja: "日本語" };
  const THEMES = ["day", "night"];
  const VIEWS = ["home", "writing", "friends", "sky", "about"];
  const TOPICS = ["system", "code", "moon", "net"];
  const EMAIL = "w2638301509@gmail.com";
  const GITHUB = "https://github.com/Linmord";
  const X_URL = "https://x.com/AiTsukixiaolin";
  const SKILLS = "JavaScript · Go · Python · Network · NixOS · MyGo";
  const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const raf = typeof window.requestAnimationFrame === "function"
    ? window.requestAnimationFrame.bind(window)
    : function (cb) { return window.setTimeout(function () { cb(Date.now()); }, 16); };
  const caf = typeof window.cancelAnimationFrame === "function"
    ? window.cancelAnimationFrame.bind(window)
    : function (id) { window.clearTimeout(id); };
  function nowMs() {
    return (window.performance && typeof window.performance.now === "function") ? window.performance.now() : Date.now();
  }
  function $(sel, root) {
    try { return (root || document).querySelector(sel); } catch (e) { return null; }
  }
  function $$(sel, root) {
    try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; }
  }
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }
  function safeInit(name, fn) {
    try {
      fn();
    } catch (err) {
      try { console.warn("[AiTsuki] init module failed: " + name, err); } catch (e) {}
    }
  }

  /* ============================================================
     内容数据 · 首页引句（8 条，三语）
     ============================================================ */

  const HOME_QUOTES = [
    {
      zh: { quote: "月光落在键盘上，\n像一封没有署名的信。\n我把它折好，寄给明早的自己。", title: "凌晨的键盘", date: "2026.12.21" },
      en: { quote: "Moonlight settles on the keyboard\nlike a letter with no signature.\nI fold it for the morning.", title: "The keyboard at midnight", date: "21 Dec 2026" },
      ja: { quote: "月光がキーボードに降りて、\n差出人のない手紙みたいに。\n朝の私へ、そっと折っておく。", title: "深夜のキーボード", date: "2026.12.21" }
    },
    {
      zh: { quote: "雨把城市的声音调低了一格，\n窗台上的猫，\n替我听完了整首歌。", title: "雨天的音量", date: "2026.11.08" },
      en: { quote: "Rain turns the city down a notch.\nOn the windowsill, the cat\nlistens to the song through for me.", title: "Rain-day volume", date: "8 Nov 2026" },
      ja: { quote: "雨が街の音をひとつ下げる。\n窓辺の猫が、私のかわりに\n最後まで歌を聴いてくれた。", title: "雨の日の音量", date: "2026.11.08" }
    },
    {
      zh: { quote: "终电驶过之后，\n站台只剩下自动贩卖机的灯。\n我忽然觉得，晚一点回家也很好。", title: "末班电车", date: "2026.10.17" },
      en: { quote: "After the last train passes,\nonly the vending machine stays lit.\nI think: going home late isn't so bad.", title: "The last train", date: "17 Oct 2026" },
      ja: { quote: "終電が過ぎたホームには、\n自販機の灯りだけが残る。\n少し遅い帰りも、悪くない。", title: "終電のあと", date: "2026.10.17" }
    },
    {
      zh: { quote: "山把云举到半腰，\n风从松针间穿过时，\n像有人轻轻翻了一页旧书。", title: "山中一日", date: "2026.09.26" },
      en: { quote: "The mountain lifts the clouds to its waist.\nWhen wind slips between the pines,\nit sounds like someone turning an old page.", title: "A day in the hills", date: "26 Sep 2026" },
      ja: { quote: "山が雲を腰のあたりまで抱き上げ、\n松の葉を抜ける風は、\n古い本をめくる音に似ていた。", title: "山の一日", date: "2026.09.26" }
    },
    {
      zh: { quote: "把域名指向月亮，\n把白昼留给配置文件。\n凌晨三点，世界只剩终端在呼吸。", title: "月光的解析记录", date: "2026.08.14" },
      en: { quote: "Point the domain at the moon,\nleave daylight to the config files.\nAt three a.m., only the terminal breathes.", title: "An A record for moonlight", date: "14 Aug 2026" },
      ja: { quote: "ドメインを月へ向けて、\n白昼は設定ファイルに預ける。\n午前三時、世界には端末の息だけ。", title: "月光のAレコード", date: "2026.08.14" }
    },
    {
      zh: { quote: "雪下得很轻，\n像系统里一条没有报错的日志。\n我站在窗前，签收了整个冬天。", title: "无事的雪", date: "2026.12.07" },
      en: { quote: "The snow falls softly,\nlike a log line with no errors.\nI stand by the window and sign for winter.", title: "Snow without incident", date: "7 Dec 2026" },
      ja: { quote: "雪は静かに降りて、\nエラーのないログみたいだ。\n窓辺で、冬をひとつ受け取る。", title: "何事もない雪", date: "2026.12.07" }
    },
    {
      zh: { quote: "茶凉到第二口的时候，\n窗外的天色刚好换成暮色。\n原来等待也可以没有目的。", title: "第二口茶", date: "2026.11.23" },
      en: { quote: "By the second sip, the tea has cooled,\nand the sky outside has turned to dusk.\nIt seems waiting needs no reason.", title: "The second sip", date: "23 Nov 2026" },
      ja: { quote: "二口目の頃にはお茶が冷めて、\n窓の外はちょうど夕暮れ。\n待つことに、理由なんていらない。", title: "二口目のお茶", date: "2026.11.23" }
    },
    {
      zh: { quote: "海把傍晚折成很多层，\n每一层都藏着一小片蓝。\n我把没说完的话，留给了潮声。", title: "傍晚的海", date: "2026.10.03" },
      en: { quote: "The sea folds evening into many layers,\neach one keeping a little blue.\nI leave my unfinished words to the tide.", title: "Evening sea", date: "3 Oct 2026" },
      ja: { quote: "海は夕暮れを幾重にも折りたたみ、\nその一枚ごとに青を隠している。\n言えなかった言葉は、波に預けた。", title: "夕暮れの海", date: "2026.10.03" }
    }
  ];

  /* ============================================================
     界面文案 · 三语
     ============================================================ */

  const I18N = {
    zh: {
      langLabel: "中文",
      docTitle: "AiTsuki · 爱月",
      brandAria: "AiTsuki 首页",
      nav: { writing: "Writing", friends: "Friends", sky: "Sky", about: "About" },
      themeLight: "光",
      themeDark: "暗",
      friendsTitle: "友链与角落",
      friendsSub: "喜欢的一些小站与社区，也欢迎把月光和链接交换给我。",
      friendsCopied: "友链信息已复制",
      personaTitleLight: "光之我",
      personaTitleDark: "暗之我",
      personaDescLight: "一面粉橘，像橘子汽水与午后的风——明亮、温热、愿意对世界微笑。",
      personaDescDark: "一面黑蓝，像深夜终端里的月光——安静、清醒、在独处里发光。",
      personaHintLight: "翻到暗之面看看 →",
      personaHintDark: "← 回到光之面看看",
      quoteTitle: "点击换一句",
      kindEssay: "手札",
      kindProject: "项目",
      writingTitle: "手札与作品",
      topics: { all: "全部", lead: "关于", system: "系统与运维", code: "代码与工具", moon: "月光与日常", net: "网络与域名" },
      aboutTitle: "关于爱月",
      aboutBio: [
        "爱月是我，小林是我，摸摸冰是我，Linmod也是我，我是一个混乱又冲动的存在，我一直在寻找心里的答案。",
        "这个网站就像我摊开的一本草稿本。我在这里记录一些琐碎无章的文字：折腾系统时踩过的坑、半夜冒出来的怪念头、海边的风、某天的月亮，或者一些连我自己都觉得没头没尾的心情。它们不成体系，也谈不上有用，过几天再看，也许连我自己都会笑。",
        "管它叫手札、日记还是碎碎念都好。我不确定以后回头看，这里会记下些什么——也许没有什么了不起的句子，至少留下些我活过的痕迹。"
      ],
      linkLabels: { github: "GitHub", x: "X", blog: "博客", email: "邮箱" },
      copy: "复制",
      emailCopied: "邮箱已复制",
      close: "关闭",
      skySub: "星盘上的每一个光点是一篇记录，落在写下它那天地球所在的位置。",
      poem: "我们抬头量了量夜色有多远，\n却忘了月光早已落在肩上。",
      poemSub: "中文"
    },
    en: {
      langLabel: "English",
      docTitle: "AiTsuki · Aiyue",
      brandAria: "AiTsuki home",
      nav: { writing: "Writing", friends: "Friends", sky: "Sky", about: "About" },
      themeLight: "Light",
      themeDark: "Dark",
      friendsTitle: "Friends & Corners",
      friendsSub: "Corners I love online — and friends I'd love to link with.",
      friendsCopied: "Link info copied",
      personaTitleLight: "The Light in Me",
      personaTitleDark: "The Night in Me",
      personaDescLight: "Peach and tangerine light — bright, warm, ready to smile at the world.",
      personaDescDark: "Deep midnight blue — quiet, lucid, glowing softly in the dark.",
      personaHintLight: "Meet my dark side →",
      personaHintDark: "← Back to my light side",
      quoteTitle: "Click for another line",
      kindEssay: "Essay",
      kindProject: "Project",
      writingTitle: "Notes & Works",
      topics: { all: "All", lead: "On", system: "Systems & Ops", code: "Code & Tools", moon: "Moonlight & Days", net: "Networks & Domains" },
      aboutTitle: "About Aiyue",
      aboutBio: [
        "Aiyue is me, Xiaolin is me, Momobing is me, and Linmod is me too. I am a chaotic, impulsive being, and I am always searching for the answer in my heart.",
        "This website is like a rough draft notebook spread open. Here I write down scattered pieces: the pits I fall into while messing with systems, strange thoughts that show up at midnight, the sea breeze, the moon on a certain night, and moods that even I find hard to place. They follow no system and serve no grand purpose; looking back a few days later, maybe even I will laugh.",
        "Call them notes, a diary, or ramblings — the name does not matter much. I do not know what I will find here when I look back one day. Maybe nothing remarkable, just some trace that I was alive."
      ],
      linkLabels: { github: "GitHub", x: "X", blog: "Blog", email: "Email" },
      copy: "Copy",
      emailCopied: "Email copied",
      close: "Close",
      skySub: "Every point on the chart is a record, set where the Earth stood on the day it was written.",
      poem: "We looked up to see how far the night had gone,\nand forgot the moon was already on our shoulders.",
      poemSub: "English"
    },
    ja: {
      langLabel: "日本語",
      docTitle: "AiTsuki · 愛月",
      brandAria: "AiTsuki ホーム",
      nav: { writing: "書くこと", friends: "友達", sky: "空", about: "私について" },
      themeLight: "光",
      themeDark: "暗",
      friendsTitle: "友達と居場所",
      friendsSub: "好きな場所と、リンクを交換する仲間たち。",
      friendsCopied: "リンク情報をコピーしました",
      personaTitleLight: "光の私",
      personaTitleDark: "影の私",
      personaDescLight: "みかん色の光。明るくて、あたたかくて、世界に微笑む私。",
      personaDescDark: "深夜の青。静かで、澄んでいて、暗闇の中でそっと光る私。",
      personaHintLight: "暗の私へ →",
      personaHintDark: "← 光の私へ",
      quoteTitle: "クリックで次の一句へ",
      kindEssay: "手札",
      kindProject: "作品",
      writingTitle: "手札と作品",
      topics: { all: "すべて", lead: "について", system: "システムと運用", code: "コードと道具", moon: "月明かりと日常", net: "ネットとドメイン" },
      aboutTitle: "愛月について",
      aboutBio: [
        "愛月も私で、小林も私で、摸摸冰も私で、Linmodも私。混乱していて衝動的な存在で、ずっと心の中の答えを探している。",
        "このサイトは、私が広げたままにした下書きノートみたいなもの。ここには、システムをいじってつまずいた記録、真夜中に浮かぶ変な考え、海からの風、ある日の月、自分でもよく分からない気持ちを書き留めている。体系なんてなくて、特に役に立つわけでもない。数日後に見返したら、自分で笑ってしまうかもしれない。",
        "手札でも、日記でも、つぶやきでも、呼び方はなんでもいい。将来ここを見返したとき、何が残っているのか、私にも分からない。大した言葉はないかもしれないけれど、せめて、私が生きてきた痕跡を残しておく。"
      ],
      linkLabels: { github: "GitHub", x: "X", blog: "ブログ", email: "メール" },
      copy: "コピー",
      emailCopied: "メールをコピーしました",
      close: "閉じる",
      skySub: "星盤のひとつひとつの光は記録。書かれたその日、地球があった場所に落ちている。",
      poem: "どれほど遠いのか見ようと\n登って、見るのを忘れていた。",
      poemSub: "日本語"
    }
  };

  /* ============================================================
     内容数据 · 手札与项目（9 条）
     ============================================================ */

  const WRITING = [
    {
      id: "essay-server-room",
      kind: "essay",
      topics: ["system", "moon"],
      date: "2026-12-21",
      sortDate: "2026.12.21",
      quote: {
        zh: "凌晨三点，最后一盏机房的灯还亮在终端里。",
        en: "At three in the morning, the last light in the server room still burns inside a terminal.",
        ja: "午前三時、サーバー室の最後の灯りは、まだ端末の中で点いていた。"
      },
      title: { zh: "凌晨三点的机房", en: "The server room at 3 a.m.", ja: "午前三時のサーバー室" },
      body: {
        zh: [
          "值班楼的走廊已经暗下去，只剩机柜的风扇声，一层一层，把夜推得很远。我推门进去的时候，屏幕的冷光正落在桌角，像一小片没有融化的霜。",
          "日志滚过一行又一行，大多数时候什么也没有发生。可我知道，正是这些安静的时刻，许多看不见的请求才得以抵达它们该去的地方。修好一个很小的告警，世界并不会因此鼓掌，但至少有一个陌生人明早打开页面时，不必遇见错误。",
          "天快亮时，我关掉最后一台显示器。玻璃上映出自己的脸，也映出窗外慢慢变蓝的天。原来守夜并不浪漫，它只是把黑暗坐穿，然后把它交还给清晨。"
        ],
        en: [
          "The corridor had gone dark, and only the fans of the racks kept the night at a distance. When I opened the door, the cold light of the screen rested on the desk like a little patch of frost.",
          "Logs scrolled by, line after line, and most of the time nothing happened. But I knew those quiet hours were what let a thousand unseen requests arrive where they should. Fixing a small alert earns no applause; still, somewhere a stranger will open a page in the morning and meet no error.",
          "Just before dawn I turned off the last monitor. My face appeared in the glass, and behind it the sky was turning blue. Keeping watch is not romantic. You simply sit through the dark until it can be handed back to morning."
        ],
        ja: [
          "廊下の明かりはもう消え、ラックのファンの音だけが夜を遠ざけていた。扉を開けると、画面の青白い光が机の端に霜のように落ちていた。",
          "ログは一行ずつ流れていく。たいていは何も起きない。けれど、この静かな時間があるから、見えないたくさんのリクエストが行くべき場所へ届くのだと思う。小さな警告を直しても誰も褒めてはくれない。それでも、明日の朝どこかの誰かがページを開いたとき、エラーに出会わなければいい。",
          "夜明け前、最後のモニターを消した。ガラスに自分の顔が映り、その向こうで空がゆっくり青くなっていく。夜番はロマンチックではない。ただ暗闇に座り続け、それを朝へ返すだけだ。"
        ]
      }
    },
    {
      id: "ypm-plugin-lingaiyuelx",
      kind: "project",
      topics: ["code", "moon"],
      date: "2026-12-12",
      sortDate: "2026.12.12",
      stars: 53,
      url: "https://github.com/Linmord/ypm-plugin-lingaiyuelx",
      quote: {
        zh: "把散落各处的歌单，重新缝回同一个播放器。",
        en: "Stitch playlists scattered across the web back into a single player.",
        ja: "あちこちに散らばったプレイリストを、ひとつのプレイヤーへ縫い直す。"
      },
      title: { zh: "ypm-plugin-lingaiyuelx", en: "ypm-plugin-lingaiyuelx", ja: "ypm-plugin-lingaiyuelx" }
    },
    {
      id: "essay-moon-stylesheet",
      kind: "essay",
      topics: ["code", "moon"],
      date: "2026-12-07",
      sortDate: "2026.12.07",
      quote: {
        zh: "我把月亮写进样式表，把白昼留给配置文件。",
        en: "I write the moon into the stylesheet and leave daylight to the config files.",
        ja: "月をスタイルシートに書き、白昼は設定ファイルに残しておく。"
      },
      title: { zh: "月光样式表", en: "A stylesheet for moonlight", ja: "月光のスタイルシート" },
      body: {
        zh: [
          "夜里写前端的时候，我总喜欢先调背景色。把亮度压低一点，再压低一点，直到屏幕像一扇朝向深夜的窗。月光不适合纯白，它应该是带一点蓝的灰，落在字与字之间，像没有说出口的停顿。",
          "白天的页面要清楚、要利落，要让每个人一眼找到按钮。可到了夜里，我希望它肯慢下来。圆角、阴影、一像素的边线，都是很小的东西，却决定了一个人深夜打开网页时，是被灯光照着，还是被灯光安慰。",
          "配置文件里写着端口、路径和密钥，它们负责让世界正常运转。至于那些没法配置的部分——比如窗外的月色，比如看见一句旧诗时忽然安静下来的心——就交给样式表吧。它不解释任何事，只负责让它好看一点。"
        ],
        en: [
          "When I write front-end code at night, I always adjust the background first. A little darker, then a little darker, until the screen is a window facing the small hours. Moonlight is never pure white; it is grey with a trace of blue, resting between letters like a pause left unsaid.",
          "By day a page should be clear and quick, every button found at a glance. At night I want it to slow down. Rounded corners, shadows, a one-pixel line: small things, yet they decide whether someone opening a page late at night is lit by the screen or comforted by it.",
          "Config files hold ports, paths and keys; they keep the world running. The parts that cannot be configured—the moon outside, the sudden quiet of meeting an old poem—I leave to the stylesheet. It explains nothing. It only makes things a little more bearable to look at."
        ],
        ja: [
          "夜にフロントエンドを書くとき、私はまず背景色をいじる。少し暗く、もう少し暗く。画面が深夜に向かう窓になるまで。月光は純白じゃない。青みを帯びた灰色で、文字と文字のあいだに、言えなかった間のように落ちる。",
          "昼のページは明快でなければならない。ボタンは一目で見つかるように。でも夜は、少しだけゆっくりでいい。角丸も影も一ピクセルの線も、深夜にページを開いた人を、画面の光が照らすのか、そっと包むのかを決める。",
          "設定ファイルにはポートとパスと鍵を書く。世界を動かすのはその役目だ。設定できないもの——窓の外の月や、古い詩を読んで急に静かになる心は、スタイルシートに任せる。何も説明せず、ただ少し見やすくしてくれる。"
        ]
      }
    },
    {
      id: "essay-eleven-umbrellas",
      kind: "essay",
      topics: ["moon"],
      date: "2026-11-18",
      sortDate: "2026.11.18",
      quote: {
        zh: "十一把伞挂在行李架上的时候，列车刚好开到终点。",
        en: "Eleven umbrellas hung from the luggage rack just as the train pulled into its last stop.",
        ja: "十一本の傘が荷棚に掛けられたとき、列車はちょうど終点に着いた。"
      },
      title: { zh: "十一把伞", en: "Eleven umbrellas", ja: "十一本の傘" },
      body: {
        zh: [
          "雨天的车厢总有一种临时的亲密。湿漉漉的伞尖滴着水，陌生人把肩膀收得很紧，谁也不看谁，却一起听同一场雨敲在车顶。到站前，我数了数头顶的行李架，十一把伞，颜色都很安静。",
          "车门打开，人们一把一把把它们取走，像取走各自那一小段雨天。最后剩下的一把是透明的，挂在最里面，随着车厢轻轻晃动。我忽然想，它是不是也在等一个不会回来的人，还是主人只是太急着回家，把雨忘在了车上。",
          "列车到终点时，乘务员把它收进了失物招领。我没有拍照，也没有提醒谁。只是走出车站的时候，觉得这场雨下得很好——它让那么多人，在同一节车厢里，短暂地靠得近了一点。"
        ],
        en: [
          "A rainy carriage has a temporary closeness. Wet umbrella tips drip on the floor; strangers draw their shoulders in, look at no one, and listen together to the same rain on the roof. Before my stop I counted the rack above me: eleven umbrellas, all in quiet colours.",
          "The doors opened and one by one they were taken down, each person claiming a small piece of the rain. The last one left was clear, hanging at the far end, swaying with the train. I wondered whether it was waiting for someone who would not return, or whether its owner had simply been in too much of a hurry and left the rain behind.",
          "At the last stop the conductor put it in lost property. I took no photo and warned no one. Only, stepping out of the station, I thought it had been a good rain—it made so many people, in one carriage, briefly a little closer."
        ],
        ja: [
          "雨の日の車内には、一時的な親しさがある。濡れた傘の先から雫が落ち、見知らぬ人たちは肩をすくめて、誰も見ずに、同じ屋根を打つ雨の音を一緒に聴いている。降りる前に荷棚を数えたら、傘が十一本。どれも静かな色をしていた。",
          "扉が開き、人々は一本ずつ傘を取り戻していく。まるでそれぞれの雨の一部を返してもらうように。最後に残ったのは透明な傘で、奥に掛かったまま車体と一緒に揺れていた。誰かを待っているのか、それとも持ち主が帰りを急ぎすぎて、雨を忘れたのか。",
          "終点で車掌がそれを忘れ物として預かった。写真も撮らず、誰にも声もかけなかった。ただ駅を出るとき、いい雨だったなと思った。たくさんの人が同じ車両で、ほんの少しだけ近くなれた雨だった。"
        ]
      }
    },
    {
      id: "essay-ninth-floor",
      kind: "essay",
      topics: ["moon"],
      date: "2026-11-02",
      sortDate: "2026.11.02",
      quote: {
        zh: "电梯只到九楼，最后三层得自己走上去。",
        en: "The lift only goes to the ninth floor; the last three I climb on foot.",
        ja: "エレベーターは九階まで。最後の三階は、自分の足で上がる。"
      },
      title: { zh: "电梯只到九楼", en: "The lift stops on the ninth floor", ja: "エレベーターは九階まで" },
      body: {
        zh: [
          "搬来这栋楼的第一天，我就知道了电梯的脾气：它只肯到九楼。再往上，是安静的水泥楼梯，转角处有一扇朝北的小窗。每次走到那里，我都会停一秒，看看对面屋顶上的天线和更低处的树。",
          "起初我觉得麻烦，后来却慢慢习惯了这三层楼。它们像一天里被强行留出的空白：不用回消息，不用想下一件事，只要抬脚，一级一级往上。有时手里提着菜，有时抱着刚取的快递，呼吸会乱一点，心却会安静下来。",
          "朋友问我为什么不换一间有直达电梯的房子。我想了想，没回答。很多事其实没有非此即彼的理由，只是住久了，连那三层楼梯也变成了生活的一部分。每晚走到家门口，钥匙还没掏出来，我已经先原谅了今天。"
        ],
        en: [
          "On my first day in this building I learned the lift's temperament: it stops at nine. Above that are quiet concrete stairs, and a small north-facing window on the landing. Every time I reach it I pause for a second to look at the antennas across the roofs and the trees below.",
          "At first it annoyed me. Then I grew used to those three floors. They are a blank space forced into the day: no messages to answer, no next task to plan, only one foot after the other. Sometimes I carry groceries, sometimes a parcel; my breath quickens a little, and my mind grows quiet.",
          "A friend asked why I did not move somewhere with a lift that goes all the way up. I thought about it and said nothing. Not everything needs a reason. After living here long enough, even those three flights have become part of my life. By the time I reach my door, keys still in my pocket, I have already forgiven the day."
        ],
        ja: [
          "この建物に越してきた初日、エレベーターの気性を知った。九階までしか行かないのだ。その上には静かなコンクリートの階段があり、踊り場の北向きの小窓から、向かいの屋根のアンテナと下の木が見える。そこへ来るたび、私は一秒だけ立ち止まる。",
          "最初は面倒だと思った。けれどそのうち、この三階分が好きになった。一日のなかに無理やり空けられた余白のようで、返信も先の予定も要らない。ただ一段ずつ足を上げるだけ。買い物袋を提げている日も、荷物を抱えている日も、息は少し乱れても、心は静かになる。",
          "友人は、なぜ直通のエレベーターがある家に引っ越さないのかと聞いた。少し考えて、何も答えなかった。理由なんてなくてもいい。長く住めば、あの三階分の階段さえ生活の一部になる。家の前に着くころには、鍵を出す前に、もう今日のことを許している。"
        ]
      }
    },
    {
      id: "teleai-maas-magpie-plugin",
      kind: "project",
      topics: ["code", "net"],
      date: "2026-10-28",
      sortDate: "2026.10.28",
      url: "https://github.com/Linmord/teleai-maas-magpie-plugin",
      quote: {
        zh: "给庞大的模型服务，装上一双轻巧的翅膀。",
        en: "Give a vast model service a pair of light wings.",
        ja: "大きなモデルサービスに、軽やかな翼をひとつ。"
      },
      title: { zh: "teleai-maas-magpie-plugin", en: "teleai-maas-magpie-plugin", ja: "teleai-maas-magpie-plugin" }
    },
    {
      id: "essay-domain-moved",
      kind: "essay",
      topics: ["net", "system"],
      date: "2026-10-19",
      sortDate: "2026.10.19",
      quote: {
        zh: "域名指向新家以后，旧地址还替我收了一个月的信。",
        en: "After the domain pointed to a new home, the old address kept collecting letters for me for a month.",
        ja: "ドメインを新しい家に向けたあとも、古い住所は一か月ぶんの手紙を預かっていてくれた。"
      },
      title: { zh: "域名指向新家以后", en: "After the domain moved", ja: "ドメインを引っ越したあと" },
      body: {
        zh: [
          "换服务器的那天晚上，我盯着 DNS 面板看了很久。TTL 还剩最后几分钟，像搬家时贴在旧门上的便条：再等一会儿，新的地址就会生效。可真正让我舍不得的，是那些还没散去的缓存，它们让旧页面在世界的某个角落，又多活了一小会儿。",
          "域名是很奇怪的东西。它明明只是一串字符，却能替一个人保管很多年的入口。博客、照片、写给陌生人的字，全都挂在那几个字母后面。线路切换成功的那一刻，没有烟花，只有一行绿色的解析结果，安静得像一句“到了”。",
          "后来我偶尔还会访问旧 IP，看它慢慢地不再回应。网络把告别做得如此干净：一个 TTL 到期，一次重定向，世界就继续往前。但我会记得那一个月——在我已经搬走以后，还有一台旧机器，替我守着没有来得及改的链接。"
        ],
        en: [
          "The night I moved servers I stared at the DNS panel for a long time. A few minutes of TTL remained, like a note taped to the old door: wait a little, the new address is almost live. What I could not let go of were the lingering caches; they let the old page live on a little longer somewhere in the world.",
          "A domain name is a strange thing. It is only a string of letters, yet it can keep an entrance for someone for years. Blog, photos, words written to strangers—all hang behind those few characters. When the switch finally worked there were no fireworks, only a green line of resolution, quiet as the word 'arrived'.",
          "Sometimes I still visit the old IP and watch it answer less and less. The network makes goodbyes so cleanly: a TTL expires, a redirect happens, and the world moves on. But I will remember that month—after I had already left, an old machine kept watch over the links I had not yet changed."
        ],
        ja: [
          "サーバーを移した夜、私は DNS の画面を長いこと眺めていた。TTL はあと数分。旧居の扉に貼ったメモのようだ。「もう少し待てば、新しい住所になる」。惜しかったのはキャッシュの残りだった。世界のどこかで古いページが、もう少しだけ生き延びる。",
          "ドメインは不思議なものだ。ただの文字列なのに、何年ものあいだ誰かの入口を預かってくれる。ブログも写真も、見知らぬ誰かへ書いた言葉も、みんなその数文字の後ろにぶら下がっている。切り替えが成功した瞬間、花火は上がらず、緑色の解析結果が一行、「着いた」と囁くだけだった。",
          "ときどき古い IP を開いて、応答が少しずつ鈍っていくのを見る。ネットは別れをきれいに片づける。TTL が切れ、リダイレクトが起き、世界は先へ進む。それでもあの一か月を覚えている。もう引っ越したあとで、変えきれないリンクを、古い機械がまだ見守っていてくれたことを。"
        ]
      }
    },
    {
      id: "fanqie-desktop-enhanced",
      kind: "project",
      topics: ["code"],
      date: "2026-09-16",
      sortDate: "2026.09.16",
      url: "https://github.com/Linmord/fanqie-desktop-enhanced",
      quote: {
        zh: "把网页里的一方书房，搬到桌面的一盏灯下。",
        en: "Move a small reading room out of the browser and under a desk lamp.",
        ja: "ウェブの中の小さな書斎を、机の灯りの下へ。"
      },
      title: { zh: "fanqie-desktop-enhanced", en: "fanqie-desktop-enhanced", ja: "fanqie-desktop-enhanced" }
    },
    {
      id: "afu-scale-flutter",
      kind: "project",
      topics: ["code", "system"],
      date: "2026-08-30",
      sortDate: "2026.08.30",
      url: "https://github.com/Linmord/afu-scale-flutter",
      quote: {
        zh: "让体重秤上的数字，安静地流进自己的屏幕。",
        en: "Let the numbers on the scale flow quietly onto my own screen.",
        ja: "体重計の数字を、自分の画面へ静かに流し込む。"
      },
      title: { zh: "afu-scale-flutter", en: "afu-scale-flutter", ja: "afu-scale-flutter" }
    }
  ];

  WRITING.sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
  const writingById = {};
  WRITING.forEach(function (item) { writingById[item.id] = item; });
  function getWritingById(id) { return (id && writingById[id]) ? writingById[id] : null; }

  /* ============================================================
     状态
     ============================================================ */

  const state = {
    lang: "zh",
    theme: "day",
    view: "",
    topic: "all",
    quoteIndex: 0
  };

  let reducedMotion = false;
  let motionQuery = null;
  let langLock = false;
  let langTimerSwitch = null;
  let langTimerHide = null;
  let langTimerUnlock = null;
  let quoteTimer = null;
  let quoteHovered = false;
  let quoteFadeTimer = null;
  let quoteRevealRaf = null;
  let flowFlashTimer = null;
  let toastTimer = null;
  let readerOpenId = null;
  let homeEls = null;
  let writingEls = null;
  let aboutEls = null;
  let friendsEls = null;
  let friendsCopyBound = false;
  let personaFlipBound = false;
  let flowBurstBound = false;
  const MY_LINK_INFO = "名称：小林的记事本\n链接：https://linmod.ee.cd/\n头像：https://linmod.ee.cd/avatar.webp\n简介：小林的碎碎念，记一天是一天。";
  let flowItemsById = {};
  let viewEls = {};
  let navEls = [];
  let brandEl = null;
  let pendingLeaveTimers = new WeakMap();
  let rafId = 0;
  let lastTs = 0;

  function dict() {
    return I18N[state.lang] || I18N.zh;
  }

  function callFlow(method) {
    try {
      const api = window.FlowField;
      if (!api || typeof api[method] !== "function") return;
      const args = Array.prototype.slice.call(arguments, 1);
      api[method].apply(api, args);
    } catch (e) {}
  }

  function getHostname(url) {
    try {
      return new URL(String(url), location.href).hostname;
    } catch (e) {
      const m = String(url || "").match(/^[a-z]+:\/\/([^\/?#:]+)/i);
      return m ? m[1] : String(url || "");
    }
  }

  /* ============================================================
     Friends · 友链
     ============================================================ */

  function initFriends() {
    const grid = $("#friends-grid");
    const title = $("#friends-title");
    const sub = $("#friends-sub");
    const copyBtn = $("#copy-my-link-btn");
    friendsEls = { grid: grid, title: title, sub: sub, copyBtn: copyBtn };
    if (copyBtn && !friendsCopyBound) {
      friendsCopyBound = true;
      copyBtn.addEventListener("click", function () {
        copyToClipboard(MY_LINK_INFO).then(function () {
          showToast(dict().friendsCopied);
        });
      });
    }
    renderFriends();
  }

  function renderFriends() {
    const d = dict();
    const grid = (friendsEls && friendsEls.grid) || $("#friends-grid");
    const title = (friendsEls && friendsEls.title) || $("#friends-title");
    const sub = (friendsEls && friendsEls.sub) || $("#friends-sub");
    if (title) title.textContent = d.friendsTitle;
    if (sub) sub.textContent = d.friendsSub;
    if (!grid) return;
    grid.textContent = "";
    const list = Array.isArray(window.FRIENDS_DATA) ? window.FRIENDS_DATA : [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || typeof item !== "object") continue;
      const name = (state.lang === "en" && item.nameEn) ? item.nameEn : (item.name || "");
      const url = item.url || "#";
      const initial = item.initial || name.charAt(0) || "·";
      const desc = item.desc || {};
      const descText = desc[state.lang] || desc.zh || desc.en || "";
      const card = createEl("a", "friend-card");
      card.href = url;
      card.target = "_blank";
      card.rel = "noopener";

      const avatar = createEl("div", "friend-avatar", initial);
      avatar.style.background = item.color || "#f5c6a5";
      avatar.style.color = "#3b2833";
      if (item.image) {
        const img = document.createElement("img");
        img.className = "friend-avatar-img";
        img.alt = "";
        img.src = item.image;
        img.decoding = "async";
        img.addEventListener("error", function () { img.remove(); });
        avatar.appendChild(img);
      }
      card.appendChild(avatar);

      const info = createEl("div", "friend-info");
      info.appendChild(createEl("h3", "friend-name", name));
      info.appendChild(createEl("p", "friend-desc", descText));
      info.appendChild(createEl("span", "friend-host", getHostname(url)));
      card.appendChild(info);

      grid.appendChild(card);
    }
  }

  /* ============================================================
     Persona · 双面人格翻转徽章
     ============================================================ */

  function initPersona() {
    const flipBtn = $("#persona-flip-btn");
    if (flipBtn && !personaFlipBound) {
      personaFlipBound = true;
      flipBtn.addEventListener("click", function () {
        applyTheme(state.theme === "night" ? "day" : "night", false);
      });
    }
    updatePersonaCopy();
  }

  function updatePersonaCopy() {
    const d = dict();
    const night = state.theme === "night";
    const titleEl = $("#persona-title");
    const descEl = $("#persona-desc");
    const hintEl = $("#persona-flip-hint");
    if (titleEl) titleEl.textContent = night ? d.personaTitleDark : d.personaTitleLight;
    if (descEl) descEl.textContent = night ? d.personaDescDark : d.personaDescLight;
    if (hintEl) hintEl.textContent = night ? d.personaHintDark : d.personaHintLight;
  }

  function initFlowBurst() {
    if (flowBurstBound) return;
    flowBurstBound = true;
    document.addEventListener("click", function (e) {
      if (state.view !== "home" && state.view !== "sky") return;
      const t = e.target;
      if (t && typeof t.closest === "function" && t.closest("a, button, input, textarea, select, label")) return;
      callFlow("burstAt", e.clientX, e.clientY);
    });
  }

  /* ============================================================
     点阵像素 Logo
     ============================================================ */

  const FONT_5X7 = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"]
  };

  const LOGO = (function () {
    const cat = [
      "XX.....XX",
      "XXX...XXX",
      "XXXXXXXXX",
      "XXXXXXXXX",
      "XX.XXX.XX",
      "XX.XXX.XX",
      "XXXXXXXXX",
      "XXXX.XXXX",
      ".XXXXXXX."
    ];
    const text = "AITSUKI";
    const catW = 9;
    const gap = 2;
    const rowOffset = 1;
    const height = 9;
    let width = catW + gap;
    let i;
    for (i = 0; i < text.length; i++) {
      width += (text.charAt(i) === "." ? 2 : 5) + 1;
    }
    width -= 1;
    const rows = [];
    let r, c;
    for (r = 0; r < height; r++) {
      const row = [];
      for (c = 0; c < width; c++) row.push(0);
      rows.push(row);
    }
    for (r = 0; r < cat.length; r++) {
      for (c = 0; c < cat[r].length; c++) {
        if (cat[r].charAt(c) === "X") rows[r][c] = 1;
      }
    }
    let cursor = catW + gap;
    for (i = 0; i < text.length; i++) {
      const ch = text.charAt(i);
      const isDot = ch === ".";
      const w = isDot ? 2 : 5;
      const glyph = isDot ? ["00", "00", "00", "00", "00", "11", "11"] : FONT_5X7[ch];
      if (glyph) {
        for (r = 0; r < 7; r++) {
          for (c = 0; c < w; c++) {
            if (glyph[r] && glyph[r].charAt(c) === "1") rows[rowOffset + r][cursor + c] = 1;
          }
        }
      }
      cursor += w + 1;
    }
    return { width: width, height: height, rows: rows };
  })();

  function drawPixelLogo(canvas, opts) {
    if (!canvas) return;
    let ctx = null;
    try { ctx = canvas.getContext("2d"); } catch (e) { ctx = null; }
    if (!ctx) return;
    opts = opts || {};
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;
    const color = opts.color || "#2a3336";
    const reveal = (typeof opts.reveal === "number") ? Math.max(0, Math.min(1, opts.reveal)) : 1;
    const marginX = w < 260 ? 4 : 12;
    const marginY = h < 60 ? 1 : 6;
    let px = Math.floor(Math.min((w - marginX * 2) / LOGO.width, (h - marginY * 2) / LOGO.height));
    px = Math.max(1, px);
    const totalW = px * LOGO.width;
    const totalH = px * LOGO.height;
    const ox = Math.floor((w - totalW) / 2);
    const oy = Math.floor((h - totalH) / 2);
    const inset = px >= 3 ? 0.5 : 0;
    const size = px - inset * 2;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = color;
    const scan = reveal * (LOGO.width + 6);
    for (let row = 0; row < LOGO.height; row++) {
      for (let col = 0; col < LOGO.width; col++) {
        if (!LOGO.rows[row][col]) continue;
        let alpha = 1;
        if (reveal < 1) {
          alpha = Math.max(0, Math.min(1, (scan - col) / 2.4));
          if (alpha <= 0) continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillRect(ox + col * px + inset, oy + row * px + inset, size, size);
      }
    }
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
  }

  function drawBrandLogo() {
    const canvas = $("#brand-logo");
    if (!canvas) return;
    const light = state.theme === 'night';
    drawPixelLogo(canvas, { color: light ? "#dce5e8" : "#2a3336", reveal: 1 });
  }

  /* ============================================================
     开场 Loader
     ============================================================ */

  function initBoot() {
    const loader = $("#loader");
    const body = document.body;
    if (!loader) {
      body.classList.remove("is-booting");
      return;
    }
    if (loader.classList.contains("is-hidden")) {
      body.classList.remove("is-booting");
      return;
    }
    const canvas = $("#loader-logo");
    let finished = false;
    let bootRaf = 0;
    function finishBoot() {
      if (finished) return;
      finished = true;
      if (bootRaf) { caf(bootRaf); bootRaf = 0; }
      if (canvas) drawPixelLogo(canvas, { color: "#2a3336", reveal: 1 });
      loader.classList.add("is-hidden");
      loader.setAttribute("aria-hidden", "true");
      body.classList.remove("is-booting");
    }
    if (canvas) drawPixelLogo(canvas, { color: "#2a3336", reveal: reducedMotion ? 1 : 0 });
    if (window.__loaderHold) {
      body.classList.remove("is-booting");
      return;
    }
    const duration = reducedMotion ? 1 : 850;
    const start = nowMs();
    function step() {
      if (finished) return;
      const p = duration <= 1 ? 1 : Math.min(1, (nowMs() - start) / duration);
      if (canvas) drawPixelLogo(canvas, { color: "#2a3336", reveal: p });
      if (p < 1) bootRaf = raf(step);
      else bootRaf = 0;
    }
    if (!reducedMotion) {
      bootRaf = raf(step);
    } else if (canvas) {
      drawPixelLogo(canvas, { color: "#2a3336", reveal: 1 });
    }
    window.setTimeout(finishBoot, reducedMotion ? 650 : (window.__loaderSkinActive ? 1900 : 1550));
  }

  /* ============================================================
     首页引句轮换
     ============================================================ */

  function initHome() {
    const box = $("#home-quote-box");
    const quote = $("#home-quote");
    const title = $("#home-title");
    const date = $("#home-date");
    const dots = $("#home-dots");
    if (!box || !quote) return;
    homeEls = { box: box, quote: quote, title: title, date: date, dots: dots };
    quote.style.whiteSpace = "pre-line";
    if (dots) {
      dots.textContent = "";
      for (let i = 0; i < 4; i++) {
        const dot = document.createElement("i");
        dot.setAttribute("aria-hidden", "true");
        dots.appendChild(dot);
      }
    }
    box.style.transition = "opacity .3s ease, filter .3s ease, transform .3s ease";
    box.addEventListener("click", function () {
      advanceQuote(true);
      scheduleQuote(12000);
    });
    box.addEventListener("pointerenter", function () {
      quoteHovered = true;
      clearTimeout(quoteTimer);
      quoteTimer = null;
    });
    box.addEventListener("pointerleave", function () {
      quoteHovered = false;
      if (state.view === "home") scheduleQuote(12000);
    });
    renderQuote(state.quoteIndex, false);
  }

  function advanceQuote(animate) {
    const n = HOME_QUOTES.length;
    if (!n) return;
    state.quoteIndex = (state.quoteIndex + 1) % n;
    renderQuote(state.quoteIndex, animate && !reducedMotion);
  }

  function renderQuote(index, animate) {
    if (!homeEls) return;
    const n = HOME_QUOTES.length;
    if (!n) return;
    const safeIndex = ((index % n) + n) % n;
    state.quoteIndex = safeIndex;
    const d = dict();
    const item = HOME_QUOTES[safeIndex];
    const q = item[state.lang] || item.zh;
    clearTimeout(quoteFadeTimer);
    if (quoteRevealRaf) { caf(quoteRevealRaf); quoteRevealRaf = null; }
    function apply() {
      if (!homeEls) return;
      if (homeEls.quote) {
        homeEls.quote.textContent = state.lang === "en" ? String(q.quote).replace(/\s*\n\s*/g, " ") : String(q.quote).replace(/\s*\n\s*/g, "");
        homeEls.quote.title = d.quoteTitle;
      }
      if (homeEls.title) homeEls.title.textContent = q.title;
      if (homeEls.date) homeEls.date.textContent = q.date;
      if (homeEls.dots) {
        const dots = homeEls.dots.children;
        for (let i = 0; i < dots.length; i++) {
          dots[i].classList.toggle("active", i === safeIndex % dots.length);
        }
      }
    }
    if (!animate) {
      homeEls.box.style.transition = "opacity .3s ease, filter .3s ease, transform .3s ease";
      homeEls.box.style.opacity = "1";
      homeEls.box.style.filter = "blur(0px)";
      homeEls.box.style.transform = "translateY(0)";
      apply();
      return;
    }
    homeEls.box.style.transition = "opacity .3s ease, filter .3s ease, transform .3s ease";
    homeEls.box.style.opacity = "0";
    homeEls.box.style.filter = "blur(8px)";
    homeEls.box.style.transform = "translateY(4px)";
    quoteFadeTimer = setTimeout(function () {
      apply();
      quoteRevealRaf = raf(function () {
        quoteRevealRaf = null;
        if (!homeEls) return;
        homeEls.box.style.opacity = "1";
        homeEls.box.style.filter = "blur(0px)";
        homeEls.box.style.transform = "translateY(0)";
      });
    }, 300);
  }

  function scheduleQuote(delay) {
    clearTimeout(quoteTimer);
    quoteTimer = setTimeout(function () {
      quoteTimer = null;
      if (state.view !== "home") return;
      if (!quoteHovered && !document.hidden) advanceQuote(true);
      scheduleQuote(12000);
    }, delay);
  }

  /* ============================================================
     Writing · 连续文本流 / 主题筛选 / 悬停聚焦 / 阅读器
     ============================================================ */

  function initWriting() {
    const topicBar = $("#topic-bar");
    const streamScroll = $("#stream-scroll");
    const stream = $("#writing-stream");
    const reader = $("#essay-reader");
    const readerClose = $("#reader-close");
    const pageTitle = $("#writing-page-title");
    if (!stream) return;
    writingEls = {
      topicBar: topicBar,
      streamScroll: streamScroll,
      stream: stream,
      reader: reader,
      readerClose: readerClose,
      pageTitle: pageTitle
    };
    if (reader) {
      reader.hidden = true;
      reader.setAttribute("aria-hidden", "true");
    }
    if (topicBar) {
      topicBar.addEventListener("click", function (e) {
        const btn = (e.target && e.target.closest) ? e.target.closest(".topic-link") : null;
        if (!btn || !topicBar.contains(btn)) return;
        setTopic(btn.dataset.topic || "all");
      });
    }
    stream.addEventListener("click", onFlowActivate);
    stream.addEventListener("keydown", onFlowKeydown);
    stream.addEventListener("pointerover", onStreamPointerOver);
    stream.addEventListener("pointerleave", clearStreamHover);
    if (readerClose) readerClose.addEventListener("click", closeReader);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" && e.key !== "Esc") return;
      if (readerOpenId) {
        e.preventDefault();
        closeReader();
      }
    });
    renderTopicBar();
    renderWriting({ preserveScroll: false });
    applyTopicFilter();
  }

  function onFlowActivate(e) {
    if (!writingEls) return;
    const entryEl = (e.target && e.target.closest) ? e.target.closest(".w-entry") : null;
    if (!entryEl || !writingEls.stream.contains(entryEl)) return;
    const item = getWritingById(entryEl.dataset.id);
    if (!item) return;
    e.preventDefault();
    activateWritingItem(item);
  }

  function onFlowKeydown(e) {
    if (!writingEls) return;
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
    const entryEl = (e.target && e.target.closest) ? e.target.closest(".w-entry") : null;
    if (!entryEl || !writingEls.stream.contains(entryEl)) return;
    if (e.target !== entryEl) return;
    const item = getWritingById(entryEl.dataset.id);
    if (!item) return;
    e.preventDefault();
    activateWritingItem(item);
  }

  function activateWritingItem(item) {
    if (!item) return;
    if (item.kind === "project") {
      if (item.url) window.open(item.url, "_blank", "noopener");
    } else {
      openReader(item);
    }
  }

  function onStreamPointerOver(e) {
    if (!writingEls) return;
    const entryEl = (e.target && e.target.closest) ? e.target.closest(".w-entry") : null;
    if (!entryEl || !writingEls.stream.contains(entryEl)) return;
    if (entryEl.style.display === "none") return;
    setStreamHover(entryEl);
  }

  function setStreamHover(entryEl) {
    if (!writingEls) return;
    const stream = writingEls.stream;
    const hovered = $$(".w-entry.is-hovered", stream);
    for (let i = 0; i < hovered.length; i++) {
      if (hovered[i] !== entryEl) hovered[i].classList.remove("is-hovered");
    }
    if (!entryEl || !stream.contains(entryEl)) {
      stream.classList.remove("has-hover");
      return;
    }
    stream.classList.add("has-hover");
    entryEl.classList.add("is-hovered");
  }

  function clearStreamHover() {
    if (!writingEls) return;
    writingEls.stream.classList.remove("has-hover");
    const hovered = $$(".w-entry.is-hovered", writingEls.stream);
    for (let i = 0; i < hovered.length; i++) hovered[i].classList.remove("is-hovered");
  }

  function clearFlowFocus() {
    clearStreamHover();
  }

  function renderWriting(opts) {
    if (!writingEls) return;
    const stream = writingEls.stream;
    const streamScroll = writingEls.streamScroll;
    const oldScroll = streamScroll ? streamScroll.scrollTop : 0;
    clearStreamHover();
    stream.textContent = "";
    flowItemsById = {};
    const d = dict();
    if (writingEls.pageTitle) writingEls.pageTitle.textContent = d.writingTitle;
    WRITING.forEach(function (item) {
      const quote = (item.quote && (item.quote[state.lang] || item.quote.zh)) || "";
      const itemTitle = (item.title && (item.title[state.lang] || item.title.zh)) || item.id;
      const isProject = item.kind === "project";
      const entryEl = document.createElement("article");
      entryEl.className = "w-entry";
      entryEl.dataset.id = item.id;
      entryEl.dataset.kind = item.kind;
      entryEl.dataset.topics = (item.topics || []).join(" ");
      entryEl.tabIndex = 0;
      entryEl.setAttribute("role", isProject ? "link" : "button");
      entryEl.setAttribute("aria-label", itemTitle + " — " + quote);

      const dateEl = createEl("div", "w-entry-date", item.sortDate || "");
      entryEl.appendChild(dateEl);

      const mainEl = createEl("div", "w-entry-main");
      mainEl.appendChild(createEl("h3", "w-entry-title", itemTitle));
      mainEl.appendChild(createEl("p", "w-entry-quote", quote));
      entryEl.appendChild(mainEl);

      const sideEl = createEl("div", "w-entry-side");
      let tagText;
      if (isProject) {
        const star = (item.stars && item.stars > 0) ? "★" + item.stars + " " : "";
        tagText = star + d.kindProject + " ↗";
      } else {
        tagText = d.kindEssay;
      }
      sideEl.appendChild(createEl("span", "w-entry-tag", tagText));
      entryEl.appendChild(sideEl);

      stream.appendChild(entryEl);
      flowItemsById[item.id] = entryEl;
    });
    if (opts && opts.preserveScroll && streamScroll) {
      streamScroll.scrollTop = oldScroll;
      raf(function () { if (streamScroll) streamScroll.scrollTop = oldScroll; });
    }
    applyTopicFilter();
  }

  function renderTopicBar() {
    if (!writingEls || !writingEls.topicBar) return;
    const bar = writingEls.topicBar;
    const d = dict();
    bar.textContent = "";
    const counts = { all: WRITING.length };
    TOPICS.forEach(function (topic) {
      counts[topic] = WRITING.filter(function (item) { return item.topics.indexOf(topic) !== -1; }).length;
    });
    function makeButton(topic) {
      const btn = document.createElement("button");
      btn.type = "button";
      const active = state.topic === topic;
      btn.className = "topic-link" + (active ? " active is-active" : "");
      btn.dataset.topic = topic;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.appendChild(document.createTextNode(d.topics[topic] || topic));
      const sup = document.createElement("sup");
      sup.textContent = String(counts[topic] || 0);
      btn.appendChild(sup);
      return btn;
    }
    bar.appendChild(makeButton("all"));
    TOPICS.forEach(function (topic) {
      bar.appendChild(makeButton(topic));
    });
  }

  function setTopic(topic) {
    if (topic !== "all" && TOPICS.indexOf(topic) === -1) topic = "all";
    state.topic = topic;
    try { if (window.innerWidth <= 820) window.scrollTo(0, 0); } catch (e) {}
    if (writingEls && writingEls.topicBar) {
      const buttons = $$(".topic-link", writingEls.topicBar);
      for (let i = 0; i < buttons.length; i++) {
        const active = buttons[i].dataset.topic === topic;
        buttons[i].classList.toggle("active", active);
        buttons[i].classList.toggle("is-active", active);
        buttons[i].setAttribute("aria-pressed", active ? "true" : "false");
      }
    }
    applyTopicFilter();
  }

  function applyTopicFilter() {
    if (!writingEls) return;
    clearStreamHover();
    const items = $$(".w-entry", writingEls.stream);
    for (let i = 0; i < items.length; i++) {
      const el = items[i];
      const item = getWritingById(el.dataset.id);
      const match = state.topic === "all" || (!!item && item.topics.indexOf(state.topic) !== -1);
      el.style.display = match ? "" : "none";
    }
  }

  function renderReaderContent(item) {
    if (!writingEls || !writingEls.reader || !item) return;
    const reader = writingEls.reader;
    const d = dict();
    const titleEl = $("#reader-title", reader);
    const metaEl = $("#reader-meta", reader);
    const bodyEl = $("#reader-body", reader);
    if (titleEl) titleEl.textContent = (item.title && (item.title[state.lang] || item.title.zh)) || "";
    if (metaEl) {
      const topicNames = (item.topics || []).map(function (t) { return d.topics[t] || t; }).join(" / ");
      metaEl.textContent = item.sortDate + " · " + d.kindEssay + (topicNames ? " · " + topicNames : "");
    }
    if (bodyEl) {
      bodyEl.textContent = "";
      const paras = (item.body && (item.body[state.lang] || item.body.zh)) || [];
      for (let i = 0; i < paras.length; i++) {
        bodyEl.appendChild(createEl("p", "", paras[i]));
      }
    }
  }

  function openReader(item) {
    if (!writingEls || !writingEls.reader || !item) return;
    readerOpenId = item.id;
    renderReaderContent(item);
    const reader = writingEls.reader;
    reader.hidden = false;
    reader.setAttribute("aria-hidden", "false");
    reader.scrollTop = 0;
    const closeBtn = writingEls.readerClose || $("#reader-close", reader);
    if (closeBtn) {
      closeBtn.setAttribute("aria-label", dict().close);
      try { closeBtn.focus({ preventScroll: true }); } catch (e) { try { closeBtn.focus(); } catch (e2) {} }
    }
  }

  function closeReader() {
    if (!writingEls || !writingEls.reader) { readerOpenId = null; return; }
    const reader = writingEls.reader;
    readerOpenId = null;
    reader.hidden = true;
    reader.setAttribute("aria-hidden", "true");
  }

  /* ============================================================
     About
     ============================================================ */

  function initAbout() {
    const title = $("#about-title");
    const bio = $("#about-bio");
    const links = $("#about-links");
    const skills = $("#about-skills");
    if (!title && !bio && !links) return;
    aboutEls = { title: title, bio: bio, links: links, skills: skills };
    renderAbout();
  }

  function renderAbout() {
    if (!aboutEls) return;
    const d = dict();
    if (aboutEls.title) aboutEls.title.textContent = d.aboutTitle;
    if (aboutEls.bio) {
      aboutEls.bio.textContent = "";
      for (let i = 0; i < d.aboutBio.length; i++) {
        aboutEls.bio.appendChild(createEl("p", "", d.aboutBio[i]));
      }
    }
    if (aboutEls.links) {
      aboutEls.links.textContent = "";
      const rows = [
        { label: d.linkLabels.github, text: "@Linmord", href: GITHUB, external: true },
        { label: d.linkLabels.x, text: "@AiTsukixiaolin", href: X_URL, external: true },
        { label: "Telegram", text: "@KobayashiAiTsuki", href: "https://t.me/KobayashiAiTsuki", external: true },
        { label: d.linkLabels.email, text: EMAIL, href: "mailto:" + EMAIL, external: false, copy: true }
      ];
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const rowEl = createEl("div", "link-row");
        rowEl.appendChild(createEl("span", "row-label", row.label));
        const link = createEl("a", "row-link", row.text);
        link.href = row.href;
        if (row.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        if (row.copy) link.style.marginLeft = "auto";
        rowEl.appendChild(link);
        if (row.copy) {
          const btn = createEl("button", "copy-mini", d.copy);
          btn.type = "button";
          btn.style.marginLeft = "12px";
          btn.setAttribute("aria-label", d.copy + " " + EMAIL);
          btn.addEventListener("click", function () {
            copyToClipboard(EMAIL).then(function () {
              showToast(dict().emailCopied);
            });
          });
          rowEl.appendChild(btn);
        }
        aboutEls.links.appendChild(rowEl);
      }
    }
    if (aboutEls.skills) aboutEls.skills.textContent = SKILLS;
  }

  function legacyCopy(text) {
    let ok = false;
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.left = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {
      ok = false;
    }
    return ok;
  }

  function copyToClipboard(text) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }).catch(function () { resolve(legacyCopy(text)); });
      } else {
        resolve(legacyCopy(text));
      }
    });
  }

  function showToast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
      toastTimer = null;
    }, 2400);
  }

  function openExternal(url) {
    if (!url) return;
    try {
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      try { window.open(url, "_blank"); } catch (e2) {}
    }
  }

  /* ============================================================
     Sky · 星盘 Canvas
     ============================================================ */

  const SKY_PALETTES = {
    day: {
      line: "rgba(35,45,48,0.38)", lineSoft: "rgba(35,45,48,0.20)", lineStrong: "rgba(35,45,48,0.62)",
      dust: "45,55,58", beam: "218,226,226", ballHi: "#f8fbfb", ballMid: "#a9b4b6", ballLo: "#4a5558", ballEdge: "#1c2426",
      glow: "255,255,255", shadow: "rgba(20,28,30,0.14)"
    },
    dawn: {
      line: "rgba(44,38,39,0.36)", lineSoft: "rgba(44,38,39,0.18)", lineStrong: "rgba(44,38,39,0.58)",
      dust: "62,48,48", beam: "238,224,217", ballHi: "#fffafa", ballMid: "#b3a7a4", ballLo: "#554a4a", ballEdge: "#211c1d",
      glow: "255,246,238", shadow: "rgba(34,24,24,0.13)"
    },
    dusk: {
      line: "rgba(36,31,34,0.40)", lineSoft: "rgba(36,31,34,0.20)", lineStrong: "rgba(36,31,34,0.64)",
      dust: "52,40,42", beam: "232,220,216", ballHi: "#fffbf8", ballMid: "#ab9e9c", ballLo: "#4e4243", ballEdge: "#1d1719",
      glow: "255,240,230", shadow: "rgba(28,20,22,0.18)"
    },
    night: {
      line: "rgba(210,225,235,0.32)", lineSoft: "rgba(210,225,235,0.15)", lineStrong: "rgba(220,235,245,0.58)",
      dust: "200,220,235", beam: "140,175,200", ballHi: "#f2f8ff", ballMid: "#8fa2b4", ballLo: "#334354", ballEdge: "#0b1219",
      glow: "170,210,240", shadow: "rgba(0,0,0,0.30)"
    }
  };
  function getSkyPalette(theme) {
    return SKY_PALETTES[theme] || SKY_PALETTES.day;
  }

  const SKY_NODE_DEFS = [
    { id: "ypm-plugin-lingaiyuelx", angle: -2.55, rf: 0.93, radius: 10.5 },
    { id: "teleai-maas-magpie-plugin", angle: -1.15, rf: 0.58, radius: 8.6 },
    { id: "fanqie-desktop-enhanced", angle: -0.25, rf: 0.75, radius: 9.5 },
    { id: "afu-scale-flutter", angle: 0.78, rf: 0.93, radius: 10.2 },
    { id: "essay-server-room", angle: 1.86, rf: 0.58, radius: 8.2 },
    { id: "essay-moon-stylesheet", angle: 2.78, rf: 0.75, radius: 9.0 }
  ];

  const DECOR_BALLS = [
    { rf: 0.34, angle: 0.55, radius: 4.6 }, { rf: 0.34, angle: 2.35, radius: 5.2 },
    { rf: 0.54, angle: -2.00, radius: 6.2 }, { rf: 0.54, angle: 0.25, radius: 5.0 }, { rf: 0.54, angle: 2.15, radius: 6.6 },
    { rf: 0.74, angle: -2.65, radius: 7.0 }, { rf: 0.74, angle: -0.85, radius: 5.6 }, { rf: 0.74, angle: 2.20, radius: 6.4 },
    { rf: 0.93, angle: -1.85, radius: 7.2 }, { rf: 0.93, angle: 0.15, radius: 5.8 }, { rf: 0.93, angle: 1.75, radius: 6.8 }, { rf: 0.93, angle: 2.85, radius: 5.0 }
  ];

  const sky = {
    canvas: null,
    ctx: null,
    view: null,
    label: null,
    w: 0,
    h: 0,
    dpr: 1,
    cx: 0,
    cy: 0,
    R: 0,
    time: 0,
    parallax: 0,
    targetParallax: 0,
    mouse: { x: 0, y: 0, inside: false },
    hoverIndex: -1,
    labelId: null,
    labelLang: null,
    labelW: 0,
    labelH: 0,
    dirty: true,
    palette: null,
    nodes: [],
    decor: [],
    dustBuckets: [],
    ro: null
  };

  function callAiyukiSky(method, a, b) {
    try {
      const api = window.AiyukiSky;
      if (api && typeof api[method] === "function") api[method](a, b);
    } catch (e) {}
  }

  function initSky() {
    /* 星盘绘制与文案全部交由外部模块 window.AiyukiSky（sky.js）接管，app.js 只调用 callAiyukiSky */
  }

  function buildSkyDust() {
    const alphas = [0.06, 0.12, 0.18, 0.24, 0.30];
    const buckets = [[], [], [], [], []];
    function add(x, y, size, alpha) {
      let b = 0;
      for (let i = 1; i < alphas.length; i++) {
        if (alpha >= alphas[i]) b = i;
      }
      buckets[b].push({ x: x, y: y, size: size });
    }
    const arms = 4;
    const perArm = 235;
    for (let arm = 0; arm < arms; arm++) {
      const armOffset = arm * (Math.PI * 2 / arms) + 0.37;
      for (let i = 0; i < perArm; i++) {
        const t = Math.pow(Math.random(), 0.72);
        const r = 0.08 + t * 0.93;
        const angle = armOffset + t * Math.PI * 2 * 1.55 + (Math.random() - 0.5) * (0.22 + t * 0.32);
        const rr = Math.max(0.04, r + (Math.random() - 0.5) * 0.035);
        const size = Math.random() < 0.82 ? 0.9 : 1.5 + Math.random() * 0.4;
        const alpha = 0.045 + Math.random() * 0.26;
        add(Math.cos(angle) * rr, Math.sin(angle) * rr, size, alpha);
      }
    }
    for (let i = 0; i < 160; i++) {
      const r = Math.sqrt(Math.random()) * 1.04;
      const angle = Math.random() * Math.PI * 2;
      add(Math.cos(angle) * r, Math.sin(angle) * r, 0.8 + Math.random() * 0.5, 0.04 + Math.random() * 0.14);
    }
    sky.dustBuckets = buckets.map(function (items, idx) {
      return { alpha: alphas[idx], items: items };
    });
  }

  function buildSkyNodes() {
    const nodes = [];
    for (let i = 0; i < SKY_NODE_DEFS.length; i++) {
      const def = SKY_NODE_DEFS[i];
      const item = getWritingById(def.id);
      if (!item) continue;
      nodes.push({ id: def.id, item: item, angle: def.angle, rf: def.rf, radius: def.radius });
    }
    sky.nodes = nodes;
  }

  function resizeSky() {
    if (!sky.canvas || !sky.ctx) return;
    const canvas = sky.canvas;
    let rect = null;
    try { rect = canvas.getBoundingClientRect(); } catch (e) { rect = null; }
    let w = rect ? Math.round(rect.width) : 0;
    let h = rect ? Math.round(rect.height) : 0;
    if ((!w || !h) && sky.view) {
      w = sky.view.clientWidth;
      h = sky.view.clientHeight;
    }
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    sky.w = w;
    sky.h = h;
    sky.dpr = dpr;
    sky.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky.ctx.imageSmoothingEnabled = true;
    const layout = getSkyLayout();
    sky.cx = layout.cx;
    sky.cy = layout.cy;
    sky.R = layout.R;
    sky.labelW = 0;
    sky.labelH = 0;
    sky.dirty = true;
    refreshSkyHover();
    if (state.view === "sky" && reducedMotion) {
      drawSky();
      sky.dirty = false;
    }
  }

  function getSkyLayout() {
    const w = sky.w || 1;
    const h = sky.h || 1;
    const narrow = w < 720;
    const cx = w * (narrow ? 0.64 : 0.67);
    const cy = h * 0.53;
    const R = Math.max(48, Math.min(narrow ? w * 0.34 : w * 0.27, h * (narrow ? 0.36 : 0.39)));
    const rotation = sky.time * 0.02 + sky.parallax;
    return { cx: cx, cy: cy, R: R, rotation: rotation, w: w, h: h };
  }

  function getSkyNodePosition(node, layout) {
    const a = node.angle + layout.rotation;
    const rr = node.rf * layout.R;
    return { x: layout.cx + Math.cos(a) * rr, y: layout.cy + Math.sin(a) * rr };
  }

  function findSkyNodeIndex(mx, my) {
    const layout = getSkyLayout();
    let best = -1;
    let bestD2 = 22 * 22;
    for (let i = 0; i < sky.nodes.length; i++) {
      const p = getSkyNodePosition(sky.nodes[i], layout);
      const dx = p.x - mx;
      const dy = p.y - my;
      const d2 = dx * dx + dy * dy;
      if (d2 <= bestD2) {
        bestD2 = d2;
        best = i;
      }
    }
    return best;
  }

  function refreshSkyHover() {
    if (!sky.canvas) return;
    let hit = -1;
    if (sky.mouse.inside) hit = findSkyNodeIndex(sky.mouse.x, sky.mouse.y);
    if (hit !== sky.hoverIndex) {
      sky.hoverIndex = hit;
      sky.dirty = true;
    }
    sky.canvas.style.cursor = hit >= 0 ? "pointer" : "default";
    const label = sky.label;
    if (!label) return;
    if (hit < 0) {
      label.classList.remove("is-visible");
      sky.labelId = null;
      sky.labelLang = null;
      return;
    }
    const node = sky.nodes[hit];
    if (!node) return;
    const item = node.item;
    const title = (item.title && (item.title[state.lang] || item.title.zh)) || node.id;
    const labelText = item.stars ? title + " · ★ " + item.stars : title;
    if (sky.labelId !== node.id || sky.labelLang !== state.lang) {
      label.textContent = labelText;
      sky.labelId = node.id;
      sky.labelLang = state.lang;
      label.classList.add("is-visible");
      sky.labelW = label.offsetWidth || 160;
      sky.labelH = label.offsetHeight || 26;
    } else if (!label.classList.contains("is-visible")) {
      label.classList.add("is-visible");
    }
    if (!sky.labelW || !sky.labelH) {
      sky.labelW = label.offsetWidth || 160;
      sky.labelH = label.offsetHeight || 26;
    }
    const pad = 12;
    let left = sky.mouse.x + 18;
    let top = sky.mouse.y + 16;
    left = Math.max(pad, Math.min(left, (sky.w || 800) - sky.labelW - pad));
    top = Math.max(pad, Math.min(top, (sky.h || 600) - sky.labelH - pad));
    label.style.left = Math.round(left) + "px";
    label.style.top = Math.round(top) + "px";
  }

  function onSkyPointerMove(e) {
    if (!sky.canvas) return;
    const rect = sky.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    sky.mouse.x = x;
    sky.mouse.y = y;
    sky.mouse.inside = true;
    const w = sky.w || rect.width || 1;
    const h = sky.h || rect.height || 1;
    sky.targetParallax = ((x / w) - 0.5) * 0.10 + ((y / h) - 0.5) * 0.025;
    if (reducedMotion) {
      sky.parallax = sky.targetParallax;
      sky.dirty = true;
    }
    refreshSkyHover();
    if (reducedMotion && state.view === "sky") {
      drawSky();
      sky.dirty = false;
    }
  }

  function onSkyPointerDown(e) {
    onSkyPointerMove(e);
  }

  function onSkyPointerLeave() {
    sky.mouse.inside = false;
    sky.targetParallax = 0;
    sky.hoverIndex = -1;
    sky.labelId = null;
    sky.labelLang = null;
    if (sky.label) sky.label.classList.remove("is-visible");
    if (sky.canvas) sky.canvas.style.cursor = "default";
    if (reducedMotion) {
      sky.parallax = 0;
      sky.dirty = true;
      if (state.view === "sky") {
        drawSky();
        sky.dirty = false;
      }
    }
  }

  function onSkyClick(e) {
    if (!sky.canvas) return;
    const rect = sky.canvas.getBoundingClientRect();
    sky.mouse.x = e.clientX - rect.left;
    sky.mouse.y = e.clientY - rect.top;
    sky.mouse.inside = true;
    refreshSkyHover();
    let idx = sky.hoverIndex;
    if (idx < 0) idx = findSkyNodeIndex(sky.mouse.x, sky.mouse.y);
    if (idx < 0) return;
    activateSkyNode(idx);
  }

  function activateSkyNode(idx) {
    const node = sky.nodes[idx];
    if (!node) return;
    const item = node.item;
    if (sky.label) sky.label.classList.remove("is-visible");
    sky.hoverIndex = -1;
    sky.labelId = null;
    sky.labelLang = null;
    if (item.kind === "project") {
      openExternal(item.url);
    } else {
      navigateTo("writing", {});
      openReader(item);
    }
  }

  function drawSky() {
    if (!sky.ctx || !sky.canvas || !sky.w || !sky.h) return;
    const ctx = sky.ctx;
    const layout = getSkyLayout();
    const cx = layout.cx;
    const cy = layout.cy;
    const R = layout.R;
    const rot = layout.rotation;
    const pal = sky.palette || getSkyPalette(state.theme);
    ctx.setTransform(sky.dpr, 0, 0, sky.dpr, 0, 0);
    ctx.clearRect(0, 0, sky.w, sky.h);
    ctx.lineCap = "round";
    // 1. 柔和光束
    for (let i = 0; i < sky.nodes.length; i++) {
      const node = sky.nodes[i];
      drawBeam(ctx, cx, cy, node.angle + rot, R, 0.11, pal);
    }
    // 2. 螺旋星尘
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let b = 0; b < sky.dustBuckets.length; b++) {
      const bucket = sky.dustBuckets[b];
      if (!bucket.items.length) continue;
      ctx.fillStyle = "rgba(" + pal.dust + "," + bucket.alpha + ")";
      for (let j = 0; j < bucket.items.length; j++) {
        const p = bucket.items[j];
        ctx.fillRect(p.x * R, p.y * R, p.size, p.size);
      }
    }
    ctx.restore();
    // 3. 轨道圆环与微螺旋
    drawOrbitRings(ctx, cx, cy, R, rot, pal);
    // 4. 指针杆
    for (let i = 0; i < sky.nodes.length; i++) {
      const node = sky.nodes[i];
      const angle = node.angle + rot;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const ox = cx + cos * R * 1.17;
      const oy = cy + sin * R * 1.17;
      const ix = cx + cos * R * 0.20;
      const iy = cy + sin * R * 0.20;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ix, iy);
      ctx.strokeStyle = pal.lineStrong;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = pal.lineStrong;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix, iy, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = pal.lineSoft;
      ctx.fill();
    }
    // 5. 装饰钢球
    for (let i = 0; i < sky.decor.length; i++) {
      const d = sky.decor[i];
      const angle = d.angle + rot;
      const rr = d.rf * R;
      drawSteelBall(ctx, cx + Math.cos(angle) * rr, cy + Math.sin(angle) * rr, d.radius, pal, false);
    }
    // 6. 主节点钢球
    for (let i = 0; i < sky.nodes.length; i++) {
      const node = sky.nodes[i];
      const angle = node.angle + rot;
      const rr = node.rf * R;
      drawSteelBall(ctx, cx + Math.cos(angle) * rr, cy + Math.sin(angle) * rr, node.radius, pal, i === sky.hoverIndex);
    }
    // 7. 中心空心小圆
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.055, 0, Math.PI * 2);
    ctx.strokeStyle = pal.lineStrong;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawBeam(ctx, cx, cy, angle, R, alpha, pal) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const r1 = R * 1.23;
    const r2 = R * 0.10;
    const x1 = cx + cos * r1;
    const y1 = cy + sin * r1;
    const x2 = cx + cos * r2;
    const y2 = cy + sin * r2;
    const nx = -sin;
    const ny = cos;
    const w1 = Math.max(2, R * 0.012);
    const w2 = Math.max(8, R * 0.10);
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, "rgba(" + pal.beam + ",0)");
    grad.addColorStop(0.22, "rgba(" + pal.beam + "," + alpha + ")");
    grad.addColorStop(0.72, "rgba(" + pal.beam + "," + (alpha * 0.55) + ")");
    grad.addColorStop(1, "rgba(" + pal.beam + ",0)");
    ctx.beginPath();
    ctx.moveTo(x1 + nx * w1, y1 + ny * w1);
    ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
    ctx.lineTo(x2 - nx * w2, y2 - ny * w2);
    ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawOrbitRings(ctx, cx, cy, R, rot, pal) {
    const rings = [
      { rf: 0.34, speed: 0.55, phase: 0.35, segs: [[0.15, 1.70], [1.85, 3.35], [3.50, 4.95], [5.10, 6.10]] },
      { rf: 0.54, speed: -0.42, phase: 1.10, segs: [[0.35, 2.10], [2.28, 4.25], [4.42, 6.18]] },
      { rf: 0.74, speed: 0.34, phase: 2.05, segs: [[0.00, 1.30], [1.48, 2.80], [2.96, 4.30], [4.48, 5.70], [5.86, 6.10]] },
      { rf: 0.94, speed: -0.28, phase: 0.72, segs: [[0.20, 2.40], [2.58, 4.90], [5.08, 6.05]] }
    ];
    ctx.lineWidth = 1;
    for (let i = 0; i < rings.length; i++) {
      const ring = rings[i];
      ctx.strokeStyle = i === rings.length - 1 ? pal.line : pal.lineSoft;
      for (let s = 0; s < ring.segs.length; s++) {
        const start = ring.phase + rot * ring.speed + ring.segs[s][0];
        const end = ring.phase + rot * ring.speed + ring.segs[s][1];
        ctx.beginPath();
        ctx.arc(cx, cy, R * ring.rf, start, end);
        ctx.stroke();
      }
    }
    // 微螺旋线
    ctx.beginPath();
    const turns = 1.55;
    const startR = 0.20;
    const endR = 1.04;
    const steps = 90;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const rr = R * (startR + (endR - startR) * t);
      const a = rot * 0.8 + 0.8 + t * Math.PI * 2 * turns;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.lineSoft;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawSteelBall(ctx, x, y, r, pal, hovered) {
    if (hovered) {
      const glow = ctx.createRadialGradient(x, y, r * 0.5, x, y, r + 18);
      glow.addColorStop(0, "rgba(" + pal.glow + ",0.38)");
      glow.addColorStop(0.55, "rgba(" + pal.glow + ",0.14)");
      glow.addColorStop(1, "rgba(" + pal.glow + ",0)");
      ctx.beginPath();
      ctx.arc(x, y, r + 18, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
    }
    // 柔和投影
    ctx.beginPath();
    ctx.ellipse(x + r * 0.45, y + r * 0.62, r * 0.95, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.shadow;
    ctx.fill();
    // 金属球体
    const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.40, r * 0.05, x + r * 0.10, y + r * 0.12, r * 1.12);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.22, pal.ballHi);
    g.addColorStop(0.56, pal.ballMid);
    g.addColorStop(0.82, pal.ballLo);
    g.addColorStop(1, pal.ballEdge);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    // 高光点
    ctx.beginPath();
    ctx.arc(x - r * 0.34, y - r * 0.36, Math.max(0.7, r * 0.16), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.fill();
    if (hovered) {
      ctx.beginPath();
      ctx.arc(x, y, r + 5.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(" + pal.glow + ",0.9)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function buildSkyDescription(now) {
    const lang = state.lang;
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    const hour = now.getHours();
    const start = new Date(y, 0, 1);
    const today = new Date(y, m, d);
    const dayOfYear = Math.round((today.getTime() - start.getTime()) / 86400000) + 1;
    const leap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
    const daysInYear = leap ? 366 : 365;
    const remain = Math.max(0, daysInYear - dayOfYear);

    // 月相：平均朔望月 29.53 天，参考新月 2026-12-20
    const ref = Date.UTC(2026, 11, 20, 0, 0, 0);
    const nowApprox = Date.UTC(y, m, d, hour, now.getMinutes(), 0);
    const diffDays = (nowApprox - ref) / 86400000;
    const phase = ((diffDays / 29.530588) % 1 + 1) % 1;
    const illum = (1 - Math.cos(phase * Math.PI * 2)) / 2;
    const pct = Math.max(1, Math.min(99, Math.round(illum * 100)));
    let phaseIdx;
    if (phase < 0.03 || phase >= 0.97) phaseIdx = 0;
    else if (phase < 0.22) phaseIdx = 1;
    else if (phase < 0.28) phaseIdx = 2;
    else if (phase < 0.47) phaseIdx = 3;
    else if (phase < 0.53) phaseIdx = 4;
    else if (phase < 0.72) phaseIdx = 5;
    else if (phase < 0.78) phaseIdx = 6;
    else phaseIdx = 7;

    let orbit;
    if (lang === "zh") {
      orbit = remain > 0
        ? "地球在公转轨道上走到了第 " + dayOfYear + " 天，离一圈还差 " + remain + " 天。"
        : "地球在公转轨道上走到了第 " + dayOfYear + " 天，今年的一圈已经走完。";
    } else if (lang === "en") {
      orbit = remain > 0
        ? "The Earth is on day " + dayOfYear + " of its orbit this year, " + remain + " days short of a full circle."
        : "The Earth is on day " + dayOfYear + " of its orbit this year, completing the circle today.";
    } else {
      orbit = remain > 0
        ? "地球は今年の公転軌道を" + dayOfYear + "日目まで進み、一周まであと" + remain + "日。"
        : "地球は今年の公転軌道を" + dayOfYear + "日目まで進み、今日でちょうど一周する。";
    }

    const moonByLang = {
      zh: [
        "月亮刚刚回到新月，夜空把星星让了出来。",
        "一弯蛾眉月挂在天边，亮面约 " + pct + "%，正一点点把光收回来。",
        "月亮走到了上弦，明暗刚好各占一半。",
        "月亮正处在盈凸月，亮面约 " + pct + "%，正慢慢走向圆满。",
        "月亮已经圆满，把一整夜的清辉都铺在了窗外。",
        "月亮越过满月，亮面仍有 " + pct + "%，开始一点点收回它的光。",
        "月亮走到了下弦，后半夜的窗台会亮一些。",
        "残月还挂在天边，亮面约 " + pct + "%，像一封写到最后的信。"
      ],
      en: [
        "The moon has just returned to new; the night yields its stars.",
        "A waxing crescent hangs at the edge of the sky, about " + pct + "% lit, gathering its light back.",
        "The moon has reached first quarter, half in light and half in shadow.",
        "The moon is waxing gibbous, about " + pct + "% lit, edging toward full.",
        "The moon is full, laying a whole night of clear light outside the window.",
        "Past full, the moon still holds " + pct + "% of its light and begins to draw it back.",
        "The moon has reached last quarter; the windowsill will be brighter after midnight.",
        "A waning crescent still hangs in the sky, about " + pct + "% lit, like a letter written to its last line."
      ],
      ja: [
        "月はちょうど新月に戻り、夜空は星に譲られた。",
        "三日月が空の端に掛かり、輝きは約" + pct + "％、少しずつ光を取り戻している。",
        "月は上弦に届き、明暗はちょうど半々。",
        "月は盈凸月、輝きは約" + pct + "％で、満月へ近づいている。",
        "月は満ち、一晩じゅうの清らかな光を窓の外に敷き詰めている。",
        "満月を越えた月は、まだ約" + pct + "％の光を残し、少しずつ取り戻していく。",
        "月は下弦に届き、夜更けの窓辺は少し明るくなる。",
        "有明の月がまだ空に掛かり、輝きは約" + pct + "％。最後まで書き進めた手紙のようだ。"
      ]
    };

    let timeSentence;
    if (lang === "zh") {
      if (hour >= 5 && hour < 11) timeSentence = "清晨的光刚刚铺开，适合把今天慢慢写好。";
      else if (hour >= 11 && hour < 17) timeSentence = "午后适合把脚步放轻，让时间从手边经过。";
      else if (hour >= 17 && hour < 22) timeSentence = "傍晚的灯一盏盏亮起，白天的事可以暂时放下了。";
      else timeSentence = "此刻夜色很深，愿你把未完成的事轻轻交给明天。";
    } else if (lang === "en") {
      if (hour >= 5 && hour < 11) timeSentence = "Morning light is just spreading; today can be written slowly.";
      else if (hour >= 11 && hour < 17) timeSentence = "In the afternoon, slow your steps and let time pass by your hand.";
      else if (hour >= 17 && hour < 22) timeSentence = "Lamps are coming on one by one; the day's work can be set down for now.";
      else timeSentence = "The night is deep; hand what is unfinished gently to tomorrow.";
    } else {
      if (hour >= 5 && hour < 11) timeSentence = "朝の光がちょうど広がり、今日をゆっくり書いていけそうだ。";
      else if (hour >= 11 && hour < 17) timeSentence = "午後は歩みを軽くして、時間が手元を通り過ぎるのに任せよう。";
      else if (hour >= 17 && hour < 22) timeSentence = "夕暮れに灯りがひとつずつ点き、昼のことはいったん置いていい。";
      else timeSentence = "夜はもう深い。終わらなかったことは、そっと明日に預けよう。";
    }

    const sep = lang === "en" ? " " : "";
    return orbit + sep + moonByLang[lang][phaseIdx] + sep + timeSentence;
  }

  /* ============================================================
     细雪 / 微尘粒子 Canvas
     ============================================================ */

  const snow = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    particles: [],
    dirty: true,
    ro: null,
    time: 0,
    coveredByArt: false
  };

  function initSnow() {
    const canvas = $("#snow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    snow.canvas = canvas;
    snow.ctx = ctx;
    canvas.style.pointerEvents = "none";
    canvas.style.transition = "opacity .8s ease";
    canvas.style.opacity = "0";
    resizeSnow();
    if (typeof ResizeObserver !== "undefined") {
      try {
        const panel = $("#glass-panel") || canvas.parentElement;
        if (panel) {
          snow.ro = new ResizeObserver(function () { resizeSnow(); });
          snow.ro.observe(panel);
        }
      } catch (e) { snow.ro = null; }
    }
    window.addEventListener("resize", function () { resizeSnow(); });
  }

  function makeSnowParticle(randomY) {
    const w = snow.w || 800;
    const h = snow.h || 600;
    const speedBase = Math.max(420, h);
    const vy = (0.032 + Math.random() * 0.042) * speedBase;
    const slope = 0.28 + Math.random() * 0.22;
    const vx = vy * slope;
    return {
      x: Math.random() * (w + 40) - 20,
      y: randomY ? (Math.random() * (h + 40) - 20) : (-24 - Math.random() * 80),
      vx: vx,
      vy: vy,
      len: vy * (0.16 + Math.random() * 0.22),
      width: 0.7 + Math.random() * 0.9,
      alpha: 0.16 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      sway: 4 + Math.random() * 8,
      age: Math.random() * 100
    };
  }

  function initSnowParticles() {
    const count = 112;
    const list = [];
    for (let i = 0; i < count; i++) list.push(makeSnowParticle(true));
    snow.particles = list;
  }

  function resizeSnow() {
    if (!snow.canvas || !snow.ctx) return;
    const canvas = snow.canvas;
    let rect = null;
    try { rect = canvas.getBoundingClientRect(); } catch (e) { rect = null; }
    let w = rect ? Math.round(rect.width) : 0;
    let h = rect ? Math.round(rect.height) : 0;
    if (!w || !h) {
      const panel = $("#glass-panel");
      if (panel) {
        w = panel.clientWidth;
        h = panel.clientHeight;
      }
    }
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    snow.w = w;
    snow.h = h;
    snow.dpr = dpr;
    snow.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snow.ctx.imageSmoothingEnabled = true;
    initSnowParticles();
    snow.dirty = true;
    if (reducedMotion && state.view === "home") {
      drawSnow(false, 0);
      snow.dirty = false;
    }
  }

  function drawSnow(advance, dt) {
    if (!snow.ctx || !snow.w || !snow.h) return;
    const ctx = snow.ctx;
    const w = snow.w;
    const h = snow.h;
    const night = state.theme === "night";
    ctx.setTransform(snow.dpr, 0, 0, snow.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (let i = 0; i < snow.particles.length; i++) {
      const p = snow.particles[i];
      if (advance) {
        p.age += dt;
        p.x += (p.vx + Math.sin(p.phase + p.age * 0.6) * p.sway) * dt;
        p.y += p.vy * dt;
        if (p.y > h + 24) {
          p.y = -24 - Math.random() * 30;
          p.x = Math.random() * (w + 40) - 20;
        }
        if (p.x > w + 28) p.x = -28;
        else if (p.x < -28) p.x = w + 28;
      }
      const tailX = p.x - (p.vx / p.vy) * p.len;
      const tailY = p.y - p.len;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(p.x, p.y);
      if (night) {
        ctx.strokeStyle = "rgba(190,215,235," + (p.alpha * 0.72).toFixed(3) + ")";
      } else {
        ctx.strokeStyle = "rgba(255,255,255," + p.alpha.toFixed(3) + ")";
      }
      ctx.lineWidth = p.width;
      ctx.stroke();
    }
  }

  function updateAndDrawSnow(dt) {
    if (!snow.particles.length) resizeSnow();
    drawSnow(true, dt);
  }

  function drawSnowStatic() {
    if (!snow.particles.length) resizeSnow();
    drawSnow(false, 0);
  }

  /* ============================================================
     主题 / 语言 / 路由
     ============================================================ */

  function initTheme() {
    const buttons = $$(".theme-btn[data-theme]");
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        applyTheme(this.dataset.theme, false);
      });
    }
    applyTheme(state.theme, true);
  }

  function applyTheme(theme, initial) {
    if (THEMES.indexOf(theme) === -1) theme = "day";
    state.theme = theme;
    document.body.dataset.theme = theme;
    if (!initial) { try { localStorage.setItem('aiyuki-theme-pref', theme); } catch (e) {} }
    const buttons = $$(".theme-btn[data-theme]");
    for (let i = 0; i < buttons.length; i++) {
      const active = buttons[i].dataset.theme === theme;
      buttons[i].classList.toggle("active", active);
      buttons[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
    drawBrandLogo();
    callFlow("setMode", theme === "night" ? "dark" : "light");
    updatePersonaCopy();
    if (state.view === "sky") callAiyukiSky("setTheme", state.theme);
    if (!initial) {
      if (reducedMotion && state.view === "home") snow.dirty = true;
    }
  }

  function initLanguage() {
    const btn = $("#lang-btn");
    if (btn) btn.addEventListener("click", changeLanguage);
    applyLanguage(state.lang, { initial: true });
  }

  function changeLanguage() {
    if (langLock) return;
    const next = LANG_ORDER[(LANG_ORDER.indexOf(state.lang) + 1) % LANG_ORDER.length];
    const overlay = $("#lang-transition");
    if (!overlay) {
      applyLanguage(next, {});
      return;
    }
    langLock = true;
    const d = I18N[next] || I18N.zh;
    const poemText = $("#lang-poem-text");
    const poemSub = $("#lang-poem-sub");
    if (poemText) poemText.textContent = d.poem;
    if (poemSub) poemSub.textContent = d.poemSub;
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
    clearTimeout(langTimerSwitch);
    clearTimeout(langTimerHide);
    clearTimeout(langTimerUnlock);
    const delay = reducedMotion ? 450 : 950;
    langTimerSwitch = setTimeout(function () {
      applyLanguage(next, {});
      langTimerHide = setTimeout(function () {
        overlay.classList.remove("is-visible");
        overlay.setAttribute("aria-hidden", "true");
      }, 80);
    }, delay);
    langTimerUnlock = setTimeout(function () {
      langLock = false;
    }, reducedMotion ? delay + 250 : 1100);
  }

  function applyLanguage(lang, opts) {
    if (LANG_ORDER.indexOf(lang) === -1) lang = "zh";
    state.lang = lang;
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
    const d = I18N[lang] || I18N.zh;
    const langBtn = $("#lang-btn");
    if (langBtn) langBtn.textContent = d.langLabel;
    const brand = $("#brand-link");
    if (brand) brand.setAttribute("aria-label", d.brandAria);
    document.title = d.docTitle;
    const navItems = $$(".nav-item[data-view]");
    for (let i = 0; i < navItems.length; i++) {
      const v = navItems[i].dataset.view;
      if (d.nav && d.nav[v]) navItems[i].textContent = d.nav[v];
    }
    const dayBtn = $('.theme-btn[data-theme="day"]');
    if (dayBtn) dayBtn.textContent = d.themeLight;
    const nightBtn = $('.theme-btn[data-theme="night"]');
    if (nightBtn) nightBtn.textContent = d.themeDark;
    if (homeEls) renderQuote(state.quoteIndex, false);
    if (writingEls) {
      renderTopicBar();
      renderWriting({ preserveScroll: !(opts && opts.initial) });
    }
    if (aboutEls) renderAbout();
    renderFriends();
    updatePersonaCopy();
    const closeBtn = $("#reader-close");
    if (closeBtn) closeBtn.setAttribute("aria-label", d.close);
    if (state.view === "sky") callAiyukiSky("setLang", state.lang);
    if (readerOpenId && writingEls) {
      const item = getWritingById(readerOpenId);
      if (item) renderReaderContent(item);
    }
    if (reducedMotion && state.view === "home") snow.dirty = true;
  }

  function viewFromHash() {
    let h = (location.hash || "").replace(/^#\/?/, "").toLowerCase();
    if (VIEWS.indexOf(h) !== -1) return h;
    return "home";
  }

  function updateHash(view) {
    const h = "#" + view;
    if (location.hash === h) return;
    try { history.replaceState(null, "", h); } catch (e) {}
  }

  function initRouting() {
    viewEls = {};
    const sections = $$("[data-view-section]");
    for (let i = 0; i < sections.length; i++) {
      viewEls[sections[i].dataset.viewSection] = sections[i];
    }
    navEls = $$(".nav-item");
    brandEl = $("#brand-link");
    for (let i = 0; i < navEls.length; i++) {
      (function (item) {
        item.addEventListener("click", function (e) {
          e.preventDefault();
          const v = item.dataset.view;
          if (v) navigateTo(v, {});
        });
      })(navEls[i]);
    }
    if (brandEl) {
      brandEl.addEventListener("click", function (e) {
        e.preventDefault();
        navigateTo("home", {});
      });
    }
    window.addEventListener("hashchange", function () {
      navigateTo(viewFromHash(), { fromHash: true });
    });
    navigateTo(viewFromHash(), { initial: true });
  }

  function navigateTo(view, opts) {
    opts = opts || {};
    if (VIEWS.indexOf(view) === -1) view = "home";
    const target = viewEls[view] || null;
    if (!target) {
      state.view = view;
      callFlow("setPresence", (view === "home" || view === "sky") ? 1 : 0.18);
      callFlow("setPaused", view !== "sky");
      return;
    }
    const wasActive = target.classList.contains("is-active") && state.view === view;
    if (wasActive && !opts.initial) {
      if (!opts.fromHash) updateHash(view);
      callFlow("setPaused", view !== "sky");
      return;
    }
    const initial = !!opts.initial;
    const keys = Object.keys(viewEls);
    for (let i = 0; i < keys.length; i++) {
      const v = viewEls[keys[i]];
      if (!v) continue;
      const timer = pendingLeaveTimers.get(v);
      if (v === target) {
        if (timer) { clearTimeout(timer); pendingLeaveTimers.delete(v); }
        v.classList.remove("is-leaving");
        v.classList.add("is-active");
      } else if (initial) {
        if (timer) { clearTimeout(timer); pendingLeaveTimers.delete(v); }
        v.classList.remove("is-active", "is-leaving");
      } else if (v.classList.contains("is-active")) {
        v.classList.add("is-leaving");
        if (timer) clearTimeout(timer);
        (function (leavingView) {
          const t = setTimeout(function () {
            leavingView.classList.remove("is-active", "is-leaving");
            pendingLeaveTimers.delete(leavingView);
          }, 500);
          pendingLeaveTimers.set(leavingView, t);
        })(v);
      } else {
        v.classList.remove("is-leaving");
      }
    }
    state.view = view;
    document.body.classList.toggle("on-home", view === "home");
    document.body.classList.toggle("in-sky-view", view === "sky");
    callFlow("setPresence", (view === "home" || view === "sky") ? 1 : 0.18);
    callFlow("setPaused", view !== "sky");
    if (view === "friends") renderFriends();
    if (view === "sky") callAiyukiSky("enter", state.lang, state.theme);
    else callAiyukiSky("leave");
    drawBrandLogo();
    for (let i = 0; i < navEls.length; i++) {
      const item = navEls[i];
      const active = item.dataset.view === view;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    }
    if (brandEl) {
      if (view === "home") brandEl.setAttribute("aria-current", "page");
      else brandEl.removeAttribute("aria-current");
    }
    if (!opts.initial && !opts.fromHash) updateHash(view);
    snow.coveredByArt = view === "home" && !!document.querySelector("#view-home .persona-art");
    if (snow.canvas) snow.canvas.style.opacity = (view === "home" && !snow.coveredByArt) ? "1" : "0";
    if (view === "home") {
      quoteHovered = false;
      scheduleQuote(12000);
      if (snow.canvas) {
        if (!snow.particles.length || snow.w === 0 || snow.h === 0) resizeSnow();
        if (reducedMotion) {
          snow.dirty = true;
          drawSnowStatic();
          snow.dirty = false;
        }
      }
    } else {
      clearTimeout(quoteTimer);
      quoteTimer = null;
    }
    if (view !== "writing") {
      closeReader();
      clearFlowFocus();
    }
  }

  /* ============================================================
     环境：reduced motion / visibility
     ============================================================ */

  function initEnvironment() {
    if (typeof window.matchMedia === "function") {
      motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      reducedMotion = !!motionQuery.matches;
      const handler = function (e) {
        reducedMotion = !!e.matches;
        if (reducedMotion) {
          if (state.view === "home") {
            snow.dirty = true;
            drawSnowStatic();
            snow.dirty = false;
          }
        }
      };
      if (typeof motionQuery.addEventListener === "function") motionQuery.addEventListener("change", handler);
      else if (typeof motionQuery.addListener === "function") motionQuery.addListener(handler);
    }
    document.addEventListener("visibilitychange", function () {
      lastTs = 0;
      if (!document.hidden) {
        if (state.view === "home" && reducedMotion) snow.dirty = true;
      }
    });
  }

  /* ============================================================
     主循环
     ============================================================ */

  function startLoop() {
    if (rafId) return;
    lastTs = 0;
    function tick(ts) {
      rafId = raf(tick);
      if (document.hidden) {
        lastTs = ts;
        return;
      }
      if (!lastTs) lastTs = ts;
      let dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (!isFinite(dt) || dt <= 0) return;
      if (dt > 0.05) dt = 0.05;

      if (state.view === "home" && document.body.classList.contains("on-home") && !snow.coveredByArt) {
        if (!reducedMotion) {
          if (snow.canvas) updateAndDrawSnow(dt);
        } else if (snow.dirty) {
          drawSnowStatic();
          snow.dirty = false;
        }
      }
    }
    rafId = raf(tick);
  }

  /* ============================================================
     初始化
     ============================================================ */

  function init() {
    if (!document.body) return;
    try {
      const initialLang = document.body.dataset.lang;
      state.lang = LANG_ORDER.indexOf(initialLang) !== -1 ? initialLang : "zh";
      let initialTheme = null;
      try {
        localStorage.removeItem('aiyuki-theme');
        const savedT = localStorage.getItem('aiyuki-theme-pref');
        if (savedT === 'day' || savedT === 'night') initialTheme = savedT;
      } catch (e) {}
      if (!initialTheme) {
        const hr = new Date().getHours();
        initialTheme = (hr >= 7 && hr < 19) ? "day" : "night";
      }
      state.theme = THEMES.indexOf(initialTheme) !== -1 ? initialTheme : "day";
      document.body.dataset.theme = state.theme;
    } catch (e) {
      state.lang = "zh";
      state.theme = "day";
    }

    safeInit("environment", initEnvironment);
    safeInit("home", initHome);
    safeInit("writing", initWriting);
    safeInit("friends", initFriends);
    safeInit("sky", initSky);
    safeInit("about", initAbout);
    safeInit("snow", initSnow);
    safeInit("theme", initTheme);
    safeInit("persona", initPersona);
    safeInit("language", initLanguage);
    safeInit("routing", initRouting);
    safeInit("flowBurst", initFlowBurst);
    safeInit("boot", initBoot);
    safeInit("loop", startLoop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
