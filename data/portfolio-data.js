/**
 * 自己改文案，只改这个文件里引号中的文字，然后提交到 main。
 * 步骤见仓库根目录《怎么自己改.md》。
 *
 * 最常改：
 * - profile.nameCn / nameEn          姓名
 * - profile.roleLine                 职位（首页、页脚、二维码名片一起变）
 * - profile.summary / summaryShort   履历长简介 / 首页短简介
 * - profile.status / city            到岗状态、城市
 * - profile.age / educationBrief / experienceYears
 * - profile.phone / email / wechat / wechatName
 * - profile.portrait                 简历/打印照片，默认 assets/profile/portrait.jpg
 * - profile.portraitHero             首页头像，默认 assets/profile/portrait-hero.jpg
 * - profile.metrics[]                首页四个数字。value 是最终显示，num / prefix / suffix 只给动画用
 * - profile.skills[]                 技能标题和说明
 * - profile.experiences[]            工作经历
 * - profile.education                教育与奖项
 * - videos[]                         短片标题、分类、说明、视频和封面路径
 * - site.sections                    四个栏目的导航名、标题、导语
 * - site.videoFilters / commercialTabs  短片筛选和商业落地两个标签的名字（key 不要改）
 * - site.resumeLabels                履历里「方向 / 技能 / 经历 / 教育」这几个小标题
 * - site.pageTitle / pageDescription 浏览器标签和搜索摘要
 *
 * 换图：用同名文件覆盖 assets/ 里的文件，或把上面的路径改成新文件名。
 * 引号、逗号、括号要成对。中文引号“”可以写在句子里，英文双引号 " 会把文件改坏、页面变空白。
 */
