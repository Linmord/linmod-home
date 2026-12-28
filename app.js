(function () {
  'use strict';

  function callScene(methodName, arg1, arg2, arg3) {
    try {
      var scene = window.AuroraScene;
      if (scene && typeof scene[methodName] === 'function') {
        return scene[methodName](arg1, arg2, arg3);
      }
    } catch (err) {
      console.warn('[app] AuroraScene.' + methodName + ' 调用失败', err);
    }
    return undefined;
  }

  function safeInit(fn) {
    try {
      fn();
    } catch (err) {
      console.warn('[app] 模块初始化失败', err);
    }
  }

  var toastTimer = null;

  function ensureToastBubble() {
    var wrap = document.getElementById('toast');
    if (!wrap) return null;
    var bubble = wrap.querySelector('.toast-bubble');
    if (!bubble) {
      bubble = document.createElement('div');
      bubble.className = 'toast-bubble';
      wrap.appendChild(bubble);
    }
    return bubble;
  }

  function toast(msg) {
    try {
      var bubble = ensureToastBubble();
      if (!bubble) return;
      bubble.textContent = msg == null ? '' : String(msg);
      bubble.classList.remove('show');
      void bubble.offsetWidth;
      bubble.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        bubble.classList.remove('show');
        toastTimer = null;
      }, 2200);
    } catch (err) {
      console.warn('[app] toast 显示失败', err);
    }
  }

  function boot() {
    /* 1. Toast 初始化 */
    safeInit(function () {
      ensureToastBubble();
    });

    /* 2. 导航与滚动 */
    safeInit(function () {
      var header = document.getElementById('site-header');
      var navToggle = document.getElementById('nav-toggle');
      var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
      var progress = document.getElementById('scroll-progress');
      var backTop = document.getElementById('back-top');
      var sectionIds = ['hero', 'about', 'skills', 'projects', 'playground', 'contact'];
      var sections = sectionIds
        .map(function (id) { return document.getElementById(id); })
        .filter(function (el) { return !!el; });
      var ticking = false;

      function updateActiveNav() {
        if (!navLinks.length) return;
        var currentId = sections.length ? sections[0].id : '';
        var headerOffset = (header ? header.offsetHeight : 0) + Math.min(window.innerHeight * 0.22, 160);
        sections.forEach(function (section) {
          var rect = section.getBoundingClientRect();
          if (rect.top <= headerOffset) currentId = section.id;
        });
        var doc = document.documentElement;
        var scrollTop = window.pageYOffset || doc.scrollTop || (document.body ? document.body.scrollTop : 0) || 0;
        var scrollHeight = Math.max(doc.scrollHeight || 0, document.body ? document.body.scrollHeight : 0);
        if (sections.length && window.innerHeight + scrollTop >= scrollHeight - 4) {
          currentId = sections[sections.length - 1].id;
        }
        navLinks.forEach(function (link) {
          var href = link.getAttribute('href') || '';
          var active = href === '#' + currentId;
          link.classList.toggle('active', active);
          if (active) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }

      function updateScrollUi() {
        var doc = document.documentElement;
        var scrollTop = window.pageYOffset || doc.scrollTop || (document.body ? document.body.scrollTop : 0) || 0;
        var scrollHeight = Math.max(doc.scrollHeight || 0, document.body ? document.body.scrollHeight : 0);
        var maxScroll = scrollHeight - window.innerHeight;
        var pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
        if (pct < 0) pct = 0;
        if (pct > 100) pct = 100;
        if (progress) progress.style.width = pct.toFixed(2) + '%';
        updateActiveNav();
      }

      function requestScrollUpdate() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          ticking = false;
          updateScrollUi();
        });
      }

      if (navToggle) {
        navToggle.addEventListener('click', function () {
          if (!header) return;
          var isOpen = header.classList.toggle('menu-open');
          navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
      }

      navLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
          var href = link.getAttribute('href') || '';
          if (href.charAt(0) !== '#' || href.length < 2) return;
          var target = document.getElementById(href.slice(1));
          if (!target) return;
          e.preventDefault();
          if (header) header.classList.remove('menu-open');
          if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      window.addEventListener('scroll', requestScrollUpdate, { passive: true });
      window.addEventListener('resize', requestScrollUpdate, { passive: true });
      window.addEventListener('load', requestScrollUpdate);

      if (backTop) {
        backTop.addEventListener('click', function () {
          try {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch (err) {
            var hero = document.getElementById('hero');
            if (hero) hero.scrollIntoView({ behavior: 'smooth' });
            else window.scrollTo(0, 0);
          }
        });
      }

      updateScrollUi();
    });

    /* 3. 主题、色盘与动画暂停 */
    safeInit(function () {
      var body = document.body;
      if (!body) return;

      var themeBtn = document.getElementById('theme-toggle');
      var paletteToggle = document.getElementById('palette-toggle');
      var dots = Array.prototype.slice.call(document.querySelectorAll('.palette-dot[data-palette]'));
      var motionBtn = document.getElementById('motion-toggle');
      var paletteNames = ['粉紫极光', '薄荷极光', '蜜桃落日', '薰衣草星夜'];

      var theme = body.dataset.theme === 'night' ? 'night' : 'light';
      body.dataset.theme = theme;

      var palette = parseInt(body.dataset.palette, 10);
      if (isNaN(palette) || palette < 0 || palette > 3) palette = 0;
      body.dataset.palette = String(palette);

      function updateThemeButton() {
        if (!themeBtn) return;
        themeBtn.textContent = theme === 'night' ? '☀ 日间奶油' : '☾ 极光之夜';
      }

      function applyPalette(index, announce) {
        palette = ((index % 4) + 4) % 4;
        body.dataset.palette = String(palette);
        dots.forEach(function (dot) {
          var dotIndex = parseInt(dot.dataset.palette, 10);
          dot.classList.toggle('active', dotIndex === palette);
        });
        callScene('setPalette', palette);
        if (announce) toast(paletteNames[palette]);
      }

      updateThemeButton();
      callScene('setNightMode', theme === 'night');
      applyPalette(palette, false);

      if (themeBtn) {
        themeBtn.addEventListener('click', function () {
          theme = theme === 'night' ? 'light' : 'night';
          body.dataset.theme = theme;
          updateThemeButton();
          callScene('setNightMode', theme === 'night');
          toast(theme === 'night' ? '已切换至极光之夜 ✦' : '已切换回日间奶油');
        });
      }

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          var index = parseInt(dot.dataset.palette, 10);
          if (isNaN(index)) return;
          applyPalette(index, true);
        });
      });

      if (paletteToggle) {
        paletteToggle.addEventListener('click', function () {
          applyPalette((palette + 1) % 4, true);
        });
      }

      var paused = false;
      if (motionBtn) {
        motionBtn.textContent = '暂停动画';
        motionBtn.addEventListener('click', function () {
          paused = !paused;
          callScene('setPaused', paused);
          motionBtn.textContent = paused ? '恢复动画' : '暂停动画';
          motionBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        });
      }
    });

    /* 4. 时钟、统计数字与钢琴入口 */
    safeInit(function () {
      var timeEl = document.getElementById('clock-time');
      var dateEl = document.getElementById('clock-date');
      var greetEl = document.getElementById('hero-greeting');
      var weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

      function pad(num) {
        return num < 10 ? '0' + num : String(num);
      }

      function greetingForHour(hour) {
        if (hour >= 5 && hour < 10) return '早安呀，今天也要闪闪发光';
        if (hour >= 10 && hour < 12) return '上午好，适合写点小代码';
        if (hour >= 12 && hour < 14) return '午安，记得吃点热乎的东西';
        if (hour >= 14 && hour < 18) return '下午好，来杯茶歇一歇吧';
        if (hour >= 18 && hour < 23) return '晚上好，月光与代码时间到啦';
        return '夜深啦，愿你好梦与灵感同在';
      }

      function updateClock() {
        var now = new Date();
        if (timeEl) {
          timeEl.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
        }
        if (dateEl) {
          dateEl.textContent = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 ' + weekdays[now.getDay()];
        }
        if (greetEl) greetEl.textContent = greetingForHour(now.getHours());
      }

      updateClock();
      window.setInterval(updateClock, 1000);

      var statEls = Array.prototype.slice.call(document.querySelectorAll('.stat-num[data-count]'));

      function animateStat(el) {
        if (el.dataset.animated === '1') return;
        el.dataset.animated = '1';
        var target = parseInt(el.dataset.count, 10);
        if (isNaN(target) || target < 0) target = 0;
        var duration = 1200;
        var startTime = null;
        function step(timestamp) {
          if (startTime === null) startTime = timestamp;
          var progress = Math.min(1, (timestamp - startTime) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = String(Math.round(target * eased));
          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            el.textContent = String(target);
          }
        }
        window.requestAnimationFrame(step);
      }

      if (statEls.length) {
        if ('IntersectionObserver' in window) {
          var statObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                animateStat(entry.target);
                observer.unobserve(entry.target);
              }
            });
          }, { threshold: 0.35 });
          statEls.forEach(function (el) {
            el.textContent = '0';
            statObserver.observe(el);
          });
        } else {
          statEls.forEach(animateStat);
        }
      }

      var goPianoBtn = document.getElementById('go-piano-btn');
      if (goPianoBtn) {
        goPianoBtn.addEventListener('click', function () {
          var piano = document.getElementById('piano');
          if (piano) piano.scrollIntoView({ behavior: 'smooth', block: 'center' });
          callScene('pulse', 1.2);
        });
      }
    });

    /* 5. 技能栈 */
    safeInit(function () {
      var SKILLS = {
        sys: {
          items: [
            {
              name: 'Linux 系统维护',
              tag: 'Linux',
              desc: '日常装包、管服务、看磁盘和用户权限，遇到问题习惯先查日志再动手。',
              examples: [
                '用 systemd 管理常驻服务，排查服务启动失败与开机自启问题',
                '清理磁盘空间、检查挂载与目录占用，整理用户组和文件权限',
                '在 Debian / Ubuntu 上用 apt 处理依赖冲突与软件包升级'
              ]
            },
            {
              name: 'Windows 深度维护',
              tag: 'Windows',
              desc: '会写点 PowerShell 和批处理，也会翻注册表、服务与权限设置。',
              examples: [
                '用 PowerShell 批量整理文件、检查进程与系统服务状态',
                '修改注册表与 UAC 提权配置，让老软件在新系统上正常跑起来',
                '排查 Windows 服务无法启动、计划任务与文件关联异常'
              ]
            },
            {
              name: '故障定位与日志排查',
              tag: 'Debug',
              desc: '不急着重装，先顺着日志和进程把根因找出来。',
              examples: [
                '番茄小说桌面端黑屏：从进程与日志定位到 WebView 加载问题',
                'QQ 桥接死会话：检查连接状态与日志，定位掉线后未重连的原因',
                '通过事件查看器与命令行输出缩小故障范围，再决定修复方式'
              ]
            },
            {
              name: '软件部署与环境搭建',
              tag: 'Deploy',
              desc: '能把开发环境从零配好，也尽量让步骤可复现。',
              examples: [
                '用 venv / conda 管理多个 Python 版本与项目依赖，避免互相污染',
                '配置 Node.js、OpenCode CLI 与相关插件所需的环境变量和路径',
                '把本地脚本与小服务整理成可重复运行的启动流程'
              ]
            },
            {
              name: '数据备份与迁移',
              tag: 'Backup',
              desc: '重要东西多留一份，换电脑或重装时心里不慌。',
              examples: [
                '跨盘、跨设备整理文件并核对备份完整性',
                '迁移会话记录、配置文件和项目资料到新环境',
                '用压缩包与校验值给重要资料做定期冷备份'
              ]
            },
            {
              name: '自动化运维小脚本',
              tag: 'Automation',
              desc: '重复的事尽量交给脚本，少一点手工点按。',
              examples: [
                '写定时任务清理临时文件与过期日志',
                '批量重命名、归档下载目录里的资料',
                '用简单脚本检查服务存活并记录结果'
              ]
            }
          ]
        },
        net: {
          items: [
            {
              name: 'DNS 与域名托管',
              tag: 'DNS',
              desc: '在 Cloudflare 上托管过域名，也折腾过免费域名的申请流程。',
              examples: [
                '把域名 NS 委派到 Cloudflare，配置 A / CNAME / TXT 记录',
                '用 Cloudflare Pages 托管静态站点并绑定自定义域名',
                '按步骤申请 eu.org 免费域名并完成解析'
              ]
            },
            {
              name: 'HTTP/HTTPS 排障',
              tag: 'HTTP',
              desc: '看状态码和响应头定位问题，不把锅都甩给网络。',
              examples: [
                '区分 Cloudflare 返回的 403 与源站 503，分别检查规则与后端服务',
                '定位 CORS 跨域报错，补全响应头或调整请求方式',
                '检查证书链与 HTTPS 混合内容导致的浏览器告警'
              ]
            },
            {
              name: '代理与网络工具',
              tag: 'Proxy',
              desc: '会用 mihomo / Clash 配规则和节点，理解常见代理协议。',
              examples: [
                '编写 mihomo 分流规则，让国内与海外流量走不同出口',
                '整理订阅节点，排查延迟高、超时与 DNS 污染问题',
                '了解 WebSocket / Hysteria2 等传输方式的基础配置'
              ]
            },
            {
              name: '抓包与接口调试',
              tag: 'DevTools',
              desc: '浏览器网络面板是常用工具，接口返回看一眼心里有数。',
              examples: [
                '在 DevTools Network 面板筛选 XHR 请求，对比状态码与响应体',
                '复制请求为 cURL，在本地复现并调整参数',
                '分析接口分页、鉴权头与返回字段，定位前端显示异常'
              ]
            },
            {
              name: '网络连通性排查',
              tag: 'Network',
              desc: '从本机到目标逐段确认，先弄清楚是哪一层不通。',
              examples: [
                '用 ping / curl / nslookup 逐层检查 DNS、路由与端口',
                '通过 tracert 与抓包区分本地网络、代理与远端服务问题',
                '排查 hosts、系统代理与浏览器代理设置不一致'
              ]
            },
            {
              name: '静态站点与 CDN 部署',
              tag: 'Pages',
              desc: '把个人主页和小项目放到 Cloudflare Pages 等平台。',
              examples: [
                '配置 GitHub 仓库自动构建与自定义域名',
                '处理缓存刷新与重定向规则',
                '给静态资源路径与 404 页面做兼容处理'
              ]
            }
          ]
        },
        dev: {
          items: [
            {
              name: 'JavaScript 浏览器插件',
              tag: 'JavaScript',
              desc: '维护过 YesPlayMusic 音源扩展，也写一些小而实用的浏览器插件。',
              examples: [
                'YesPlayMusic 音源插件：接入多平台用户歌单数据与洛雪音源能力',
                '处理插件与宿主应用之间的消息传递、权限和更新兼容',
                '用原生 JS 做轻量界面与交互，不额外引入大依赖'
              ]
            },
            {
              name: 'Python 自动化脚本',
              tag: 'Python',
              desc: '日常批量处理和接口测试，能写脚本就不手工重复。',
              examples: [
                '批量重命名、整理文件与提取文档内容',
                '用 requests 调接口并做参数化测试与结果汇总',
                '给重复的运维操作写小工具，减少手工敲命令'
              ]
            },
            {
              name: 'Go 小工具与接口服务',
              tag: 'Go',
              desc: '写过番茄小说接口层和本地网关，喜欢 Go 的简单直接。',
              examples: [
                '番茄小说接口层：封装请求、解析与错误处理',
                '用 Go 起本地 HTTP 服务，做接口转发与静态资源托管',
                '给桌面端提供本地网关，统一处理鉴权与数据格式'
              ]
            },
            {
              name: 'Flutter/Dart 应用',
              tag: 'Flutter',
              desc: '做过体脂秤 Android 客户端，关注本地优先与细节体验。',
              examples: [
                'AFU 体脂秤 Flutter 客户端：蓝牙连接、数据记录与同步',
                '补齐 5 种语言的本地化文案与深浅色主题切换',
                '调整列表与卡片布局，让小屏设备也用得顺手'
              ]
            },
            {
              name: 'AI 提示词与 Agent 协作',
              tag: 'AI',
              desc: '把 AI 当搭子，写工作流和插件，让它真正帮上忙。',
              examples: [
                '编写 magpie / OpenCode provider 插件，接入模型并显示额度',
                '把重复的资料整理与代码检查流程写成 Agent 工作流',
                '总结提示词模板，减少来回返工'
              ]
            },
            {
              name: '前端页面与交互小实验',
              tag: 'Frontend',
              desc: '喜欢好看的界面，也愿意花时间调动画和细节。',
              examples: [
                '用 Three.js 做极光丝带与粒子互动',
                '写响应式布局，适配手机和桌面',
                '调 CSS 过渡与 3D 倾斜效果，让页面更有手感'
              ]
            }
          ]
        },
        hobby: {
          items: [
            {
              name: 'Three.js 创意网页',
              tag: 'Three.js',
              desc: '把个人主页当实验田，慢慢调极光、粒子和着色器。',
              examples: [
                '个人主页的 3D 极光丝带与实时配色切换',
                '点击页面时在对应位置绽放星光或爱心粒子',
                '写 GLSL 着色器调渐变色与流动感'
              ]
            },
            {
              name: '音频与 EQ 调音',
              tag: 'Audio',
              desc: '喜欢折腾耳机和均衡器，按自己的听感慢慢调。',
              examples: [
                '用 Equalizer APO 调整系统均衡与耳机曲线',
                '盲调不同频段，记录听感变化再做细调',
                '在社区交流 EQ 曲线与耳机搭配经验'
              ]
            },
            {
              name: '虚拟化 / 刷机与玩机',
              tag: 'Android',
              desc: '偶尔刷机、装模块，喜欢把设备改成自己顺手的样子。',
              examples: [
                '用 ADB / fastboot 刷入镜像与恢复设备',
                '了解安卓玩机包、模块与权限管理',
                '在虚拟机里测试系统与软件，保持主机干净'
              ]
            },
            {
              name: '养猫与喝茶',
              tag: 'Life',
              desc: '生活调味剂，撸猫和泡茶能让心情柔软下来。',
              examples: [
                '写代码卡住时先离开屏幕，陪猫待一会儿',
                '下午泡一杯热茶，顺便整理当天的待办',
                '给猫拍很多照片，偶尔做成表情包'
              ]
            },
            {
              name: '月光与文字记录',
              tag: 'Writing',
              desc: '偶尔写点温柔的小句子，记录生活和心情。',
              examples: [
                '给主页写小签文案与问候语',
                '把折腾过程记成笔记，方便以后回看',
                '用照片和短文留住日常的小瞬间'
              ]
            },
            {
              name: '开源与社区分享',
              tag: 'Open Source',
              desc: '把好用的东西开源出来，也愿意看别人的反馈。',
              examples: [
                '在 GitHub 维护个人小项目与说明文档',
                '给项目写清楚使用步骤，降低别人上手成本',
                '关注有趣的开源项目，学习别人的实现方式'
              ]
            }
          ]
        }
      };

      var tabs = Array.prototype.slice.call(document.querySelectorAll('#skill-tabs .skill-tab'));
      var chipsWrap = document.getElementById('skill-chips');
      var detail = document.getElementById('skill-detail');
      var currentCat = 'sys';

      function renderDetail(item) {
        if (!detail || !item) return;
        detail.innerHTML = '';

        var tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = item.tag;

        var title = document.createElement('h3');
        title.textContent = item.name;

        var desc = document.createElement('p');
        desc.textContent = item.desc;

        var list = document.createElement('ul');
        (item.examples || []).forEach(function (example) {
          var li = document.createElement('li');
          li.textContent = example;
          list.appendChild(li);
        });

        detail.appendChild(tag);
        detail.appendChild(title);
        detail.appendChild(desc);
        detail.appendChild(list);
      }

      function selectSkill(index) {
        var data = SKILLS[currentCat];
        if (!data || !data.items[index]) return;
        if (chipsWrap) {
          var chips = Array.prototype.slice.call(chipsWrap.querySelectorAll('.skill-chip'));
          chips.forEach(function (chip, i) {
            chip.classList.toggle('active', i === index);
          });
        }
        renderDetail(data.items[index]);
      }

      function renderCategory(cat) {
        var data = SKILLS[cat] || SKILLS.sys;
        currentCat = SKILLS[cat] ? cat : 'sys';

        tabs.forEach(function (tab) {
          tab.classList.toggle('active', tab.dataset.cat === currentCat);
        });

        if (chipsWrap) {
          chipsWrap.innerHTML = '';
          data.items.forEach(function (item, index) {
            var chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'skill-chip' + (index === 0 ? ' active' : '');
            chip.textContent = item.name;
            chip.dataset.index = String(index);
            chip.addEventListener('click', function () {
              selectSkill(index);
            });
            chipsWrap.appendChild(chip);
          });
        }

        renderDetail(data.items[0]);
      }

      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          var cat = tab.dataset.cat;
          if (!cat || !SKILLS[cat]) return;
          renderCategory(cat);
        });
      });

      renderCategory(currentCat);
    });

    /* 6. 项目作品 */
    safeInit(function () {
      var PROJECTS = [
        {
          name: 'ypm-plugin-lingaiyuelx',
          url: 'https://github.com/Linmord/ypm-plugin-lingaiyuelx',
          lang: 'JavaScript',
          stars: 50,
          color: '#f1e05a',
          desc: '小林的音源扩展 —— YesPlayMusic 插件：多平台用户歌单数据（网易云、QQ音乐）与洛雪音源能力支持。',
          tagline: 'YesPlayMusic 多平台音源扩展'
        },
        {
          name: 'teleai-maas-magpie-plugin',
          url: 'https://github.com/Linmord/teleai-maas-magpie-plugin',
          lang: 'JavaScript',
          stars: 3,
          color: '#f1e05a',
          desc: 'magpie / OpenCode provider 插件：接入天翼星辰 MaaS（星曜 4.1 等模型）并实时显示免费资源包额度。',
          tagline: 'magpie / OpenCode 模型接入插件'
        },
        {
          name: 'fanqie-desktop-enhanced',
          url: 'https://github.com/Linmord/fanqie-desktop-enhanced',
          lang: 'TypeScript',
          stars: 1,
          color: '#3178c6',
          desc: '非官方番茄小说桌面增强版：Go 网关 + WebView，支持书架同步、听书、漫画与 MCP 能力扩展。',
          tagline: '番茄小说桌面增强版'
        },
        {
          name: 'fanqie-go',
          url: 'https://github.com/Linmord/fanqie-go',
          lang: 'Go',
          stars: 1,
          color: '#00ADD8',
          desc: '用 Go 实现的番茄小说接口层与本地服务，持续打磨接口与稳定性。',
          tagline: '番茄小说 Go 接口层'
        },
        {
          name: 'afu-scale-flutter',
          url: 'https://github.com/Linmord/afu-scale-flutter',
          lang: 'Dart',
          stars: 3,
          color: '#00B4AB',
          desc: 'AFU 体脂秤 Android 客户端（Flutter 版）：本地优先、支持 5 种语言与深浅色主题切换。',
          tagline: 'AFU 体脂秤 Flutter 客户端'
        },
        {
          name: 'audiorelay',
          url: 'https://github.com/Linmord/audiorelay',
          lang: 'Go',
          stars: 0,
          color: '#00ADD8',
          desc: '在 macOS 下实现串流系统音频到 Windows 的音频转发小工具（Go 实现）。',
          tagline: '粉紫极光个人主页'
        }
      ];

      var grid = document.getElementById('project-grid');
      var projectsSection = document.getElementById('projects');
      var filterBtns = Array.prototype.slice.call(document.querySelectorAll('#project-filters .filter-btn'));

      function createProjectCard(item) {
        var card = document.createElement('article');
        card.className = 'project-card tilt-card';
        card.dataset.lang = item.lang;

        var top = document.createElement('div');
        top.className = 'proj-top';

        var langTag = document.createElement('span');
        langTag.className = 'lang-tag';
        var dot = document.createElement('i');
        dot.className = 'lang-dot';
        dot.style.background = item.color;
        langTag.appendChild(dot);
        langTag.appendChild(document.createTextNode(item.lang));

        var starBadge = document.createElement('span');
        starBadge.className = 'star-badge';
        starBadge.textContent = '★ ' + item.stars;

        top.appendChild(langTag);
        top.appendChild(starBadge);

        var title = document.createElement('h3');
        title.textContent = item.name;

        var desc = document.createElement('p');
        desc.className = 'project-desc';
        desc.textContent = item.desc;

        var foot = document.createElement('div');
        foot.className = 'proj-foot';
        var link = document.createElement('a');
        link.className = 'proj-link';
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = '源码 ↗';
        foot.appendChild(link);

        card.appendChild(top);
        card.appendChild(title);
        card.appendChild(desc);
        card.appendChild(foot);
        return card;
      }

      if (grid) {
        grid.innerHTML = '';
        PROJECTS.forEach(function (item) {
          grid.appendChild(createProjectCard(item));
        });
      }

      if (projectsSection && !projectsSection.querySelector('.repo-more-link')) {
        var moreLink = document.createElement('a');
        moreLink.className = 'btn-secondary repo-more-link';
        moreLink.href = 'https://github.com/Linmord?tab=repositories';
        moreLink.target = '_blank';
        moreLink.rel = 'noopener';
        moreLink.textContent = '查看全部 24 个 GitHub 公开仓库 →';
        projectsSection.appendChild(moreLink);
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterBtns.forEach(function (other) {
            other.classList.remove('active');
          });
          btn.classList.add('active');

          var filter = btn.dataset.filter || 'all';
          var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.project-card')) : [];
          var visibleCount = 0;

          cards.forEach(function (card) {
            var lang = card.dataset.lang || '';
            var show = filter === 'all' || lang === filter;
            card.classList.toggle('is-hidden', !show);
            card.style.display = show ? '' : 'none';
            if (show) {
              visibleCount += 1;
            } else {
              card.style.transform = '';
            }
          });

          toast('当前显示 ' + visibleCount + ' 个项目');
        });
      });

      function applyTilt(card, clientX, clientY, maxDeg) {
        var rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        var nx = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        var ny = (clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        nx = Math.max(-1, Math.min(1, nx));
        ny = Math.max(-1, Math.min(1, ny));
        var rotateX = (-ny * maxDeg).toFixed(2);
        var rotateY = (nx * maxDeg).toFixed(2);
        card.style.transform = 'perspective(800px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
      }

      if (grid) {
        grid.addEventListener('pointermove', function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          var card = e.target && e.target.closest ? e.target.closest('.project-card') : null;
          if (!card || !grid.contains(card)) return;
          applyTilt(card, e.clientX, e.clientY, 6);
        });

        grid.addEventListener('pointerout', function (e) {
          var card = e.target && e.target.closest ? e.target.closest('.project-card') : null;
          if (!card) return;
          var related = e.relatedTarget;
          if (related && card.contains(related)) return;
          card.style.transform = '';
        });

        grid.addEventListener('pointerleave', function () {
          Array.prototype.forEach.call(grid.querySelectorAll('.project-card'), function (card) {
            card.style.transform = '';
          });
        });

        grid.addEventListener('pointercancel', function () {
          Array.prototype.forEach.call(grid.querySelectorAll('.project-card'), function (card) {
            card.style.transform = '';
          });
        });
      }

      var hero = document.getElementById('hero');
      if (hero) {
        var heroTiltCards = Array.prototype.slice.call(hero.querySelectorAll('.tilt-card'));
        heroTiltCards.forEach(function (card) {
          card.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            applyTilt(card, e.clientX, e.clientY, 4);
          });
          card.addEventListener('pointerleave', function () {
            card.style.transform = '';
          });
          card.addEventListener('pointercancel', function () {
            card.style.transform = '';
          });
          card.addEventListener('pointerout', function (e) {
            var related = e.relatedTarget;
            if (related && card.contains(related)) return;
            card.style.transform = '';
          });
        });
      }
    });

    /* 7. 月光八音盒钢琴 */
    safeInit(function () {
      var NOTE_DEFS = [
        { name: 'C4', freq: 261.63 },
        { name: 'D4', freq: 293.66 },
        { name: 'E4', freq: 329.63 },
        { name: 'F4', freq: 349.23 },
        { name: 'G4', freq: 392.00 },
        { name: 'A4', freq: 440.00 },
        { name: 'B4', freq: 493.88 },
        { name: 'C5', freq: 523.25 },
        { name: 'D5', freq: 587.33 },
        { name: 'E5', freq: 659.25 },
        { name: 'F5', freq: 698.46 },
        { name: 'G5', freq: 783.99 },
        { name: 'A5', freq: 880.00 },
        { name: 'B5', freq: 987.77 }
      ];
      var SOLFEGE = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'];
      var KEY_CODES = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'];
      var KEY_HINTS = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'];
      var TWINKLE = [
        ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
        ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2]
      ];
      var CANON = [
        ['E5', 1], ['E5', 0.5], ['G5', 0.5], ['A5', 1], ['G5', 1], ['E5', 1],
        ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1], ['A4', 2],
        ['C5', 2], ['D5', 2], ['E5', 2], ['G5', 1], ['E5', 1], ['C5', 2]
      ];

      var keyMap = {};
      KEY_CODES.forEach(function (code, index) {
        keyMap[code] = index;
      });

      var keysWrap = document.getElementById('piano-keys');
      var keyEls = [];
      var highlightTimers = {};
      var songTimers = [];
      var audioCtx = null;
      var masterGain = null;
      var delayNode = null;
      var feedbackGain = null;
      var wetGain = null;
      var soundOn = true;
      var soundBtn = document.getElementById('sound-toggle');
      var lastKeyBurst = 0;

      var SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

      function noteToMidi(name) {
        var match = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(String(name || '').trim());
        if (!match) return null;
        var semitone = SEMITONES[match[1].toUpperCase()];
        var octave = parseInt(match[3], 10);
        var midi = (octave + 1) * 12 + semitone;
        if (match[2] === '#') midi += 1;
        else if (match[2] === 'b') midi -= 1;
        return midi;
      }

      var noteMidis = NOTE_DEFS.map(function (def) {
        return noteToMidi(def.name);
      });

      function resolveNoteIndex(name) {
        for (var i = 0; i < NOTE_DEFS.length; i += 1) {
          if (NOTE_DEFS[i].name === name) return i;
        }
        var midi = noteToMidi(name);
        if (midi === null) return 0;
        var bestIndex = 0;
        var bestDistance = Infinity;
        for (var j = 0; j < NOTE_DEFS.length; j += 1) {
          var distance = Math.abs(noteMidis[j] - midi);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestIndex = j;
          }
        }
        return bestIndex;
      }

      function ensureAudio() {
        if (audioCtx) {
          if (audioCtx.state === 'suspended') {
            try {
              var resumePromise = audioCtx.resume();
              if (resumePromise && resumePromise.catch) resumePromise.catch(function () {});
            } catch (err) {
              console.warn('[app] AudioContext.resume 失败', err);
            }
          }
          return audioCtx;
        }

        var AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;

        try {
          audioCtx = new AudioCtor();

          masterGain = audioCtx.createGain();
          masterGain.gain.value = soundOn ? 0.6 : 0;
          masterGain.connect(audioCtx.destination);

          delayNode = audioCtx.createDelay(1.0);
          delayNode.delayTime.value = 0.26;

          feedbackGain = audioCtx.createGain();
          feedbackGain.gain.value = 0.22;

          wetGain = audioCtx.createGain();
          wetGain.gain.value = 0.32;

          delayNode.connect(feedbackGain);
          feedbackGain.connect(delayNode);
          delayNode.connect(wetGain);
          wetGain.connect(masterGain);

          if (audioCtx.state === 'suspended') {
            var p = audioCtx.resume();
            if (p && p.catch) p.catch(function () {});
          }
          return audioCtx;
        } catch (err) {
          console.warn('[app] Web Audio 初始化失败', err);
          audioCtx = null;
          masterGain = null;
          delayNode = null;
          feedbackGain = null;
          wetGain = null;
          return null;
        }
      }

      function synthNote(freq) {
        var ctx = ensureAudio();
        if (!ctx || !masterGain || !delayNode) return;

        try {
          var now = ctx.currentTime;
          var gainVal = 0.28;

          var env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, now);
          env.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
          env.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

          var osc1 = ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(freq, now);
          var g1 = ctx.createGain();
          g1.gain.value = 0.55;
          osc1.connect(g1);
          g1.connect(env);

          var osc2 = ctx.createOscillator();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(freq * 3, now);
          var g2 = ctx.createGain();
          g2.gain.value = 0.12;
          osc2.connect(g2);
          g2.connect(env);

          env.connect(masterGain);
          env.connect(delayNode);

          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 1.86);
          osc2.stop(now + 1.86);

          osc1.onended = function () {
            try {
              env.disconnect();
              g1.disconnect();
              g2.disconnect();
            } catch (err) {
              /* 已断开则忽略 */
            }
          };
        } catch (err) {
          console.warn('[app] 播放音符失败', err);
        }
      }

      function clearHighlightTimer(index) {
        if (highlightTimers[index]) {
          clearTimeout(highlightTimers[index]);
          delete highlightTimers[index];
        }
      }

      function highlightKey(index, duration) {
        var el = keyEls[index];
        if (!el) return;
        el.classList.add('is-playing');
        clearHighlightTimer(index);
        highlightTimers[index] = setTimeout(function () {
          if (el) el.classList.remove('is-playing');
          delete highlightTimers[index];
        }, Math.max(60, duration || 180));
      }

      function removeHighlight(index) {
        clearHighlightTimer(index);
        if (keyEls[index]) keyEls[index].classList.remove('is-playing');
      }

      function clearAllHighlights() {
        Object.keys(highlightTimers).forEach(function (key) {
          clearTimeout(highlightTimers[key]);
        });
        highlightTimers = {};
        keyEls.forEach(function (el) {
          el.classList.remove('is-playing');
        });
      }

      function playIndex(index, options) {
        var def = NOTE_DEFS[index];
        if (!def) return;
        options = options || {};

        highlightKey(index, options.highlightMs || 180);

        if (soundOn) synthNote(def.freq);

        callScene('pulse', 0.9);

        if (options.burst) {
          var el = keyEls[index];
          if (el) {
            var now = Date.now();
            if (now - lastKeyBurst > 180) {
              lastKeyBurst = now;
              try {
                var rect = el.getBoundingClientRect();
                callScene('burstAt', rect.left + rect.width / 2, rect.top, 'star');
              } catch (err) {
                /* 忽略单次粒子失败 */
              }
            }
          }
        }
      }

      if (keysWrap) {
        keysWrap.innerHTML = '';

        NOTE_DEFS.forEach(function (def, index) {
          var hint = index < KEY_HINTS.length ? KEY_HINTS[index] : '♪';
          var button = document.createElement('button');
          button.type = 'button';
          button.className = 'piano-key';
          button.dataset.note = def.name;
          button.dataset.index = String(index);
          button.setAttribute('aria-label', def.name + ' ' + SOLFEGE[index % SOLFEGE.length] + (hint !== '♪' ? '，快捷键 ' + hint : ''));

          var noteSpan = document.createElement('span');
          noteSpan.className = 'key-note';
          noteSpan.textContent = SOLFEGE[index % SOLFEGE.length];

          var subSpan = document.createElement('span');
          subSpan.className = 'key-sub';
          subSpan.textContent = def.name;

          var hintSpan = document.createElement('span');
          hintSpan.className = 'key-hint';
          hintSpan.textContent = hint;

          button.appendChild(noteSpan);
          button.appendChild(subSpan);
          button.appendChild(hintSpan);
          keysWrap.appendChild(button);
          keyEls.push(button);
        });

        keysWrap.addEventListener('pointerdown', function (e) {
          var key = e.target && e.target.closest ? e.target.closest('.piano-key') : null;
          if (!key || !keysWrap.contains(key)) return;
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          var index = parseInt(key.dataset.index, 10);
          if (isNaN(index)) index = resolveNoteIndex(key.dataset.note);
          playIndex(index, { highlightMs: 180, burst: true });
        });
      }

      document.addEventListener('keydown', function (e) {
        if (e.repeat) return;
        var target = e.target;
        var tagName = target && target.tagName ? target.tagName.toUpperCase() : '';
        if (tagName === 'INPUT' || tagName === 'TEXTAREA' || (target && target.isContentEditable)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var index = keyMap[e.code];
        if (index === undefined) return;
        e.preventDefault();
        playIndex(index, { highlightMs: 180, burst: true });
      });

      document.addEventListener('keyup', function (e) {
        var index = keyMap[e.code];
        if (index === undefined) return;
        removeHighlight(index);
      });

      window.addEventListener('blur', function () {
        clearAllHighlights();
      });

      function stopSong() {
        songTimers.forEach(function (timerId) {
          clearTimeout(timerId);
        });
        songTimers = [];
        clearAllHighlights();
      }

      function playSong(sequence, title) {
        stopSong();
        if (soundOn) ensureAudio();
        toast('正在演奏《' + title + '》');

        var beatMs = 420;
        var elapsed = 0;

        sequence.forEach(function (pair) {
          var noteName = pair[0];
          var beats = typeof pair[1] === 'number' && pair[1] > 0 ? pair[1] : 1;
          var index = resolveNoteIndex(noteName);
          var highlightMs = Math.max(120, beatMs * beats * 0.85);
          var timerId = setTimeout(function () {
            playIndex(index, { highlightMs: highlightMs });
          }, Math.round(elapsed));
          songTimers.push(timerId);
          elapsed += beatMs * beats;
        });
      }

      var twinkleBtn = document.getElementById('song-twinkle');
      var canonBtn = document.getElementById('song-canon');
      var stopBtn = document.getElementById('piano-stop');

      if (twinkleBtn) {
        twinkleBtn.addEventListener('click', function () {
          playSong(TWINKLE, '小星星');
        });
      }

      if (canonBtn) {
        canonBtn.addEventListener('click', function () {
          playSong(CANON, '卡农片段');
        });
      }

      if (stopBtn) {
        stopBtn.addEventListener('click', function () {
          stopSong();
        });
      }

      if (soundBtn) {
        soundBtn.textContent = '声音：开';
        soundBtn.addEventListener('click', function () {
          soundOn = !soundOn;
          if (soundOn) ensureAudio();
          if (masterGain && audioCtx) {
            masterGain.gain.value = soundOn ? 0.6 : 0;
          }
          soundBtn.textContent = soundOn ? '声音：开' : '声音：关';
        });
      }
    });

    /* 8. 今日小签 */
    safeInit(function () {
      var FORTUNES = {
        SSR: [
          '今晚的月亮会把好运偷偷塞进你的口袋。',
          '你认真写下的每一行代码，都会在某个时刻变成照亮别人的星光。',
          '宇宙很大，而此刻有一小束光专门为你停留。',
          '许一个不太贪心的小愿望吧，它正在慢慢向你靠近。'
        ],
        SR: [
          '适合写一段喜欢的小代码，给未来的自己留颗糖。',
          '今天的小确幸可能藏在热茶的第一口里，记得慢慢喝。',
          '猫咪打了个哈欠，顺便把一点柔软分给了你。',
          '别急着赶路，晚风会替你把疲惫吹散一点。',
          '灵感正在路上，先把手边的小事做好，它会自己敲门。',
          '你不需要每一步都踩准节拍，偶尔走慢一点也很好。',
          '给自己留十分钟发呆吧，空白里也会长出星星。',
          '今天的你，已经比昨天多懂了一点点世界。'
        ],
        R: [
          '记得喝水，起来伸个懒腰，肩膀会谢谢你。',
          '把桌面收拾出一小块空地，心情也会跟着松一口气。',
          '耳机里的歌单可以换一换，说不定会遇见新的循环曲。',
          '今天适合早点睡，把没做完的事留给明天精神更好的自己。',
          '给很久没联系的朋友发一句问候吧，不必等特别的日子。',
          '窗外的云在慢慢走，你也可以按自己的速度来。',
          '吃一点喜欢的东西，不必每顿都那么严格。',
          '写不下去的时候，先去窗边看看远处的灯。',
          '把今天的烦恼写在纸上，然后折成一只小船放走它。',
          '认真洗脸，涂好护手霜，照顾自己也是正经事。',
          '允许自己今天只完成一件小事，那也算好好生活。',
          '睡前把手机放远一点，和月亮说声晚安吧。'
        ]
      };

      var RARITY_LABELS = {
        SSR: '大吉',
        SR: '小吉',
        R: '温柔日常'
      };

      var ICONS = [
        '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="color:#b58cff" aria-hidden="true"><path d="M42 9a24 24 0 1 0 13 41A20 20 0 0 1 42 9Z" fill="currentColor" fill-opacity=".14"/><path d="M47 14l1.9 4.4L53 20l-4.1 1.6L47 26l-1.9-4.4L41 20l4.1-1.6Z" fill="currentColor" stroke="none"/><circle cx="20" cy="20" r="1.8" fill="currentColor" stroke="none"/></svg>',
        '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="color:#b58cff" aria-hidden="true"><circle cx="32" cy="40" r="10.5" fill="currentColor" fill-opacity=".14"/><ellipse cx="17" cy="29" rx="5" ry="6.2" fill="currentColor" fill-opacity=".14"/><ellipse cx="26" cy="20" rx="5" ry="6.2" fill="currentColor" fill-opacity=".14"/><ellipse cx="38" cy="20" rx="5" ry="6.2" fill="currentColor" fill-opacity=".14"/><ellipse cx="47" cy="29" rx="5" ry="6.2" fill="currentColor" fill-opacity=".14"/></svg>',
        '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="color:#b58cff" aria-hidden="true"><g fill="currentColor" fill-opacity=".14"><ellipse cx="32" cy="19" rx="7" ry="13"/><ellipse cx="32" cy="19" rx="7" ry="13" transform="rotate(72 32 32)"/><ellipse cx="32" cy="19" rx="7" ry="13" transform="rotate(144 32 32)"/><ellipse cx="32" cy="19" rx="7" ry="13" transform="rotate(216 32 32)"/><ellipse cx="32" cy="19" rx="7" ry="13" transform="rotate(288 32 32)"/></g><circle cx="32" cy="32" r="4" fill="currentColor"/></svg>',
        '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="color:#b58cff" aria-hidden="true"><path d="M32 7l7.5 15.2 16.8 2.4-12.1 11.8 2.9 16.7L32 45l-15.1 8.1 2.9-16.7L7.7 24.6l16.8-2.4Z" fill="currentColor" fill-opacity=".14"/><circle cx="51" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="12" cy="48" r="1.5" fill="currentColor" stroke="none"/></svg>',
        '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="color:#b58cff" aria-hidden="true"><path d="M14 27h29v10a14.5 14.5 0 0 1-29 0V27Z" fill="currentColor" fill-opacity=".14"/><path d="M43 30h5.5a6.5 6.5 0 0 1 0 13H43"/><path d="M10 53h44"/><path d="M23 20c-2.2-3 2.2-5 0-8"/><path d="M32 20c-2.2-3 2.2-5 0-8"/><path d="M41 20c-2.2-3 2.2-5 0-8"/></svg>'
      ];

      var card = document.getElementById('fortune-card');
      var drawBtn = document.getElementById('fortune-draw');
      var countEl = document.getElementById('fortune-count');
      var rarityEl = document.getElementById('fortune-rarity');
      var iconEl = document.getElementById('fortune-icon');
      var textEl = document.getElementById('fortune-text');
      var count = 0;
      var flipTimer = null;

      function weightedRarity() {
        var roll = Math.random();
        if (roll < 0.12) return 'SSR';
        if (roll < 0.42) return 'SR';
        return 'R';
      }

      function pickFortune() {
        var rarity = weightedRarity();
        var pool = FORTUNES[rarity];
        var text = pool[Math.floor(Math.random() * pool.length)];
        var icon = ICONS[Math.floor(Math.random() * ICONS.length)];
        return { rarity: rarity, text: text, icon: icon };
      }

      function fillFortune(data) {
        if (rarityEl) {
          rarityEl.classList.remove('rarity-SSR', 'rarity-SR', 'rarity-R');
          rarityEl.classList.add('rarity-' + data.rarity);
          rarityEl.textContent = data.rarity + ' · ' + RARITY_LABELS[data.rarity];
        }
        if (iconEl) iconEl.innerHTML = data.icon;
        if (textEl) textEl.textContent = data.text;
      }

      function updateCount() {
        if (countEl) countEl.textContent = '已抽 ' + count + ' 次';
      }

      if (drawBtn) {
        drawBtn.addEventListener('click', function () {
          count += 1;
          updateCount();
          callScene('pulse', 0.8);

          var data = pickFortune();

          if (!card) {
            fillFortune(data);
            return;
          }

          if (flipTimer) {
            clearTimeout(flipTimer);
            flipTimer = null;
          }

          if (!card.classList.contains('is-flipped')) {
            fillFortune(data);
            void card.offsetWidth;
            card.classList.add('is-flipped');
          } else {
            card.classList.remove('is-flipped');
            flipTimer = setTimeout(function () {
              fillFortune(data);
              void card.offsetWidth;
              card.classList.add('is-flipped');
              flipTimer = null;
            }, 280);
          }
        });
      }
    });

    /* 9. 星光便利贴 */
    safeInit(function () {
      var STORAGE_KEY = 'aiyue_sticky_notes_v1';
      var COLORS = ['#ffe4ef', '#ece3ff', '#fff4c9', '#dff7ee'];
      var ANGLES = [-4, 3, -2, 5, -5, 2, 4, -3];

      function defaultNotes() {
        return [
          { text: '今天也要好好吃饭，慢慢来。' },
          { text: '写累了就看看窗外，月亮在值班。' },
          { text: '猫猫和热茶都在，一切都会好起来的。' }
        ];
      }

      function loadNotes() {
        try {
          var raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw === null) return defaultNotes();
          var parsed = JSON.parse(raw);
          if (!Array.isArray(parsed)) return defaultNotes();
          return parsed
            .filter(function (item) {
              return item && typeof item.text === 'string' && item.text.trim() !== '';
            })
            .map(function (item) {
              return { text: item.text };
            });
        } catch (err) {
          return defaultNotes();
        }
      }

      var notes = loadNotes();
      var board = document.getElementById('notes-board');
      var input = document.getElementById('note-input');
      var addBtn = document.getElementById('note-add');
      var resetBtn = document.getElementById('note-reset');

      function saveNotes() {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.map(function (note) {
            return { text: note.text };
          })));
        } catch (err) {
          console.warn('[app] 便签保存失败', err);
        }
      }

      function renderNotes() {
        if (!board) return;
        board.innerHTML = '';
        notes.forEach(function (note, index) {
          var card = document.createElement('div');
          card.className = 'sticky-note';
          card.dataset.index = String(index);
          card.style.background = COLORS[index % COLORS.length];
          card.style.transform = 'rotate(' + ANGLES[index % ANGLES.length] + 'deg)';

          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'note-del';
          del.setAttribute('aria-label', '删除便签');
          del.textContent = '×';

          var content = document.createElement('p');
          content.className = 'note-content';
          content.textContent = note.text;

          card.appendChild(del);
          card.appendChild(content);
          board.appendChild(card);
        });
      }

      function addNote() {
        if (!input) return;
        var text = input.value.trim();
        if (!text) {
          toast('先写点什么再贴上去吧');
          return;
        }
        notes.push({ text: text });
        saveNotes();
        renderNotes();
        input.value = '';
        toast('便签贴好啦');
        input.focus();
      }

      if (addBtn) {
        addBtn.addEventListener('click', addNote);
      }

      if (input) {
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            addNote();
          }
        });
      }

      if (board) {
        board.addEventListener('click', function (e) {
          var del = e.target && e.target.closest ? e.target.closest('.note-del') : null;
          if (!del) return;
          var noteEl = del.closest('.sticky-note');
          if (!noteEl || !board.contains(noteEl)) return;
          var index = parseInt(noteEl.dataset.index, 10);
          if (isNaN(index) || index < 0 || index >= notes.length) return;
          notes.splice(index, 1);
          saveNotes();
          renderNotes();
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          notes = defaultNotes();
          saveNotes();
          renderNotes();
          toast('已恢复默认便签');
        });
      }

      renderNotes();
    });

    /* 10. 联系与复制 */
    safeInit(function () {
      var EMAIL = 'w2638301509@gmail.com';
      var copyEmailBtn = document.getElementById('copy-email-btn');
      var nameInput = document.getElementById('msg-name');
      var textInput = document.getElementById('msg-text');
      var countEl = document.getElementById('msg-count');
      var mailtoBtn = document.getElementById('msg-mailto');
      var copyMsgBtn = document.getElementById('msg-copy');
      var copyResetTimer = null;

      function copyText(text, onSuccess, onFail) {
        function fallback() {
          var ta = null;
          try {
            ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-9999px';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            ta.setSelectionRange(0, ta.value.length);
            var ok = document.execCommand('copy');
            document.body.removeChild(ta);
            ta = null;
            if (ok) {
              if (onSuccess) onSuccess();
            } else if (onFail) {
              onFail();
            }
          } catch (err) {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            if (onFail) onFail(err);
          }
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          try {
            navigator.clipboard.writeText(text).then(function () {
              if (onSuccess) onSuccess();
            }).catch(function () {
              fallback();
            });
          } catch (err) {
            fallback();
          }
        } else {
          fallback();
        }
      }

      function buildMessage() {
        var name = nameInput ? nameInput.value.trim() : '';
        var text = textInput ? textInput.value.trim() : '';
        if (!text) return null;
        var subject = '来自个人主页的小纸条 · ' + (name || '神秘朋友');
        var body = '爱月你好！\n\n' + text + '\n\n—— ' + (name || '一位路过主页的朋友');
        return { name: name, text: text, subject: subject, body: body };
      }

      function updateCount() {
        if (!countEl) return;
        var length = textInput ? textInput.value.length : 0;
        countEl.textContent = length + '/200';
      }

      updateCount();

      if (textInput) {
        textInput.addEventListener('input', updateCount);
      }

      if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', function () {
          copyText(EMAIL, function () {
            copyEmailBtn.textContent = '已复制 ✓';
            if (copyResetTimer) clearTimeout(copyResetTimer);
            copyResetTimer = setTimeout(function () {
              copyEmailBtn.textContent = '复制';
              copyResetTimer = null;
            }, 1800);
            toast('邮箱已复制到剪贴板');
          }, function () {
            toast('复制失败，请手动选择邮箱地址');
          });
        });
      }

      if (mailtoBtn) {
        mailtoBtn.addEventListener('click', function () {
          var msg = buildMessage();
          if (!msg) {
            toast('先写一句想说的话吧');
            return;
          }
          var href = 'mailto:' + EMAIL +
            '?subject=' + encodeURIComponent(msg.subject) +
            '&body=' + encodeURIComponent(msg.body);
          toast('正在为你唤起邮件客户端…');
          try {
            window.location.href = href;
          } catch (err) {
            console.warn('[app] 打开邮件客户端失败', err);
          }
        });
      }

      if (copyMsgBtn) {
        copyMsgBtn.addEventListener('click', function () {
          var msg = buildMessage();
          if (!msg) {
            toast('先写一句想说的话吧');
            return;
          }
          copyText(msg.body, function () {
            toast('留言内容已复制，可粘贴到 X 或邮件里发送');
          }, function () {
            toast('复制失败，请手动选择留言内容');
          });
        });
      }
    });

    /* 11. 全局点击彩蛋 */
    safeInit(function () {
      document.addEventListener('click', function (e) {
        var target = e.target;
        if (!target || typeof target.closest !== 'function') return;
        if (target.closest('a, button, input, textarea, select, #piano, #fortune-card, .sticky-note, #site-header, .glass-panel')) return;
        callScene('burstAt', e.clientX, e.clientY, Math.random() < 0.5 ? 'heart' : 'star');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
