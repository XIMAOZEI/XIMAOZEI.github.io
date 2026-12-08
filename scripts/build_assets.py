#!/usr/bin/env python3
"""只读处理桌面原始简历与视觉素材，生成 Web 轻量化资产与 data/manifest.json。"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None

PROJECT_ROOT = Path("/Users/ximaozei/.gemini/antigravity/scratch/aaron-chen-portfolio")
ASSETS_DIR = PROJECT_ROOT / "assets"
DATA_DIR = PROJECT_ROOT / "data"

RESUME_DIR = Path("/Users/ximaozei/Desktop/盐光视觉/简历")
AMAZON_DIR = Path("/Users/ximaozei/Desktop/亚马逊页面整理")


def ensure_rgb(img: Image.Image) -> Image.Image:
    """将任意图像（含 RGBA / P / LA）无损转为白底 RGB。"""
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        bg = Image.new("RGB", img.size, (250, 249, 246))
        alpha = img.convert("RGBA")
        bg.paste(alpha, mask=alpha.split()[3])
        return bg
    if img.mode != "RGB":
        return img.convert("RGB")
    return img


def resize_save_jpg(
    src: Path,
    dst: Path,
    max_width: int,
    quality: int = 84,
    crop_top_ratio: float | None = None,
) -> tuple[int, int]:
    """缩放并保存为优化 JPEG，返回最终尺寸 (width, height)。"""
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im = ensure_rgb(im)
        w, h = im.size
        if crop_top_ratio is not None and h > int(w * crop_top_ratio):
            im = im.crop((0, 0, w, int(w * crop_top_ratio)))
            w, h = im.size
        if w > max_width:
            new_h = max(1, int(round(h * (max_width / w))))
            im = im.resize((max_width, new_h), Image.Resampling.LANCZOS)
        w, h = im.size
        im.save(dst, format="JPEG", quality=quality, optimize=True, progressive=True)
        return w, h


def clean_aigc_title(stem: str, series_cn: str) -> str:
    """将原始文件名清洗为适合美术馆展签展示的优雅标题。"""
    s = stem
    # 去掉常见版本号与冗余标签
    s = re.sub(r"\(\d+\)$", "", s).strip()
    s = re.sub(r"[_\s]+(v\d+|V\d+|Batch\d+_\d+|Round\d+_\d+|拷贝|精选版\d*)", "", s)
    s = re.sub(r"^AROMASOUL[_\s]*", "", s, flags=re.IGNORECASE)
    s = re.sub(r"^\d+\.\s*", "", s)
    s = re.sub(r"^\d+_", "", s)
    s = s.replace("_", " · ").strip(" ·_")
    if not s:
        return series_cn
    return s


def format_duration(seconds_val: float | None) -> str:
    if not seconds_val or seconds_val <= 0:
        return "00:20"
    total = int(round(seconds_val))
    m, s = divmod(total, 60)
    return f"{m:02d}:{s:02d}"


def get_video_duration(src: Path) -> str:
    res = subprocess.run(
        ["/usr/bin/mdls", "-raw", "-name", "kMDItemDurationSeconds", str(src)],
        capture_output=True,
        text=True,
        check=False,
    )
    raw = res.stdout.strip()
    try:
        return format_duration(float(raw))
    except Exception:
        return "00:22"


def transcode_video(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size > 100_000:
        return
    subprocess.run(
        [
            "/usr/bin/avconvert",
            "--source",
            str(src),
            "--output",
            str(dst),
            "--preset",
            "PresetMediumQuality",
            "--replace",
        ],
        check=True,
        capture_output=True,
        text=True,
    )


def extract_video_poster(video_path: Path, dst_poster: Path) -> tuple[int, int]:
    dst_poster.parent.mkdir(parents=True, exist_ok=True)
    if dst_poster.exists() and dst_poster.stat().st_size > 5_000:
        with Image.open(dst_poster) as im:
            return im.size
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["/usr/bin/qlmanage", "-t", "-s", "720", "-o", tmp, str(video_path)],
            check=True,
            capture_output=True,
            text=True,
        )
        pngs = list(Path(tmp).glob("*.png"))
        if not pngs:
            raise RuntimeError(f"qlmanage 未生成封面: {video_path}")
        return resize_save_jpg(pngs[0], dst_poster, max_width=540, quality=82)


def process_profile() -> dict[str, str]:
    print("1/5 处理个人形象照与原二维码...")
    prof_dir = ASSETS_DIR / "profile"
    prof_dir.mkdir(parents=True, exist_ok=True)

    hero_src = RESUME_DIR / "个人形象" / "风格5-针织衫温暖质感.png"
    resume_src = RESUME_DIR / "个人形象" / "照片5-深色西装浅蓝衬衫沉稳可靠.jpg"
    qr_src = RESUME_DIR / "qrcode-1775644804588.png"

    resize_save_jpg(hero_src, prof_dir / "portrait-hero.jpg", max_width=900, quality=86)
    resize_save_jpg(resume_src, prof_dir / "portrait-resume.jpg", max_width=720, quality=86)
    shutil.copy2(qr_src, prof_dir / "qrcode.png")

    return {
        "heroPortrait": "assets/profile/portrait-hero.jpg",
        "resumePortrait": "assets/profile/portrait-resume.jpg",
        "legacyQr": "assets/profile/qrcode.png",
    }


def process_videos() -> list[dict[str, Any]]:
    print("2/5 转码 19 支竖屏视频与生成封面...")
    video_root = RESUME_DIR / "简历作品整理" / "视频作品"

    specs = [
        ("drama", "AI 剧情类", "ai剧情类", None, [
            ("香氛叙事短片 · 氛围转场", "AIGC 视频工作流生成 + 情绪节奏混剪，突出高奢香氛生活方式"),
            ("法式浪漫邂逅 · 剧情短片", "角色一致性控制与镜头景别切换，打造电影感品牌短叙事"),
            ("都市嗅觉记忆 · 场景故事", "AI 人物动态生成配合实拍产品镜头合成，兼顾质感与带货属性"),
            ("空间仪式感 · 情绪短片", "针对社媒自然流完播率优化的前 3 秒强视觉钩子叙事"),
        ]),
        ("talking", "AI 口播类", "ai口播类", None, [
            ("海外达人 AI 口播种草 · 01", "零样本外模成本下构建本土化英语/多语种 UGC 达人口播视频"),
            ("海外达人 AI 口播种草 · 02", "自然人声口型驱动 + 产品痛点脚本，直接用于 TikTok Shop 引流"),
            ("家居香氛测评口播 · 03", "真实居家光影场景生成，降低外模寄样周期与废片风险"),
            ("高客单价产品价值拆解 · 04", "围绕 $269 客单价香薰机痛点设计结构化口播脚本"),
            ("日常使用体验分享 · 05", "轻量 UGC 口吻搭配特写画面切入，提高独立站落地页转化"),
            ("节日节点促销口播 · 06", "面向黑五/圣诞节庆氛围定制的社媒矩阵日更口播素材"),
        ]),
        ("posing", "AI 摆拍类", "ai摆拍类", None, [
            ("外模质感摆拍展示 · 01", "以摄影光影与焦段经验编写 Prompt，还原真实商业大片皮肤与衣料质感"),
            ("高奢居家生活瞬间 · 02", "无外模实拍预算下的品牌视觉矩阵，适配 Instagram Reels 与 Shorts"),
            ("香氛仪式感随手拍 · 03", "模拟手机抓拍松弛感与自然日光透射，增强海外用户信任感"),
            ("法式极简氛围摆拍 · 04", "产品持握姿态与空间留白把控，服务高端酒店香薰调性"),
            ("多场景动态展示 · 05", "从静态 AI 精修图延展至连贯动态短视频，一套资产多端复用"),
        ]),
        ("self", "自拍自剪类", "自拍自剪类", [
            "export_1774604444354.MOV",
            "export_1774604473386.MOV",
            "export_1774604508522.MOV",
            "export_1774604632087.MOV",
        ], [
            ("实拍快剪 · 冷启动产品展示 01", "冷启动期零外援独立完成拍摄、布光与卡点剪辑"),
            ("实拍快剪 · 细节特写与雾效 02", "5 年商业摄影功底支撑下的产品金属质感与雾化微距呈现"),
            ("实拍快剪 · 居家空间体验 03", "实景桌面搭建与多机位节奏剪辑，直出社媒矩阵引流素材"),
            ("实拍快剪 · 氛围光影短片 04", "实拍素材结合调色风格化，兼顾自然流播放与独立站展示"),
        ]),
    ]

    results: list[dict[str, Any]] = []
    for cat_key, cat_label, folder_name, allow_list, meta_list in specs:
        src_dir = video_root / folder_name
        files = sorted(
            [p for p in src_dir.iterdir() if p.is_file() and not p.name.startswith(".")],
            key=lambda p: p.name,
        )
        if allow_list:
            by_name = {p.name: p for p in files}
            files = [by_name[n] for n in allow_list if n in by_name]

        for idx, src in enumerate(files, 1):
            slug = f"vid-{cat_key}-{idx:02d}"
            dst_mp4 = ASSETS_DIR / "videos" / f"{slug}.mp4"
            dst_poster = ASSETS_DIR / "videos" / "posters" / f"{slug}.jpg"
            print(f"   -> {slug} ({src.name})")
            transcode_video(src, dst_mp4)
            pw, ph = extract_video_poster(dst_mp4, dst_poster)
            duration = get_video_duration(src)
            title, note = meta_list[idx - 1] if idx - 1 < len(meta_list) else (f"{cat_label} {idx:02d}", "")
            results.append({
                "id": slug,
                "title": title,
                "category": cat_key,
                "categoryLabel": cat_label,
                "duration": duration,
                "src": f"assets/videos/{slug}.mp4",
                "poster": f"assets/videos/posters/{slug}.jpg",
                "w": pw,
                "h": ph,
                "note": note,
            })
    return results


def process_aigc() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    print("3/5 处理 11 个系列共 73 张 AIGC 香氛视觉大片...")
    aigc_root = RESUME_DIR / "精油ai图"

    series_specs = [
        ("santorini", "SANTORINI 圣托里尼", "SANTORINI 圣托里尼", "地中海日落胶片、蓝白阶梯与紫藤光影，打造高辨识度度假奢享视觉。"),
        ("romantic", "Romantic Encounter 浪漫邂逅", "Romantic Encounter 浪漫邂逅", "IMAX 70mm 叙事质感、钢琴琴键与巴黎雨夜，强化电影级情绪连接。"),
        ("karth", "KARTH 卡思", "KARTH 卡思", "丝绸质感、VIP 豪车与酒店礼遇场景，定位高净值生活方式。"),
        ("muses-kiss", "MUSE'S KISS 缪斯的吻", "MUSE'S KISS 缪斯的吻", "超现实雕像献礼、糖霜花卉与晨光花园，探索艺术化时尚视觉。"),
        ("ritz-carlton", "Ritz-Carlton 丽思卡尔顿", "Ritz-Carlton 丽思卡尔顿", "五星奢华套房与私人管家托盘，精准契合高端酒店香氛定位。"),
        ("w-hotel", "W-Hotel", "W-Hotel", "泳池水波、植物成分动态爆发与极简黑白时尚大片。"),
        ("white-tea", "White Tea 白茶", "White Tea 白茶", "玻璃试管装置、苔藓花园与浴室水汽，传递东方清冽纯净调性。"),
        ("blue-ocean", "Blue Ocean 蓝色海洋", "Blue Ocean 蓝色海洋", "21:9 宽幅破浪高速摄影与 IMAX 胶片质感，展现清透动感能量。"),
        ("hilton", "Hilton 3 希尔顿 3 号", "Hilton 3希尔顿3号", "冰镇凝露、水下丝绸与屋顶泳池景观，呈现清凉通透感官。"),
        ("my-way", "My Way", "My Way", "超现实悬浮花瓣星系、大理石光影与优雅女性手持特写。"),
        ("rainy-forest", "RainyForest 雨后丛林", "RainyForest 雨后丛林", "古树苔藓雨林、高对比板岩与湿发晨光人像，烘托有机森林气息。"),
    ]

    series_out: list[dict[str, Any]] = []
    works_out: list[dict[str, Any]] = []

    for s_slug, s_label, folder_name, s_desc in series_specs:
        s_dir = aigc_root / folder_name
        imgs = sorted(
            [
                p
                for p in s_dir.iterdir()
                if p.is_file() and not p.name.startswith(".") and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")
            ],
            key=lambda p: p.name,
        )
        series_out.append({
            "slug": s_slug,
            "name": s_label,
            "desc": s_desc,
            "count": len(imgs),
        })
        for idx, src in enumerate(imgs, 1):
            w_slug = f"{s_slug}-{idx:02d}"
            thumb_rel = f"assets/aigc/thumbs/{w_slug}.jpg"
            full_rel = f"assets/aigc/full/{w_slug}.jpg"
            resize_save_jpg(src, PROJECT_ROOT / thumb_rel, max_width=760, quality=80)
            fw, fh = resize_save_jpg(src, PROJECT_ROOT / full_rel, max_width=1800, quality=86)
            title = clean_aigc_title(src.stem, s_label)
            works_out.append({
                "id": w_slug,
                "series": s_slug,
                "seriesName": s_label,
                "title": title,
                "thumb": thumb_rel,
                "full": full_rel,
                "w": fw,
                "h": fh,
                "featured": idx <= 2,
            })
    return series_out, works_out


def process_aplus() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    print("4/5 处理亚马逊 A+ 长页 12 套与电商视觉精修 8 张...")
    aplus_specs = [
        ("apex-about", "ApexScent", "品牌旗舰店 · 关于我们", "品牌故事与研发实力视觉叙事，建立海外消费者对高客单智能香氛设备的信任。", AMAZON_DIR / "01-ApexScent/店铺/关于我们-电脑端/长图/长图-电脑端-APEX关于我们-电脑端.jpg"),
        ("apex-machines", "ApexScent", "品牌旗舰店 · 全系机器总览", "全系列智能扩香设备对比矩阵，清晰引导不同空间面积选型。", AMAZON_DIR / "01-ApexScent/店铺/机器页-电脑端/长图/长图-电脑端-APEX机器页-电脑端.jpg"),
        ("apex-a6-mini", "ApexScent", "A6 Mini 白色款 · A+ 详情页", "极简家居白色扩香机详情页，结合生活场景图与二流体雾化核心卖点拆解。", AMAZON_DIR / "01-ApexScent/A+/机器-A6-Mini-白色/长图/长图-电脑端-A6-Mini-白-电脑端A+.jpg"),
        ("apex-a6-plus", "ApexScent", "A6 Plus 黑色款 · A+ 详情页", "深邃黑金属机身与大空间覆盖能力视觉化呈现，服务商业与客厅场景。", AMAZON_DIR / "01-ApexScent/A+/机器-A6-Plus-黑色/长图/长图-电脑端-A6电脑端A+ 拷贝.jpg"),
        ("apex-a8-pro", "ApexScent", "A8 Pro 电镀旗舰 · A+ 详情页", "高客单价旗舰款视觉定调，突出工业级精工质感与智能 App 操控逻辑。", AMAZON_DIR / "01-ApexScent/A+/机器-A8-Pro-电镀/长图/长图-电脑端-A8 Pro 电镀 电脑端A+ 拷贝.jpg"),
        ("apex-15ml-set", "ApexScent", "15ml 五支装礼盒 · A+ 详情页", "多香型礼盒套装页面，利用情绪色卡与香调金字塔提升加购转化。", AMAZON_DIR / "01-ApexScent/A+/精油-15ml五支装/长图/长图-电脑端-15ml五支装-电脑端A+.jpg"),
        ("as-ritz", "Aromasoul", "丽思卡尔顿 250ml · A+ 详情页", "AIGC 酒店奢华场景大图直出结合标准亚马逊 A+ 模块排版，极大压缩拍摄成本。", AMAZON_DIR / "02-Aromasoul/AS新油/丽思卡尔顿 250ml/长图/长图-电脑端-丽思卡尔顿250ml-电脑端A+.jpg"),
        ("as-whotel", "Aromasoul", "W 酒店 120ml · A+ 详情页", "融合泳池水波与潮流美学视觉，塑造年轻先锋的奢华酒店香氛体验。", AMAZON_DIR / "02-Aromasoul/AS新油/W HOTEL/长图/长图-电脑端-W酒店-120ml-电脑端A+.jpg"),
        ("as-myway", "Aromasoul", "My Way 升级版 · A+ 详情页", "以超现实花瓣星系与清晨光影构建情感共鸣，打造爆款单品详情结构。", AMAZON_DIR / "02-Aromasoul/AS新油/MYWAY 升级版/长图/长图-电脑端-MYWAY升级版-120ml-电脑端A+.jpg"),
        ("as-santal", "Aromasoul", "Santal 120ml · A+ 详情页", "木质檀香基调排版，克制留白搭配沉稳暖棕色系。", AMAZON_DIR / "02-Aromasoul/AS新油/SANTAL 120ml/长图/长图-电脑端-SANTAL-120ml-电脑端.jpg"),
        ("as-whitetea", "Aromasoul", "白茶经典版 120ml · A+ 详情页", "清新治愈系视觉体系，通过植物原料与水汽画面强化纯天然调性。", AMAZON_DIR / "02-Aromasoul/AS新油/白茶120ml 经典版/长图/长图-电脑端-白茶经典版120ml-电脑端A+.jpg"),
        ("as-sandalwood", "Aromasoul", "檀香逃离 120ml · A+ 详情页", "故事感场景串联，从视觉锚点引导用户沉浸阅读完整个页面。", AMAZON_DIR / "02-Aromasoul/AS新油/檀香逃离 120ml/长图/长图-电脑端-檀香逃离120ml-电脑端A+.jpg"),
    ]

    aplus_out: list[dict[str, Any]] = []
    for slug, brand, title, desc, src in aplus_specs:
        thumb_rel = f"assets/aplus/thumbs/{slug}.jpg"
        full_rel = f"assets/aplus/full/{slug}.jpg"
        resize_save_jpg(src, PROJECT_ROOT / thumb_rel, max_width=720, quality=82, crop_top_ratio=1.15)
        fw, fh = resize_save_jpg(src, PROJECT_ROOT / full_rel, max_width=1280, quality=84)
        aplus_out.append({
            "id": slug,
            "brand": brand,
            "title": title,
            "desc": desc,
            "thumb": thumb_rel,
            "full": full_rel,
            "w": fw,
            "h": fh,
            "isLong": True,
        })

    retouch_dir = RESUME_DIR / "简历作品整理" / "店铺平面设计" / "ai精油精修"
    retouch_picks = [
        ("retouch-01", "Blue Ocean · 店铺精修主图 A", "Blue Ocean2.jpg"),
        ("retouch-02", "Blue Ocean · 店铺精修主图 B", "Blue Ocean8.jpg"),
        ("retouch-03", "MUSE'S KISS · 时尚精修主图", "MUSE'S-KISS6.jpg"),
        ("retouch-04", "MY WAY · 电商视觉精修 A", "MY WAY2.jpg"),
        ("retouch-05", "MY WAY · 电商视觉精修 B", "MY WAY8.jpg"),
        ("retouch-06", "RainyForest · 雨林氛围精修", "RainyForest2.jpg"),
        ("retouch-07", "Hotel Collection · 酒店系列主图", "hotel collection diffuser oil.jpg"),
        ("retouch-08", "Sentiment · 香氛套组精修", "sentiment diffuser oils.jpg"),
    ]
    retouch_out: list[dict[str, Any]] = []
    for slug, title, fname in retouch_picks:
        src = retouch_dir / fname
        thumb_rel = f"assets/aplus/retouch/thumbs/{slug}.jpg"
        full_rel = f"assets/aplus/retouch/full/{slug}.jpg"
        resize_save_jpg(src, PROJECT_ROOT / thumb_rel, max_width=760, quality=82)
        fw, fh = resize_save_jpg(src, PROJECT_ROOT / full_rel, max_width=1600, quality=86)
        retouch_out.append({
            "id": slug,
            "title": title,
            "thumb": thumb_rel,
            "full": full_rel,
            "w": fw,
            "h": fh,
        })
    return aplus_out, retouch_out


def process_photography() -> list[dict[str, Any]]:
    print("5/5 处理商业产品摄影与机器精修 16 张...")
    photo_dir = RESUME_DIR / "简历作品整理" / "产品摄影"
    machine_dir = RESUME_DIR / "简历作品整理" / "店铺平面设计" / "机器精修"

    photo_files = sorted(
        [p for p in photo_dir.iterdir() if p.is_file() and not p.name.startswith(".")],
        key=lambda p: p.name,
    )[:12]
    machine_files = sorted(
        [p for p in machine_dir.iterdir() if p.is_file() and not p.name.startswith(".")],
        key=lambda p: p.name,
    )

    items: list[tuple[str, str, str, Path]] = []
    for idx, p in enumerate(photo_files, 1):
        items.append((f"photo-{idx:02d}", f"商业静物棚拍 · {p.stem}", "产品实拍", p))
    machine_titles = [
        "香薰设备商业精修 · 主视觉",
        "极简机身去背景精修 · 白色光影",
        "多型号产品矩阵合成图",
        "银色金属质感与遥控器精修",
    ]
    for idx, p in enumerate(machine_files, 1):
        t = machine_titles[idx - 1] if idx - 1 < len(machine_titles) else f"机器精修 · {p.stem}"
        items.append((f"machine-{idx:02d}", t, "商业精修", p))

    out: list[dict[str, Any]] = []
    for slug, title, tag, src in items:
        thumb_rel = f"assets/photography/thumbs/{slug}.jpg"
        full_rel = f"assets/photography/full/{slug}.jpg"
        resize_save_jpg(src, PROJECT_ROOT / thumb_rel, max_width=760, quality=82)
        fw, fh = resize_save_jpg(src, PROJECT_ROOT / full_rel, max_width=1600, quality=86)
        out.append({
            "id": slug,
            "title": title,
            "tag": tag,
            "thumb": thumb_rel,
            "full": full_rel,
            "w": fw,
            "h": fh,
        })
    return out


def compute_stats() -> dict[str, Any]:
    total_bytes = 0
    max_file = ("", 0)
    count = 0
    for p in ASSETS_DIR.rglob("*"):
        if p.is_file():
            sz = p.stat().st_size
            total_bytes += sz
            count += 1
            if sz > max_file[1]:
                max_file = (str(p.relative_to(PROJECT_ROOT)), sz)
    return {
        "fileCount": count,
        "totalMB": round(total_bytes / (1024 * 1024), 2),
        "maxFile": max_file[0],
        "maxFileMB": round(max_file[1] / (1024 * 1024), 2),
    }


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    profile_assets = process_profile()
    videos = process_videos()
    aigc_series, aigc_works = process_aigc()
    aplus_works, retouch_works = process_aplus()
    photography = process_photography()
    stats = compute_stats()

    manifest = {
        "profileAssets": profile_assets,
        "videos": videos,
        "aigcSeries": aigc_series,
        "aigcWorks": aigc_works,
        "aplusWorks": aplus_works,
        "retouchWorks": retouch_works,
        "photography": photography,
        "stats": stats,
    }
    manifest_path = DATA_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n构建完成! 共生成 {stats['fileCount']} 个媒体文件，总大小 {stats['totalMB']} MB，"
          f"最大单文件 {stats['maxFile']} ({stats['maxFileMB']} MB)。")


if __name__ == "__main__":
    main()
