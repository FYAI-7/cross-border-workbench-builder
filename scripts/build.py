# -*- coding: utf-8 -*-
"""
cross-border-workbench-builder · 生成器 V1.0.0
作者：腾哥

用法：
    python build.py --config config.json --out "D:/输出目录"

config.json 由智能体在问答式访谈后生成，字段见 references/config-schema.md。
输出：
    <out>/<title>.html              单文件离线工作台
    <out>/<title>-使用说明.md       与该工作台配套的使用说明（强制附带）
    <out>/_bundle.check.js          供 node --check 的纯 JS 包（可忽略）
"""
import argparse
import datetime as _dt
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
SKILL = HERE.parent
ASSETS = SKILL / "assets"
SRC = ASSETS / "src"
CATS = ASSETS / "categories"

ORDER = [
    "core.js", "logic.js", "demo.js", "ai.js",
    "mod-overview.js", "mod-products.js", "mod-market.js", "mod-orders.js",
    "mod-inventory.js", "mod-service.js", "mod-finance.js", "mod-data.js", "app.js",
]

ALL_MODULES = [
    ("overview", "总览驾驶舱"),
    ("products", "商品资料中心"),
    ("market", "市场调研中心"),
    ("orders", "订单管理中心"),
    ("inventory", "库存补货中心"),
    ("service", "多语言客服中心"),
    ("finance", "利润分析中心"),
    ("data", "数据底座与设置"),
]
ALL_PLATS = [
    {"id": "amazon", "name": "Amazon", "commission": 0.15},
    {"id": "tiktok", "name": "TikTok Shop", "commission": 0.08},
    {"id": "temu", "name": "Temu", "commission": 0.05},
    {"id": "shopify", "name": "Shopify", "commission": 0.025},
    {"id": "direct", "name": "独立站", "commission": 0.03},
]
ALL_SITES = [
    {"id": "US", "country": "美国", "currency": "USD", "lang": "en"},
    {"id": "UK", "country": "英国", "currency": "GBP", "lang": "en"},
    {"id": "DE", "country": "德国", "currency": "EUR", "lang": "de"},
    {"id": "FR", "country": "法国", "currency": "EUR", "lang": "fr"},
    {"id": "JP", "country": "日本", "currency": "JPY", "lang": "ja"},
]


def pick(items, ids, key="id"):
    if not ids:
        return list(items)
    want = set(ids)
    return [x for x in items if x[key] in want]


def safe_name(s):
    s = re.sub(r'[\\/:*?"<>|]+', "_", str(s or "")).strip()
    return s or "跨境电商工作台"


def build_config(cfg):
    """把访谈得到的人类可读配置，规整成注入 HTML 的 CB_CONFIG。"""
    title = safe_name(cfg.get("title") or "跨境电商工作台")
    author = str(cfg.get("author") or "腾哥")
    version = str(cfg.get("version") or "1.0.0")
    modules = [m for m in (cfg.get("modules") or []) if m in dict(ALL_MODULES)]
    if not modules:
        modules = [k for k, _ in ALL_MODULES]

    plats = pick(ALL_PLATS, cfg.get("platforms"))
    sites = pick(ALL_SITES, cfg.get("sites"))

    cat_name = str(cfg.get("category") or "运动户外")
    cat_file = CATS / (cat_name + ".json")
    demo_cat = None
    if cat_file.exists():
        blob = json.loads(cat_file.read_text(encoding="utf-8"))
        demo_cat = {
            "label": blob.get("label", cat_name),
            "products": blob.get("products", []),
            "competitors": blob.get("competitors", []),
            "surveys": blob.get("surveys", []),
        }
    else:
        cat_name = "运动户外"
        blob = json.loads((CATS / "运动户外.json").read_text(encoding="utf-8"))
        demo_cat = {
            "label": blob.get("label", cat_name),
            "products": blob.get("products", []),
            "competitors": blob.get("competitors", []),
            "surveys": blob.get("surveys", []),
        }

    settings_in = cfg.get("settings") or {}
    st = settings_in.get("rates") or {}
    rates = {k: v for k, v in st.items() if k in ("USD", "GBP", "EUR", "JPY")}
    thresholds_in = settings_in.get("thresholds") or {}
    thresholds = {k: v for k, v in thresholds_in.items() if k in ("noUpdateDays", "surgePct", "coverageDays")}

    extras = cfg.get("extras") or {}
    extras = {
        "checkItems": [str(x) for x in (extras.get("checkItems") or [])],
        "costTypes": [str(x) for x in (extras.get("costTypes") or [])],
        "templates": [
            {"name": str(t.get("name") or ""), "text": str(t.get("text") or "")}
            for t in (extras.get("templates") or []) if isinstance(t, dict)
        ],
    }

    injection = {
        "title": title,
        "author": author,
        "version": version,
        "modules": modules,
        "categoryLabel": cat_name,
        "storageKey": "cb:state:v1:" + re.sub(r"[^A-Za-z0-9]+", "", title.lower())[:16],
        "settings": {
            "platforms": plats,
            "sites": sites,
            "rates": rates,
            "thresholds": thresholds,
        },
        "demoCategory": demo_cat,
        "extras": extras,
    }
    return injection, title, author, version, modules, cat_name, plats, sites


