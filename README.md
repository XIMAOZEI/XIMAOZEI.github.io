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

GitHub Pages 会缓存 HTML / CSS / JS。合并后如果还是旧版，强制刷新，或把页面里的 `?v=` 版本号再加一。
