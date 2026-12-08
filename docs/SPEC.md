# 陈耀隆 · 互动网页作品集

> 这是第一版需求，保留作记录。现行信息架构以仓库根目录的 README 为准：封面 → 目录 → 经历 / 视觉 / 影像 / 运营。页面是简历式作品集，不再把 AIGC 当作整站标题，亚马逊一章也只保留外链，不嵌 A+ 长图。

## Outcome
Build a polished, self-contained **static interactive portfolio website** (HTML/CSS/JS, no backend required) that Aaron Chen (陈耀隆) can open locally and later host on any static host (GitHub Pages / Netlify / Cloudflare Pages / Vercel static). Mobile-first vertical experience inspired by Feicut-style interactive video resumes, but organized by **project/role**, not by media type.

Chinese UI copy. Person name: 陈耀隆 / Aaron Chen. English name may appear in subtitle.

## Information architecture (required)
1. **首页 / Home**
   - Full-bleed cinematic cover (use `refs/00-cover-showreel.jpg` or portrait as hero; prefer dark, premium, filmic feel — realistic photography aesthetic, NOT cheap glossy CGI).
   - Name: 陈耀隆
   - One-line positioning: 香薰品牌跨境内容 / 视觉 / 履约（AromaSoul & APEX scent）
   - Job targets line: 跨境电商运营 · AIGC 视觉设计
   - Contact actions (NO phone number on the shareable home):
     - 简历 → opens/downloads `assets/resume.pdf` (also keep image fallback if useful)
     - 微信 → modal with `assets/wechat-qr.png` and handle 吸猫贼 / XIMAOZEI
     - Optional email link: chaooolong@gmail.com (mailto)
   - Clear CTA into CONTENTS / 作品目录

2. **目录 / Contents**
   Four chapter cards (not the old 视频/AI生图/平面/项目数据 media split):
   - 亚马逊视觉
   - 短视频与社媒
   - 运营案例
   - （可选轻量）关于 / 工具栈

3. **亚马逊视觉**
   - Gallery of Amazon A+ / store long pages from `assets/amazon-web/` (folder structure preserved).
   - Desktop long pages scroll vertically in a lightbox or dedicated viewer; mobile pages shown as phone-frame scroll where useful.
   - Group headings:
     - 机器 A+（A8 Pro 电镀电脑+手机、A6 Plus 黑色）
     - 精油 A+（丽思 / MY WAY / SANTAL / 浪漫邂逅 / 白茶 / 15ml 五支装）
     - 店铺页（首页电脑+手机、机器页）
     - Aromasoul 精油 A+（丽思 / THE HOTEL / 白茶）
   - Caption note on the chapter: 「接手既有店铺后的 A+ / 店铺页视觉更新；非独立完成初始店铺视觉。」

4. **短视频与社媒**
   - Grid of video cards using posters in `assets/video-posters/` (`*_contact.jpg`).
   - Each card: title from filename, duration if known, play opens HTML5 video if file exists under `assets/videos/<matching-name>.mp4`, else show poster + note「本地补齐视频文件后可播放」.
   - Prefill expected video filenames (user will copy from Desktop 作品集-视频精选):
     - 01-Apex精油-0623完片-1920x1080-75s.mp4
     - 02-Apex精油-v2天空木兰-1920x1080-28s.mp4
     - 03-Apex精油-v2地中海风-1920x1080-26s.mp4
     - 04-Aromasoul精油-MYWAY沙漠-1920x1080-44s.mp4
     - 05-Aromasoul精油机器-MYWAY海岸-1920x1080-34s.mp4
     - 06-Apex精油-1103确认-圣托里尼-1920x1080-29s.mp4
     - 07-Apex精油机器-白茶-1920x1080-34s.mp4
     - 08-香薰机-银色锥形-江景公寓-1080x1920-20s.mp4 (vertical)
     - 09-香薰机-黑色锥形-静奢室内-1080x1920-20s.mp4 (vertical)
     - 10-香薰机-A900S奶白-亚马逊-2560x1440-38s.mp4
     - 11-香薰机-V900最终-亚马逊-1920x1080-25s.mp4
   - Poster files are named like `08-香薰机-银色锥形-江景公寓-1080x1920-20s_contact.jpg` — map by stripping `_contact`.
   - Do NOT invent AIGC labels on these unless caption says so; treat shortlist as commercial/ad cuts. Keep UI room for an optional 「AIGC」badge for future items.

5. **运营案例**
   Case cards with honest metrics embedded (no fake dashboard / empty「项目数据」page):
   - 自然流：零广告预算下，单月自然流 GMV 约 $4000+
   - 达人建联：25+ 腰部达人，渠道单月 GMV 约 $6000+
   - 社媒：矩阵涨粉 80%+、曝光 20w+
   - 定价测试：核心产品 $269 → $99
   - Role boundary callout: 非 0-1 冷启动；接手前任 TikTok 负责人离职后的既有投流账号。职责覆盖 TikTok Shop / Amazon / Shopify、达人建联、美东美西海外仓履约、售后与保修索赔。
   - Process bullets OK (寄样 SOP / 分镜协作 / 履约售后) — keep concise; no invented SOP screenshots.

6. **关于 / 工具（optional short）**
   - 大专 · 视觉传达；3 年人像摄影 + 2 年平面 → 2025/10 转入跨境香薰品牌
   - Tools: Photoshop, Google Flow, Nano Banana / Pro, Veo 3.1, Kling, 星流 AI, Lovart
   - Do NOT overclaim commercial product photography finals (portrait only).

## UX / design
- Mobile-first; also look excellent on desktop (centered phone-like stage OR responsive wide layout — pick one coherent system; desktop may show phone frame for home like Feicut, but Amazon long pages must be comfortable to scroll on desktop).
- Dark premium theme, soft filmic contrast, restrained typography (Chinese + Latin). Avoid Feicut social chrome (评论/收藏/@飞咔).
- Smooth chapter transitions; sticky mini nav after home.
- Keyboard/accessible lightbox for long images; pinch/scroll friendly.
- Performance: lazy-load images; videos only load on play.
- Single-page app OR multi-page static — either fine. Prefer zero build step if possible (`index.html` + `assets/` + `css/` + `js/`), or a minimal Vite build if that yields cleaner code. If using a build, document `npm run build` and commit the `dist/` ready to open OR document clearly.
- README in Chinese: how to open locally, how to drop full videos into `assets/videos/`, how to deploy static hosting.

## Assets provided in uploads
Unpack `assets-pack.tgz` into the site `assets/` (or equivalent):
- `amazon-web/**` → web-optimized A+ JPGs
- `video-posters/**` → contact sheet posters
- `portrait.jpg`, `wechat-qr.png`, `resume.pdf`
- `refs/` Feicut/recording references for mood only — do not clone Feicut branding or claim to be Feicut
- `amazon-previews/` optional thumbnails

Also copy SPEC.md into the repo as `docs/SPEC.md` for reference.

## Success criteria
- Opening `index.html` (or `dist/index.html` after documented build) shows a complete navigable portfolio with all four chapters.
- All 15 Amazon images appear and open in a long-page viewer.
- All 11 video cards appear with posters; playback works when matching mp4s are present.
- Resume PDF and WeChat QR work; no phone number on home.
- Role boundaries and metrics appear as specified; no invented extra KPIs.
- README explains video drop-in and static deploy.
- Visual quality feels portfolio-grade (not a default Bootstrap template).

## Out of scope
- Backend, CMS, login, analytics cookies
- Editing brand source libraries
- Building a Feicut clone with social comments
- Portrait photography gallery (omit or one tiny optional aside at most)