def read_manual_template():
    p = ASSETS / "使用说明模板.md"
    if p.exists():
        return p.read_text(encoding="utf-8")
    return ""


def render_manual(tpl, ctx):
    repl = {
        "__TITLE__": ctx["title"],
        "__AUTHOR__": ctx["author"],
        "__VERSION__": ctx["version"],
        "__DATE__": ctx["date"],
        "__CATEGORY__": ctx["category"],
        "__MODULES__": "、".join(ctx["module_names"]),
        "__PLATFORMS__": "、".join(ctx["platform_names"]) or "默认全部平台",
        "__SITES__": "、".join(ctx["site_names"]) or "默认全部站点",
        "__PERSONAL__": ctx["personal"],
        "__EXTRAS__": ctx["extras_text"],
    }
    out = tpl
    for k, v in repl.items():
        out = out.replace(k, str(v))
    return out


def main():
    ap = argparse.ArgumentParser(description="cross-border-workbench-builder 生成器 V1.0.0 · 作者：腾哥")
    ap.add_argument("--config", required=True, help="访谈后生成的 config.json 路径")
    ap.add_argument("--out", required=True, help="输出目录（不存在会自动创建）")
    args = ap.parse_args()

    cfg_path = pathlib.Path(args.config).resolve()
    if not cfg_path.exists():
        print(f"[error] 找不到配置文件：{cfg_path}")
        return 2
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    injection, title, author, version, modules, cat_name, plats, sites = build_config(cfg)

    out = pathlib.Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)

    # 1) 拼 JS 包
    parts = []
    for name in ORDER:
        p = SRC / name
        if not p.exists():
            print(f"[warn] 缺少源码 {name}，跳过")
            continue
        parts.append(f"/* ================= {name} ================= */\n" + p.read_text(encoding="utf-8"))
    js = "\n\n".join(parts)
    (out / "_bundle.check.js").write_text(js, encoding="utf-8")

    # 2) 模板替换
    html = (SRC / "template.html").read_text(encoding="utf-8")
    html = html.replace("__TITLE__", title).replace("__AUTHOR__", author).replace("__VERSION__", version)
    cfg_json = json.dumps(injection, ensure_ascii=False)
    cfg_script = "window.CB_CONFIG = " + cfg_json + ";"
    html = html.replace("/*__CONFIG__*/", cfg_script)
    html = html.replace("/*__STYLE__*/", (SRC / "style.css").read_text(encoding="utf-8"))
    html = html.replace("/*__SCRIPTS__*/", js)

    html_path = out / (title + ".html")
    html_path.write_text(html, encoding="utf-8")

    # 3) 强制附带使用说明
    tpl = read_manual_template()
    if tpl:
        module_names = [dict(ALL_MODULES)[m] for m in modules]
        extra = injection["extras"]
        extras_bits = []
        if extra["checkItems"]:
            extras_bits.append("- 发布前检查清单追加：" + "、".join(extra["checkItems"]))
        if extra["costTypes"]:
            extras_bits.append("- 成本类型追加：" + "、".join(extra["costTypes"]))
        if extra["templates"]:
            extras_bits.append("- 客服回复模板追加：" + "、".join(t["name"] for t in extra["templates"] if t["name"]))
        personal = cfg.get("personalNeed") or ""
        if not personal and isinstance(cfg.get("personalNeeds"), list):
            personal = "；".join(str(x) for x in cfg["personalNeeds"])
        ctx = {
            "title": title, "author": author, "version": version,
            "date": _dt.date.today().isoformat(),
            "category": cat_name,
            "module_names": module_names,
            "platform_names": [p["name"] for p in plats],
            "site_names": [s["country"] + "/" + s["id"] for s in sites],
            "personal": str(personal) if personal else "（访谈中已确认无额外个性化需求）",
            "extras_text": "\n".join(extras_bits) if extras_bits else "（未追加个性化字段，使用标准配置）",
        }
        manual = render_manual(tpl, ctx)
        (out / (title + "-使用说明.md")).write_text(manual, encoding="utf-8")

    kb = html_path.stat().st_size / 1024
    print(f"[ok] 生成 {html_path.name}: {kb:.1f} KB")
    print(f"[ok] 模块 {len(modules)} 个：{','.join(modules)}")
    print(f"[ok] 类目 {cat_name}；平台 {len(plats)}；站点 {len(sites)}")
    print(f"[ok] 使用说明已附带：{title}-使用说明.md")
    print(f"[ok] 署名 {author} · 版本 V{version}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