window.PORTFOLIO_DATA = {
  "profile": {
    "nameCn": "陈耀隆",
    "nameEn": "Aaron Chen",
    "brandName": "盐光视觉",
    "roleLine": "跨境电商运营 · 视觉交付",
    "summary": "跨境电商运营，同时负责视觉交付。以商业摄影和视觉设计的底子，在未来香研单人接手高客单（$269）香薰设备的 TikTok Shop 与 Shopify：零广告预算下单月自然流 GMV $4000+，建联 25+ 海外腰部达人、该渠道月 GMV $6000+，社媒曝光 20w+、涨粉 80%+。AIGC 生图和混剪用来补素材、做详情页和短视频，服务运营，而不是单独的职业标题。",
    "summaryShort": "跨境电商运营，并交付店铺与内容视觉。接手高客单香薰设备的 TikTok Shop 与 Shopify，零广告预算下有记下的自然流和达人结果。",
    "status": "随时到岗",
    "city": "深圳",
    "age": "28岁",
    "educationBrief": "专科",
    "experienceYears": "7年",
    "phone": "15820634886",
    "email": "chaooolong@gmail.com",
    "wechat": "XIMAOZEI",
    "wechatName": "吸猫贼",
    "portrait": "assets/profile/portrait.jpg",
    "portraitHero": "assets/profile/portrait-hero.jpg",
    "metrics": [
      {
        "value": "7 年",
        "num": 7,
        "prefix": "",
        "suffix": " 年",
        "label": "视觉与内容实战",
        "short": "视觉与内容"
      },
      {
        "value": "$10,000+",
        "num": 10000,
        "prefix": "$",
        "suffix": "+",
        "label": "自然流+达人月GMV",
        "short": "自然流 + 达人"
      },
      {
        "value": "25+",
        "num": 25,
        "prefix": "",
        "suffix": "+",
        "label": "海外腰部 KOL 建联",
        "short": "腰部达人"
      },
      {
        "value": "20w+",
        "num": 20,
        "prefix": "",
        "suffix": "w+",
        "label": "社媒曝光 · 涨粉 80%+",
        "short": "社媒曝光"
      }
    ],
    "skills": [
      {
        "title": "TK / 独立站基础运营",
        "desc": "0–1 实操 TikTok Shop 上架、活动提报、达人邀约、商品卡优化；熟练跟进 Shopify 独立站维护发货与售后履约，曾主导高客单 [$269 至 $99] 阶梯式价格敏感度测试寻找利润最优解。"
      },
      {
        "title": "AI 视频与视觉设计",
        "desc": "5 年摄影与设计底子，光影构图敏锐；掌握“AIGC + 混剪”工作流，可在缺素材无外模预算下，低成本量产海外本土化 AI 达人视频、社媒引流素材与高转化视觉图片。"
      },
      {
        "title": "海外达人建联与跟进",
        "desc": "熟练 Fastmoss 等插件开发管理海外腰部及初级 KOL 达人，输出“寄样 + 分镜草图”SOP 直接指导红人拍摄细节，从源头减少无效废片，保障转化质量。"
      },
      {
        "title": "社媒内容规划与维护",
        "desc": "掌握自然流获客底层逻辑，通过 AI 视觉差异化策划日常及节日热点营销，统筹 TikTok、Instagram、YouTube、Facebook 等社媒矩阵日更分发。"
      }
    ],
    "experiences": [
      {
        "role": "跨境全栈运营",
        "dates": "2025/10 — 2026/04",
        "company": "未来香研（深圳）科技有限公司",
        "summary": "在原团队流失、零广告预算下，单人半路接手高客单 [$269] 香薰机 TikTok Shop 与 Shopify 后台及履约闭环，单月自然流 GMV 突破 [$4000+]；独立建联 [25+] 位海外腰部 KOC/KOL 并提供脚本，拉动渠道单月 GMV 超 [$6000+]。",
        "highlights": [
          {
            "title": "从自拍自剪到 AI 低成本素材",
            "desc": "初期独立包揽实景拍摄与剪辑解决冷启动素材荒；后期自学跑通“AIGC 生图 + 场景多样化 + 混剪”工作流，低成本替代高昂外模拍摄，量产高质量虚拟 UGC 带货视频。"
          },
          {
            "title": "TikTok / 独立站基础运营",
            "desc": "实操 TikTok Shop（上架改价、秒杀提报、达人邀约）与 Shopify 后台；主导核心产品阶梯式价格测试，并结合 AIGC 优化独立站视觉页面及渠道履约售后。"
          },
          {
            "title": "达人建联与拍摄脚本沟通",
            "desc": "使用 Fastmoss 开发邀约 TK/IG 腰部及初级达人，寄样同步提供“视觉分镜 + 拍摄脚本”，严格把控红人素材调性以便回传二次创作。"
          },
          {
            "title": "社媒矩阵自然流日常维护",
            "desc": "统筹 TikTok、Instagram、Facebook、YouTube、Pinterest 日常规划，策划日常与黑五/圣诞等节日营销视频，实现全网涨粉 80%+、总曝光突破 20w+。"
          }
        ]
      },
      {
        "role": "首席摄影师",
        "dates": "2022/03 — 2025/10",
        "company": "广东省佛山市肯尼森岚有限公司",
        "bullets": [
          "负责商业拍摄、人像写真与婚纱旅拍全流程拍摄及后期精修把控，沉淀扎实的光影布控、镜头焦段与情绪抓拍功底，直接反哺 AI 生图的精准 Prompt 提示词编写。",
          "具备丰富的现场模特沟通与动作指导经验，并已无缝转化为“指导 TikTok 达人拍摄脚本”，大幅降低寄样废片率。"
        ]
      },
      {
        "role": "电商设计师",
        "dates": "2019/03 — 2021/07",
        "company": "广东小冰火人网络科技股份有限公司",
        "bullets": [
          "负责铁三角耳机国内及海外官方旗舰店铺整体视觉定调与页面设计。",
          "主导 2019–2021 年天猫大促全链路视觉交付（首页、手绘主视觉及直通车/钻展付费推广素材），大促累计助力店铺实现超 5000 万元营业额（双十一超 1400 万，618 约 900 万）。"
        ]
      }
    ],
    "education": {
      "major": "视觉传达设计与制作",
      "dates": "2016/09 — 2018/10",
      "school": "广州城市职业学院（专科）",
      "role": "艺术设计系新闻社副社长",
      "awards": [
        "技能竞赛之“传承国学经典”书签大赛优秀奖",
        "学院文化衫设计大赛二等奖",
        "2016–2017 学年年度“优秀学生”",
        "2016–2017 学年年度奖学金二等奖",
        "2017 年番禺职校婚纱摄影大赛二等奖"
      ]
    }
  },
  "site": {
    "year": "2026",
    "pageTitle": "陈耀隆 Aaron Chen · 跨境电商运营 · 视觉交付",
    "pageDescription": "陈耀隆（Aaron Chen）跨境电商运营与视觉交付：短片、商业视觉、A+ 与棚拍，以及个人履历。邮箱 chaooolong@gmail.com，微信 吸猫贼。",
    "galleryTitle": "视觉画廊 · 陈耀隆 Aaron Chen",
    "galleryDescription": "陈耀隆（Aaron Chen）商业视觉档案：按系列筛选香氛与酒店场景图，点开查看大图。跨境电商运营 · 视觉交付。",
    "qrTitle": "扫码名片",
    "qrLead": "二维码使用当前页面地址。部署到公网后，扫码即可打开这份作品集。",
    "qrGalleryLead": "二维码指向作品集首页，使用当前站点地址。",
    "sections": {
      "videos": {
        "index": "01",
        "nav": "动态影像",
        "dock": "影像",
        "title": "动态影像",
        "intro": "八支短片，覆盖剧情、口播、摆拍和实拍快剪，服务店铺和社媒。左右滑动，点开播放。"
      },
      "visual": {
        "index": "02",
        "nav": "视觉画廊",
        "dock": "视觉",
        "title": "视觉画廊",
        "intro": "首页只留几张封面。完整商业视觉档案在下一页，可按系列筛选、点开看大图。",
        "enter": "进入画廊"
      },
      "commercial": {
        "index": "03",
        "nav": "商业落地",
        "dock": "落地",
        "title": "商业落地",
        "intro": "A+ 详情长页和棚拍精修，直接服务店铺。点开看完整页面。"
      },
      "resume": {
        "index": "04",
        "nav": "个人履历",
        "dock": "履历",
        "title": "个人履历",
        "intro": "经历、技能和联系方式。可扫码分享，或导出 A4。"
      }
    },
    "videoFilters": [
      { "key": "all", "label": "全部" },
      { "key": "drama", "label": "剧情" },
      { "key": "talking", "label": "口播" },
      { "key": "posing", "label": "摆拍" },
      { "key": "self", "label": "实拍" }
    ],
    "commercialTabs": [
      { "key": "aplus", "label": "A+ 长页" },
      { "key": "photo", "label": "棚拍精修" }
    ],
    "resumeLabels": {
      "direction": "方向：",
      "educationPrefix": "学历 ",
      "experiencePrefix": "经验 ",
      "skills": "技能",
      "skillsEn": "Skills",
      "experience": "经历",
      "experienceEn": "Experience",
      "education": "教育",
      "educationEn": "Education"
    }
  },
  "videos": [
    {
      "id": "vid-drama-01",
      "title": "香氛叙事 · 氛围转场短片",
      "category": "drama",
      "categoryLabel": "AI 剧情类",
      "duration": "00:22",
      "src": "assets/videos/vid-drama-01.mp4",
      "poster": "assets/videos/posters/vid-drama-01.jpg",
      "w": 320,
      "h": 568,
      "note": "AIGC 视频工作流 + 情绪节奏混剪，突出高奢生活方式"
    },
    {
      "id": "vid-drama-02",
      "title": "法式浪漫邂逅 · 剧情短片",
      "category": "drama",
      "categoryLabel": "AI 剧情类",
      "duration": "00:28",
      "src": "assets/videos/vid-drama-02.mp4",
      "poster": "assets/videos/posters/vid-drama-02.jpg",
      "w": 320,
      "h": 568,
      "note": "角色一致性控制与镜头景别切换，打造电影感品牌叙事"
    },
    {
      "id": "vid-talking-01",
      "title": "海外达人 AI 口播种草 01",
      "category": "talking",
      "categoryLabel": "AI 口播类",
      "duration": "00:20",
      "src": "assets/videos/vid-talking-01.mp4",
      "poster": "assets/videos/posters/vid-talking-01.jpg",
      "w": 320,
      "h": 568,
      "note": "零外模成本构建本土化英语 UGC 达人口播，直用于 TK 引流"
    },
    {
      "id": "vid-talking-02",
      "title": "海外达人 AI 口播种草 02",
      "category": "talking",
      "categoryLabel": "AI 口播类",
      "duration": "00:30",
      "src": "assets/videos/vid-talking-02.mp4",
      "poster": "assets/videos/posters/vid-talking-02.jpg",
      "w": 320,
      "h": 568,
      "note": "自然人声口型驱动 + 痛点脚本，解决冷启动素材荒"
    },
    {
      "id": "vid-posing-01",
      "title": "外模质感摆拍大片 01",
      "category": "posing",
      "categoryLabel": "AI 摆拍类",
      "duration": "00:26",
      "src": "assets/videos/vid-posing-01.mp4",
      "poster": "assets/videos/posters/vid-posing-01.jpg",
      "w": 320,
      "h": 568,
      "note": "摄影光影与焦段经验编写 Prompt，还原真实皮肤与衣料质感"
    },
    {
      "id": "vid-posing-02",
      "title": "高奢居家生活瞬间 02",
      "category": "posing",
      "categoryLabel": "AI 摆拍类",
      "duration": "00:20",
      "src": "assets/videos/vid-posing-02.mp4",
      "poster": "assets/videos/posters/vid-posing-02.jpg",
      "w": 320,
      "h": 568,
      "note": "无外模实拍预算下打造国际调性 Reels / Shorts 视觉矩阵"
    },
    {
      "id": "vid-self-01",
      "title": "实拍快剪 · 冷启动产品展示",
      "category": "self",
      "categoryLabel": "自拍自剪类",
      "duration": "00:23",
      "src": "assets/videos/vid-self-01.mp4",
      "poster": "assets/videos/posters/vid-self-01.jpg",
      "w": 320,
      "h": 568,
      "note": "独立完成拍摄、布光与卡点剪辑，打通从 0 到 1 内容链路"
    },
    {
      "id": "vid-self-02",
      "title": "实拍快剪 · 雾化细节微距",
      "category": "self",
      "categoryLabel": "自拍自剪类",
      "duration": "00:23",
      "src": "assets/videos/vid-self-02.mp4",
      "poster": "assets/videos/posters/vid-self-02.jpg",
      "w": 320,
      "h": 568,
      "note": "5 年商业摄影底子支撑的金属质感与水雾氛围呈现"
    }
  ],
  "aigcSeries": [
    {
      "slug": "cinema",
      "name": "电影叙事",
      "desc": "21:9 宽幅电影景别与胶片质感，强化香氛品牌故事张力。",
      "count": 4
    },
    {
      "slug": "luxury",
      "name": "奢华酒店",
      "desc": "围绕五星酒店与高净值场景，构筑高端空间嗅觉记忆。",
      "count": 4
    },
    {
      "slug": "nature",
      "name": "自然意境",
      "desc": "水波、花瓣与雨林苔藓的微观表达，传递纯正自然香调。",
      "count": 4
    }
  ],
  "aigcWorks": [
    {
      "id": "santorini-04",
      "series": "cinema",
      "seriesName": "电影叙事",
      "title": "圣托里尼 · 日落余晖宽幅胶片",
      "thumb": "assets/aigc/thumbs/santorini-04.jpg",
      "full": "assets/aigc/full/santorini-04.jpg",
      "w": 1800,
      "h": 764,
      "featured": false
    },
    {
      "id": "romantic-03",
      "series": "cinema",
      "seriesName": "电影叙事",
      "title": "浪漫邂逅 · 钢琴琴键 IMAX 70mm",
      "thumb": "assets/aigc/thumbs/romantic-03.jpg",
      "full": "assets/aigc/full/romantic-03.jpg",
      "w": 1800,
      "h": 764,
      "featured": false
    },
    {
      "id": "romantic-07",
      "series": "cinema",
      "seriesName": "电影叙事",
      "title": "浪漫邂逅 · 巴黎雨夜 21:9",
      "thumb": "assets/aigc/thumbs/romantic-07.jpg",
      "full": "assets/aigc/full/romantic-07.jpg",
      "w": 1800,
      "h": 771,
      "featured": false
    },
    {
      "id": "muses-kiss-06",
      "series": "cinema",
      "seriesName": "电影叙事",
      "title": "缪斯的吻 · 雕像之手献礼",
      "thumb": "assets/aigc/thumbs/muses-kiss-06.jpg",
      "full": "assets/aigc/full/muses-kiss-06.jpg",
      "w": 1800,
      "h": 1344,
      "featured": false
    },
    {
      "id": "ritz-carlton-01",
      "series": "luxury",
      "seriesName": "奢华酒店",
      "title": "丽思卡尔顿 · 奢华套房光影",
      "thumb": "assets/aigc/thumbs/ritz-carlton-01.jpg",
      "full": "assets/aigc/full/ritz-carlton-01.jpg",
      "w": 1800,
      "h": 764,
      "featured": true
    },
    {
      "id": "karth-08",
      "series": "luxury",
      "seriesName": "奢华酒店",
      "title": "KARTH 卡思 · VIP 豪车礼遇",
      "thumb": "assets/aigc/thumbs/karth-08.jpg",
      "full": "assets/aigc/full/karth-08.jpg",
      "w": 1800,
      "h": 764,
      "featured": false
    },
    {
      "id": "w-hotel-05",
      "series": "luxury",
      "seriesName": "奢华酒店",
      "title": "W-Hotel · 泳池水波纹影",
      "thumb": "assets/aigc/thumbs/w-hotel-05.jpg",
      "full": "assets/aigc/full/w-hotel-05.jpg",
      "w": 1800,
      "h": 764,
      "featured": false
    },
    {
      "id": "hilton-04",
      "series": "luxury",
      "seriesName": "奢华酒店",
      "title": "希尔顿 3 号 · 房卡与欢迎礼",
      "thumb": "assets/aigc/thumbs/hilton-04.jpg",
      "full": "assets/aigc/full/hilton-04.jpg",
      "w": 1800,
      "h": 1005,
      "featured": false
    },
    {
      "id": "white-tea-06",
      "series": "nature",
      "seriesName": "自然意境",
      "title": "白茶 · 玻璃试管成分装置",
      "thumb": "assets/aigc/thumbs/white-tea-06.jpg",
      "full": "assets/aigc/full/white-tea-06.jpg",
      "w": 1800,
      "h": 764,
      "featured": false
    },
    {
      "id": "blue-ocean-04",
      "series": "nature",
      "seriesName": "自然意境",
      "title": "蓝色海洋 · 破浪高速摄影",
      "thumb": "assets/aigc/thumbs/blue-ocean-04.jpg",
      "full": "assets/aigc/full/blue-ocean-04.jpg",
      "w": 1584,
      "h": 672,
      "featured": false
    },
    {
      "id": "my-way-05",
      "series": "nature",
      "seriesName": "自然意境",
      "title": "My Way · 悬浮花瓣星系",
      "thumb": "assets/aigc/thumbs/my-way-05.jpg",
      "full": "assets/aigc/full/my-way-05.jpg",
      "w": 1800,
      "h": 1344,
      "featured": false
    },
    {
      "id": "rainy-forest-02",
      "series": "nature",
      "seriesName": "自然意境",
      "title": "雨后丛林 · 古树苔藓雨林",
      "thumb": "assets/aigc/thumbs/rainy-forest-02.jpg",
      "full": "assets/aigc/full/rainy-forest-02.jpg",
      "w": 1200,
      "h": 896,
      "featured": true
    }
  ],
  "aplusWorks": [
    {
      "id": "apex-about",
      "brand": "ApexScent",
      "title": "品牌旗舰店 · 关于我们",
      "desc": "品牌故事与研发实力视觉叙事，建立海外消费者对高客单智能香氛设备的信任。",
      "thumb": "assets/aplus/thumbs/apex-about.jpg",
      "full": "assets/aplus/full/apex-about.jpg",
      "w": 1280,
      "h": 1946,
      "isLong": true
    },
    {
      "id": "apex-a8-pro",
      "brand": "ApexScent",
      "title": "A8 Pro 电镀旗舰 · A+ 详情页",
      "desc": "高客单价旗舰款视觉定调，突出工业级精工质感与智能 App 操控逻辑。",
      "thumb": "assets/aplus/thumbs/apex-a8-pro.jpg",
      "full": "assets/aplus/full/apex-a8-pro.jpg",
      "w": 1280,
      "h": 3148,
      "isLong": true
    },
    {
      "id": "apex-a6-mini",
      "brand": "ApexScent",
      "title": "A6 Mini 白色款 · A+ 详情页",
      "desc": "极简家居白色扩香机详情页，结合生活场景图与二流体雾化核心卖点拆解。",
      "thumb": "assets/aplus/thumbs/apex-a6-mini.jpg",
      "full": "assets/aplus/full/apex-a6-mini.jpg",
      "w": 1280,
      "h": 3148,
      "isLong": true
    },
    {
      "id": "as-ritz",
      "brand": "Aromasoul",
      "title": "丽思卡尔顿 250ml · A+ 详情页",
      "desc": "AIGC 酒店奢华场景大图直出结合标准亚马逊 A+ 模块排版，极大压缩拍摄成本。",
      "thumb": "assets/aplus/thumbs/as-ritz.jpg",
      "full": "assets/aplus/full/as-ritz.jpg",
      "w": 1280,
      "h": 3148,
      "isLong": true
    },
    {
      "id": "as-whotel",
      "brand": "Aromasoul",
      "title": "W 酒店 120ml · A+ 详情页",
      "desc": "融合泳池水波与潮流美学视觉，塑造年轻先锋的奢华酒店香氛体验。",
      "thumb": "assets/aplus/thumbs/as-whotel.jpg",
      "full": "assets/aplus/full/as-whotel.jpg",
      "w": 1280,
      "h": 3148,
      "isLong": true
    },
    {
      "id": "as-myway",
      "brand": "Aromasoul",
      "title": "My Way 升级版 · A+ 详情页",
      "desc": "以超现实花瓣星系与清晨光影构建情感共鸣，打造爆款单品详情结构。",
      "thumb": "assets/aplus/thumbs/as-myway.jpg",
      "full": "assets/aplus/full/as-myway.jpg",
      "w": 1280,
      "h": 3148,
      "isLong": true
    }
  ],
  "photography": [
    {
      "id": "photo-01",
      "title": "商业静物棚拍 · 极简光影",
      "tag": "产品实拍",
      "thumb": "assets/photography/thumbs/photo-01.jpg",
      "full": "assets/photography/full/photo-01.jpg",
      "w": 1600,
      "h": 2400
    },
    {
      "id": "photo-04",
      "title": "商业静物棚拍 · 玻璃通透质感",
      "tag": "产品实拍",
      "thumb": "assets/photography/thumbs/photo-04.jpg",
      "full": "assets/photography/full/photo-04.jpg",
      "w": 1600,
      "h": 2400
    },
    {
      "id": "photo-07",
      "title": "商业静物棚拍 · 空间氛围构图",
      "tag": "产品实拍",
      "thumb": "assets/photography/thumbs/photo-07.jpg",
      "full": "assets/photography/full/photo-07.jpg",
      "w": 1600,
      "h": 2400
    },
    {
      "id": "photo-10",
      "title": "商业静物棚拍 · 细节特写",
      "tag": "产品实拍",
      "thumb": "assets/photography/thumbs/photo-10.jpg",
      "full": "assets/photography/full/photo-10.jpg",
      "w": 1600,
      "h": 2400
    },
    {
      "id": "machine-01",
      "title": "香薰设备商业精修 · 主视觉",
      "tag": "商业精修",
      "thumb": "assets/photography/thumbs/machine-01.jpg",
      "full": "assets/photography/full/machine-01.jpg",
      "w": 1600,
      "h": 1600
    },
    {
      "id": "machine-04",
      "title": "银色金属质感与遥控器精修",
      "tag": "商业精修",
      "thumb": "assets/photography/thumbs/machine-04.jpg",
      "full": "assets/photography/full/machine-04.jpg",
      "w": 1600,
      "h": 2000
    }
  ]
};
