# config.json 字段说明（必读）

> 作者：腾哥 ｜ cross-border-workbench-builder V1.0.0

访谈结束后，按本文件写 config.json，再交给 `scripts/build.py`。

## 最小示例

```json
{
  "title": "跨境电商工作台",
  "author": "腾哥",
  "version": "1.0.0",
  "platforms": ["amazon", "tiktok", "temu", "shopify", "direct"],
  "sites": ["US", "UK", "DE", "FR", "JP"],
  "category": "运动户外",
  "modules": ["overview", "products", "market", "orders", "inventory", "service", "finance", "data"],
  "personalNeed": "已确认无额外个性化需求",
  "extras": {
    "checkItems": [],
    "costTypes": [],
    "templates": []
  }
}
```

## 字段逐项说明

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | string | 否 | 工作台名称，默认「跨境电商工作台」。会用于 HTML 标题、侧栏、备份文件名、使用说明文件名。 |
| `author` | string | 否 | 署名，默认「腾哥」。写入 meta、侧栏页脚、备份 JSON、使用说明各处。 |
| `version` | string | 否 | 工作台版本，默认「1.0.0」。生成器版本固定 V1.0.0。 |
| `platforms` | string[] | 否 | 平台 id 数组，可选 `amazon` / `tiktok` / `temu` / `shopify` / `direct`。留空=全部。 |
| `sites` | string[] | 否 | 站点 id 数组，可选 `US` / `UK` / `DE` / `FR` / `JP`。留空=全部。 |
| `category` | string | 否 | 演示类目，三选一：`运动户外` / `家居日用` / `3C数码配件`。留空=运动户外。 |
| `modules` | string[] | 否 | 模块 id 数组，见下。留空=全部 8 个。 |
| `settings` | object | 否 | 可含 `rates`（USD/GBP/EUR/JPY）和 `thresholds`（noUpdateDays/surgePct/coverageDays）。不填用默认。 |
| `personalNeed` | string | 否 | 用户个性化需求原话；无则写「已确认无额外个性化需求」。 |
| `personalNeeds` | string[] | 否 | 多条个性化需求，会拼进使用说明。 |
| `extras` | object | 否 | 见下。 |

### modules 模块 id

- `overview` 总览驾驶舱
- `products` 商品资料中心（商品库 + Listing 工坊）
- `market` 市场调研中心
- `orders` 订单管理中心
- `inventory` 库存补货中心
- `service` 多语言客服中心
- `finance` 利润分析中心
- `data` 数据底座与设置

### extras 个性化追加

```json
"extras": {
  "checkItems": ["是否包含责任人", "是否已核对包装尺寸"],
  "costTypes": ["认证费", "样品费"],
  "templates": [
    { "name": "缺货致歉模板", "text": "抱歉，该商品暂时缺货，到货后第一时间通知您。" }
  ]
}
```

- `checkItems`：追加到 Listing 发布前检查清单（默认 5 项之后）。
- `costTypes`：追加到成本类型下拉（默认 8 项之后）。
- `templates`：追加到客服回复模板库。

### 类目包

`assets/categories/` 下有三个预置包：`运动户外.json`、`家居日用.json`、`3C数码配件.json`。每包含 12 个商品（SKU 固定 YB-001~012）、11 个竞品、2 个调研。生成器读取后注入，各模块数字保持一致。

**不要现场编造新类目数据**：如果用户要的类目不在三个预置包里，选最接近的一个，并在交付时说明「演示数据用的是最接近的预置类目，可清空后录入自己的商品」。这样比编造一份关联不上的数据更可靠。

### settings 默认口径

- 汇率：USD 7.20 / GBP 9.12 / EUR 7.82 / JPY 0.0475（CNY 基准 1）
- 佣金：Amazon 15% / TikTok Shop 8% / Temu 5% / Shopify 2.5% / 独立站 3%
- 阈值：物流延迟 5 天 / 销量突涨 50% / 补货覆盖 7 天

订单折人民币用当前汇率统一折算，不是下单时汇率；改汇率后全站重算。
