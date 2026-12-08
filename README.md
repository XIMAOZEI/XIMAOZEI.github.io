# 陈耀隆 · Aaron Chen

静态站点，无需构建。发布目录是仓库根目录。定位是 **跨境电商运营 · 视觉交付**。

首页四段：动态影像、视觉画廊（封面预览）、商业落地、个人履历。完整视觉档案在 `gallery.html`，不铺在首页。

公网地址：https://ximaozei.github.io/

本地预览：

```bash
python3 -m http.server 8765
```

浏览器打开 http://127.0.0.1:8765/ 。手机宽度看首页时，肖像和履历摘要并排；视觉画廊从「进入画廊」进入。

联系：邮箱 chaooolong@gmail.com，微信 吸猫贼（微信号 XIMAOZEI）。扫码名片默认使用当前页面的线上地址（`location.href`，画廊页会回到站点首页）。

文案和作品列表在 `data/portfolio-data.js`。画廊全量清单在 `data/gallery-archive.js`（来自 `data/manifest.json`，没有改图片文件）。

浏览动效只做目录站的轻量部分：顶栏始终吸顶、底边一条发丝线；卡片悬停上浮约 3px，图片只放大到 1.015。短片默认海报，悬停、键盘聚焦或明显进入视口时才静音内联预览，手机同时 1 路、窄桌面 2 路、宽桌面 3 路。画廊按图片比例占行排成瀑布流，窄屏一列。系统开启「减少动态效果」时不做上浮、缩放、闪光和预览播放。

自己改姓名、简介、栏目导语、头像和视频：看 [怎么自己改.md](怎么自己改.md)。在 GitHub 网页上编辑 `data/portfolio-data.js`，或用同名文件覆盖 `assets/` 里的图片，提交到 `main` 即可。二维码名片上的职位用的是 `profile.roleLine`，不用改 HTML。

GitHub Pages 会缓存 HTML / CSS / JS。合并后如果还是旧版，强制刷新，或把 `index.html` / `gallery.html` 里的 `?v=` 版本号再加一。当前是 `?v=20261208r`。
