# 毒液主题切换模块 · 本地预览说明

本 worktree（`feat/venom-theme-fx`）接入了 `vendor/venom-theme-fx.linmod.js`（基于 MIT theme-fx 的 Venom 主题切换动效复用包，见 `vendor/venom-theme-fx.LICENSE.txt`）。

## 启动本地 HTTP 预览

**必须通过本地 HTTP 打开**，才能看到完整的毒液纹理特效（`file://` 下浏览器禁止读取 CSS 规则与 fetch 本地字体，动效会自动降级为瞬时切换，仅主题正常变化）。

任选其一，在任意目录执行：

```bash
# Python 3
python -m http.server 8765 --bind 127.0.0.1 --directory "D:/landfill/wt/linmod-home-venom"

# 或 Node（如已安装 npx）
npx --yes serve "D:/landfill/wt/linmod-home-venom" -l 127.0.0.1:8765
```

然后浏览器访问：<http://127.0.0.1:8765/index.html>

- 桌面：点击右上角「光 / 暗」或人格翻转按钮即可触发毒液切换；动画进行中再次点击同一目标会掉头回到原主题。
- 移动端（视口宽度 ≤ 820px）：点击顶部栏的 `#m-theme-btn`（☀ 光 / 月 暗）切换。
- 系统开启「减弱动态效果」、省流量/2G 或低端设备/无 WebGL2 浮点扩展时会直接瞬时切换，属预期降级。
- 后端接口 `/api/presence`、`/api/stars` 在本地静态服务下会 404 或外域超时，与主题动效无关，可忽略。

## 相关文件

- `vendor/venom-theme-fx.linmod.js` — 预绑定本主页适配器并自动挂载的构建产物
- `vendor/venom-theme-fx.LICENSE.txt` — 上游 MIT 许可与本包说明
- `flow.js` — 公开 `FlowField.snapshot()`（供截图抓取 WebGL 画面）
- `index.html` — 末尾新增一行 `<script defer src="vendor/venom-theme-fx.linmod.js?v=1"></script>`
- `app.js` / `mobile.js` / `polish.css` / `styles.css` — 未改动（走捕获阶段 shim）

## 退出预览

在运行服务器的终端按 `Ctrl+C` 关闭。
