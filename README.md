# 陈耀隆 · 作品集

静态站点，无需构建。用浏览器打开根目录的 `index.html` 即可整站浏览。

章节：首页 → 目录 → 亚马逊视觉 / 短视频与社媒 / 运营案例 / 关于。

亚马逊一章是商品页与店铺页外链，不在站内嵌入 A+ 长图。`assets/amazon-web/` 与 `assets/amazon-previews/` 只作素材归档。`assets/refs/` 是情绪参考，页面不使用、也不沿用其中的社交界面。

## 本地打开

在项目根目录：

```bash
python3 -m http.server 8080
```

浏览器访问 `http://127.0.0.1:8080/`。

直接双击 `index.html` 也能看页面、打开简历和微信二维码。补齐 mp4 之后，更适合用上面的本地服务器播放：拖动进度需要 HTTP Range，`file://` 下不一定稳定。

首页联系方式只有简历、微信、邮件（chaooolong@gmail.com）。分享页不放电话。

## 填入亚马逊链接

编辑 `js/amazon-links.js`。键名不要改，把空字符串换成以 `https://` 开头的商品页或店铺页 URL。留空时卡片显示「待填入链接」，点击只提示，不会跳转。

电脑端与手机端长图是同一目的地的两种画幅，所以各留一条链接，而不是十五张图。

| 键名 | 页面 | 类型 |
| --- | --- | --- |
| `apex-a8-pro` | Apex A8 Pro 电镀 | 商品页 |
| `apex-a6-plus-black` | Apex A6 Plus 黑色 | 商品页 |
| `apex-oil-lis-100` | Apex 精油 · 丽思卡尔顿 100ml | 商品页 |
| `apex-oil-myway-100` | Apex 精油 · MY WAY 100ml | 商品页 |
| `apex-oil-santal-100` | Apex 精油 · SANTAL 100ml | 商品页 |
| `apex-oil-romance-100` | Apex 精油 · 浪漫邂逅 100ml | 商品页 |
| `apex-oil-whitetea-100` | Apex 精油 · 白茶 100ml | 商品页 |
| `apex-oil-15ml-set` | Apex 精油 · 15ml 五支装 | 商品页 |
| `apex-store-home` | Apex 店铺首页 | 店铺页 |
| `apex-store-machine` | Apex 店铺机器页 | 店铺页 |
| `aromasoul-lis-120` | Aromasoul · 丽思卡尔顿 120ml | 商品页 |
| `aromasoul-the-hotel-120` | Aromasoul · THE HOTEL 120ml | 商品页 |
| `aromasoul-whitetea-120` | Aromasoul · 白茶 120ml | 商品页 |

示例：

```javascript
"apex-a8-pro": "https://www.amazon.com/dp/在这里换成真实编号",
```

只接受 `http://` 与 `https://`。

## 放入短视频

把桌面「作品集-视频精选」里的成片，按下面的文件名放进 `assets/videos/`。海报已经在站内，文件名对上后，点击卡片就会用 HTML5 播放。对不上时，卡片仍显示海报，并写明「本地补齐视频文件后可播放」。

海报来自 `assets/video-posters/` 的接触印样，`assets/video-frames/` 是从中裁出的单帧，只用于卡片和播放器封面。

1. `01-Apex精油-0623完片-1920x1080-75s.mp4`
2. `02-Apex精油-v2天空木兰-1920x1080-28s.mp4`
3. `03-Apex精油-v2地中海风-1920x1080-26s.mp4`
4. `04-Aromasoul精油-MYWAY沙漠-1920x1080-44s.mp4`
5. `05-Aromasoul精油机器-MYWAY海岸-1920x1080-34s.mp4`
6. `06-Apex精油-1103确认-圣托里尼-1920x1080-29s.mp4`
7. `07-Apex精油机器-白茶-1920x1080-34s.mp4`
8. `08-香薰机-银色锥形-江景公寓-1080x1920-20s.mp4`（竖屏）
9. `09-香薰机-黑色锥形-静奢室内-1080x1920-20s.mp4`（竖屏）
10. `10-香薰机-A900S奶白-亚马逊-2560x1440-38s.mp4`
11. `11-香薰机-V900最终-亚马逊-1920x1080-25s.mp4`

对应关系：去掉 `.mp4`，加上 `_contact.jpg`，就是 `assets/video-posters/` 里的海报文件。

当前这些成片不标注 AIGC。以后若有生成类条目，把该卡片的 `data-aigc=""` 改成 `data-aigc="AIGC"`，标记会自己出现。

视频只在点击播放时加载。

## 静态部署

不需要 `npm run build`。发布目录就是仓库根目录（含 `index.html`）。

- GitHub Pages：仓库 Settings → Pages，Branch 选包含本站的分支，Folder 选 `/ (root)`。
- Netlify：New site → 导入仓库，Build command 留空，Publish directory 填 `.`。或把整个文件夹拖进 Netlify Drop。
- Cloudflare Pages：Build command 留空，Build output directory 填 `.`。
- Vercel：Framework Preset 选 Other，Output 为仓库根目录，不要设构建命令。

部署后用站点自己的域名打开。简历路径是 `assets/resume.pdf`，微信二维码是 `assets/wechat-qr.png`。

## 目录

```
index.html          入口
css/site.css
js/site.js          章节切换、弹层、播放
js/amazon-links.js  亚马逊 URL
assets/portrait-hero.jpg  首页人像。从封面静帧裁出肖像，分享页因此不会带上封面里的电话图标
assets/portrait.jpg       素材包原文件，内容是一张微信卡片图，页面未使用
assets/resume.pdf
assets/wechat-qr.png
assets/video-posters/   接触印样
assets/video-frames/    单帧海报
assets/videos/          在这里放 mp4
assets/amazon-web/      长图归档，页面不展示
assets/amazon-previews/ 缩略图归档，页面不展示
assets/refs/            情绪参考，页面不使用
docs/SPEC.md
```
