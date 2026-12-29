/* friends.js — 友链数据（来自旧博客 links/index.md + 指定新增）
 * 字段：name 站名, url 链接, desc 中英日三语简介, image 头像URL(可选，留空或加载失败自动显示首字), initial 首字, color 徽章底色
 */
window.FRIENDS_DATA = [
  {
    name: "XXS",
    url: "https://xxs2.cn/",
    initial: "X",
    color: "#ffd7c4",
    image: "https://q1.qlogo.cn/g?b=qq&nk=1509477745&s=640",
    desc: {
      zh: "24岁·是学生",
      en: "24 and a student",
      ja: "24歳・学生です"
    }
  },
  {
    name: "陆陆侠的生活",
    url: "https://llx.life/",
    initial: "陆",
    color: "#d7e8ff",
    image: "https://llx.life/touxiang.png",
    desc: {
      zh: "安安~这里是陆陆侠的生活",
      en: "An~ This is Luluxia's little life",
      ja: "安安〜陸陸侠の日常記録"
    }
  },
  {
    name: "练习小册",
    url: "https://lhr.wiki/",
    initial: "练",
    color: "#ffe8c2",
    image: "https://q1.qlogo.cn/g?b=qq&nk=1877035391&s=640",
    desc: {
      zh: "练老师 现在是THU学生",
      en: "Teacher Lian — now studying at THU",
      ja: "練先生、今はTHUの学生"
    }
  },
  {
    name: "罗罗",
    url: "https://www.oboard.fun/",
    initial: "罗",
    color: "#e4dcff",
    image: "https://q1.qlogo.cn/g?b=qq&nk=2232442466&s=640",
    desc: {
      zh: "一块小板子",
      en: "Just a little board",
      ja: "小さなボードのような存在"
    }
  },
  {
    name: "xkeyC",
    url: "https://blog.xkeyc.com/",
    initial: "X",
    color: "#ffd3dc",
    image: "https://q1.qlogo.cn/g?b=qq&nk=3334969096&s=640",
    desc: {
      zh: "超级钥匙先生 最近是王牌飞行员",
      en: "Mr. Super Key — lately an ace pilot",
      ja: "スーパーキーさん、最近はエースパイロット"
    }
  },
  {
    name: "nicowang",
    url: "https://insight.nico.wang/",
    initial: "N",
    color: "#d8f0e4",
    image: "https://q1.qlogo.cn/g?b=qq&nk=932141154&s=640",
    desc: {
      zh: "NK老师 天生极客",
      en: "Mr. NK — a born geek",
      ja: "NK先生、生まれつきのギーク"
    }
  },
  {
    name: "Shanwer",
    url: "https://blog.shanwer.top/",
    initial: "S",
    color: "#ffe0cf",
    image: "https://q1.qlogo.cn/g?b=qq&nk=839456151&s=640",
    desc: {
      zh: "美貌与智慧于一身的美少女sw",
      en: "Beauty and brains in one — sw",
      ja: "美貌と知性を兼ね備えた美少女sw"
    }
  },
  {
    name: "寒冰",
    url: "https://blog.hanbings.io/",
    initial: "寒",
    color: "#dfe6ff",
    image: "https://q1.qlogo.cn/g?b=qq&nk=3219065882&s=640",
    desc: {
      zh: "这里寒冰，很高兴认识你！",
      en: "Hanbing here — nice to meet you!",
      ja: "寒冰です、よろしくお願いします！"
    }
  },
  {
    name: "白翼",
    url: "https://sne.moe/",
    initial: "白",
    color: "#ffd7c4",
    image: "https://www.gravatar.com/avatar/164f8c106b2e6849c3262bd89bc81526",
    desc: {
      zh: "白老师现在看起来变得越来越好了",
      en: "Teacher Bai seems to be doing better and better",
      ja: "白先生はどんどん良くなってるみたい"
    }
  },
  {
    name: "MeteorsLiu",
    url: "https://liuxi.ng",
    initial: "M",
    color: "#d7e8ff",
    image: "",
    desc: {
      zh: "流星同学 (博客下线了 期待他能走阴霾)",
      en: "Meteor Liu (blog offline for now, hoping he finds light)",
      ja: "流星くん（ブログは休止中、早く元気になってほしい）"
    }
  },
  {
    name: "MisakaYuuki",
    url: "https://xn--misa-mtf-s00n631csyres5ca.life/",
    initial: "M",
    color: "#ffe8c2",
    image: "https://q1.qlogo.cn/g?b=qq&nk=2473730539&s=640",
    desc: {
      zh: "超好看猫小姐出没 现在是华为爷",
      en: "Super pretty cat lady appears — now on Huawei",
      ja: "美人な猫さん現る・現在はファーウェイ派"
    }
  },
  {
    name: "Buger404",
    url: "https://buger404.github.io/",
    initial: "B",
    color: "#e4dcff",
    image: "https://q1.qlogo.cn/g?b=qq&nk=1361778219&s=640",
    desc: {
      zh: "兴趣编程的游戏/软件开发者",
      en: "Hobbyist game / software developer",
      ja: "趣味で作るゲーム・ソフト開発者"
    }
  },
  {
    name: "加冰",
    url: "https://sunshineplusice.github.io/blog/",
    initial: "加",
    color: "#ffd3dc",
    image: "https://avatars.githubusercontent.com/u/68338908",
    desc: {
      zh: "私が望むデジタル遊牧生活",
      en: "The digital nomad life I long for",
      ja: "私が望むデジタル遊牧生活"
    }
  },
  {
    name: "Innei",
    url: "https://innei.in/",
    initial: "I",
    color: "#d8f0e4",
    image: "https://cdn.jsdelivr.net/gh/Innei/static@master/avatar.png",
    desc: {
      zh: "这位大神产出了很多生活手记，对我很重要",
      en: "Writes many life essays that mean a lot to me",
      ja: "私にとって大切な生活エッセイをたくさん書いてくれる人"
    }
  },
  {
    name: "Nutr1t07",
    url: "https://u2x1.srht.site/",
    initial: "N",
    color: "#ffe0cf",
    image: "https://q1.qlogo.cn/g?b=qq&nk=1351966042&s=640",
    desc: {
      zh: "来自星星的u2x1",
      en: "u2x1 from the stars",
      ja: "星から来たu2x1"
    }
  },
  {
    name: "Wey佬",
    url: "https://github.com/WEYPRO",
    initial: "W",
    color: "#dfe6ff",
    image: "https://avatars.githubusercontent.com/u/22854837",
    desc: {
      zh: "Wey言Wey语",
      en: "Wey's words and musings",
      ja: "Wey言Wey語"
    }
  },
  {
    name: "camb",
    url: "https://blog.camb.moe/",
    initial: "C",
    color: "#ffd7c4",
    image: "",
    desc: {
      zh: "记录技术 生活和偶尔的胡思乱想",
      en: "Notes on tech, life and occasional random thoughts",
      ja: "技術と生活、ときどきの妄想の記録"
    }
  },
  {
    name: "sonui",
    url: "https://blog.sonui.cn/",
    initial: "S",
    color: "#d7e8ff",
    image: "",
    desc: {
      zh: "工程 AI 与一点点生活记录",
      en: "Engineering, AI, and a little bit of life",
      ja: "工学とAI、そして少しの日常記録"
    }
  }
];
