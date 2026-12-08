# 陈耀隆 · Aaron Chen

静态站点，无需构建。用浏览器打开根目录的 `index.html`，或在根目录起一个本地服务器，即可整站浏览。

这是一份简历式作品集，不是 AIGC 展示站。阅读顺序：封面 → 目录 → 经历 / 视觉 / 影像 / 运营。封面写明跨境电商运营和视觉交付两件事。作品只放已经有的：亚马逊外链、十一支短片海报。没有把空位铺成密的分类墙。

`docs/SPEC.md` 是更早的一版需求，现行结构以本文件为准。

## 本地打开

在项目根目录：

```bash
python3 -m http.server 8080
```

浏览器访问 `http://127.0.0.1:8080/`。

直接打开 `index.html` 也能看页面、打开简历和微信二维码。补齐 mp4 之后，更适合用上面的本地服务器播放：拖动进度需要 HTTP Range，`file://` 下不一定稳定。

联系方式只有简历、微信、邮件（chaooolong@gmail.com）。分享页不放电话。

字体用系统里的中文黑体和宋体（苹方、冬青黑体、微软雅黑、宋体），不请求外部字体服务。

## 章节

| 路径 | 内容 |
| --- | --- |
| `#home` | 封面：姓名、一句角色、联系方式 |
| `#contents` | 目录，四行 |
| `#experience` | 经历：转入跨境之前、2025.10 运营、2026.08 视觉，以及边界和工具 |
| `#visual` | 视觉：亚马逊商品页 / 店铺页外链，可按机器、精油、店铺筛选 |
| `#video` | 影像：十一支短片，点击海报播放，可按横屏 / 竖屏筛选 |
| `#ops` | 运营：职责、做法，和已经记下的结果 |

旧地址 `#amazon` 会打开视觉，`#about` 会打开经历。

## 填入亚马逊链接

编辑 `js/amazon-links.js`。键名不要改，把空字符串换成以 `https://` 开头的商品页或店铺页 URL。留空时卡片显示「待填入链接」，点击只在页内说明，不会跳转。

站内不嵌 A+ 长图。电脑端与手机端长图如果以后要归档，也不要铺进这一章。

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

把成片按下面的文件名放进 `assets/videos/`。海报已经在 `assets/video-frames/`，卡片只取接触印样的第一帧。文件名对上后，点击卡片就会用 HTML5 播放。对不上时，弹层停在这一帧，并写明「本地补齐视频文件后可播放」。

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

当前这些成片不标注 AIGC。以后若有生成类条目，把该卡片的 `data-aigc=""` 改成 `data-aigc="AIGC"`，标记会自己出现。

视频只在点击播放时加载。

## 静态部署

不需要构建命令。发布目录就是仓库根目录（含 `index.html`）。

- GitHub Pages：仓库 Settings → Pages，Branch 选包含本站的分支，Folder 选 `/ (root)`。
- 其他静态托管：Build command 留空，发布目录填仓库根目录。

部署后用站点自己的域名打开。简历路径是 `assets/resume.pdf`，微信二维码是 `assets/wechat-qr.png`。

## 目录

```
index.html                 入口
css/site.css
js/site.js                 章节切换、筛选、弹层、播放
js/amazon-links.js         亚马逊 URL
assets/resume.pdf
assets/wechat-qr.png
assets/portrait-hero.jpg   微信加好友卡片截图，不是人像。封面不使用
assets/grain.png           旧版纸纹，页面不使用
assets/video-frames/       接触印样，卡片和播放器封面取第一帧
assets/videos/             在这里放 mp4
docs/SPEC.md               早期需求
.nojekyll
```
