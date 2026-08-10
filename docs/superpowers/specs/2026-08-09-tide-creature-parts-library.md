# 潮汐生物部件库 — 最小可用规格

**日期：** 2026-08-09  
**目标：** 在不接文生图进池的前提下，用可拼装 SVG 零件替代「纯几何现场画」，对接现有 `appearance` 字段。  
**规模：** 身 5 × 尾 5 × 鳍 3（侧鳍）+ 可选头饰/背鳍后补。

---

## 1. 统一画布（所有零件必须遵守）

| 项 | 值 | 说明 |
|----|-----|------|
| viewBox | `0 0 160 120` | 全体一致 |
| 朝向 | 头朝左、尾朝右 | 与当前 `TideCreature` 一致；池子里 `flip` 再镜像 |
| 中线 | y = 60 | 身体纵轴 |
| 身体锚点（接尾） | `(108, 60)` | 尾巴左端必须对准此点 |
| 身体锚点（接侧鳍） | 上鳍 `(52, 38)` / 下鳍 `(52, 82)` | 侧鳍根部中心 |
| 身体锚点（接头饰） | `(72, 28)` | 角/灯/冠的根 |
| 身体锚点（接背鳍） | `(78, 32)` | 可选第二期 |
| 线稿色 | `#1a2e28` 或纯黑 | 最终渲染可换成 `currentColor` |
| 填色 | 使用占位：`{body}` / `{fin}` / `{glow}` | 拼装时替换为 `body_color` / `fin_color` / `glow_color` |
| 禁止 | 烘焙死颜色、透视、正面/俯视、文字水印 | 否则无法随孩子指令换色 |

每个零件单独一个文件，透明背景，根节点 `<g id="part-...">`，内部可用 `{body}` 等占位字符串。

---

## 2. 零件清单（最小）

### 2.1 身体 `body/`（5）— 对齐 `species`

| ID | 文件 | 对应 species | 外形要点 |
|----|------|--------------|----------|
| `body-tidekit` | `body/tidekit.svg` | tidekit | 流线鱼身，略收腰，吻部朝左 |
| `body-sparkray` | `body/sparkray.svg` | sparkray | 扁宽翼盘，尾柄细 |
| `body-shellfin` | `body/shellfin.svg` | shellfin | 圆钝 + 背壳起伏 |
| `body-lantern` | `body/lantern.svg` | lantern | 头大身短，下颌略突 |
| `body-bubbler` | `body/bubbler.svg` | bubbler | 近圆鼓，裙边可画在身下 |

**占位：** 主体填充 `{body}`；可有一层半透明高光用 `{glow}` opacity 0.2。

### 2.2 尾巴 `tail/`（5）— 对齐 `tail_shape`（长度用缩放，见 §3）

| ID | 文件 | 对应 tail_shape | 外形要点 |
|----|------|-----------------|----------|
| `tail-triangle` | `tail/triangle.svg` | triangle | 经典三角尾 |
| `tail-fan` | `tail/fan.svg` | fan | 扇形，可有 2～3 道鳍条 |
| `tail-crescent` | `tail/crescent.svg` | crescent | 月牙凹口 |
| `tail-forked` | `tail/forked.svg` | forked | 上下分叉 |
| `tail-ribbon` | `tail/ribbon.svg` | ribbon | 双飘带，向右延伸 |

**锚点：** 零件本地坐标中，尾根中心为 `(0, 0)`，拼装时平移到身体 `(108, 60)`。  
**占位：** 主填充 `{fin}`；可加一层 `{fin}` opacity 0.35 做鳍膜。

### 2.3 侧鳍 `fin/`（3）— 对齐 `fin_size`

| ID | 文件 | 对应 fin_size | 外形要点 |
|----|------|---------------|----------|
| `fin-small` | `fin/small.svg` | small | 短小胸鳍 |
| `fin-medium` | `fin/medium.svg` | medium | 标准胸鳍 |
| `fin-large` | `fin/large.svg` | large | 宽大/翼状倾向 |

**锚点：** 鳍根中心 `(0, 0)`；拼装时各放一份到上/下锚点，下方镜像（`scale(1,-1)`）。  
**占位：** `{fin}`。

### 2.4 第二期（不做满最小库也能上线）

| 部位 | 建议数量 | 对齐字段 |
|------|----------|----------|
| 头饰 `crest/` | none 可不画；horn / whiskers / antenna / fringe 各 1 | `crest` |
| 背鳍 `dorsal/` | small / tall | `dorsal` |
| 眼睛 `eye/` | small / medium / big（或同一眼睛缩放） | `eye_size` |
| 肚皮贴花 `belly/` | heart / stripe / freckles | `belly` |

第一期眼睛/肚皮/皮肤仍可用现有几何叠加，降低美术量。

---

## 3. 与现有字段的映射

```
species      → body/{species}.svg
tail_shape   → tail/{shape}.svg
fin_size     → fin/{size}.svg（上下各一，下镜像）
tail_length  → 对 tail 组 scaleX：short=0.7 / medium=1.0 / long=1.45（原点在尾根）
body_shape   → 对 body 组 scaleY：slim=0.85 / round=1.0 / plump=1.15
skin=soft    → body 组 opacity 0.75
skin=shiny   → 叠一层椭圆高光（代码即可，不必零件）
pattern/*    → 第一期仍用代码花纹层；二期再做 pattern 贴片
accessory/*  → 二期或继续用现有几何装饰
```

拼装 z-order（后绘在上）：

1. glow（可选，代码）  
2. 下侧鳍  
3. 尾巴  
4. 上侧鳍  
5. 身体  
6. 花纹 / 肚皮 / 眼睛 / 嘴（代码或小零件）  
7. 头饰 / 装饰  
8. sparkle（代码）

---

## 4. 目录建议

```
apps/web/public/creature-parts/
  body/tidekit.svg
  body/sparkray.svg
  ...
  tail/triangle.svg
  ...
  fin/small.svg
  ...
  manifest.json
```

`manifest.json` 示例：

```json
{
  "viewBox": "0 0 160 120",
  "anchors": {
    "tail": [108, 60],
    "finTop": [52, 38],
    "finBottom": [52, 82],
    "crest": [72, 28]
  },
  "body": {
    "tidekit": "body/tidekit.svg",
    "sparkray": "body/sparkray.svg",
    "shellfin": "body/shellfin.svg",
    "lantern": "body/lantern.svg",
    "bubbler": "body/bubbler.svg"
  },
  "tail": {
    "triangle": "tail/triangle.svg",
    "fan": "tail/fan.svg",
    "crescent": "tail/crescent.svg",
    "forked": "tail/forked.svg",
    "ribbon": "tail/ribbon.svg"
  },
  "fin": {
    "small": "fin/small.svg",
    "medium": "fin/medium.svg",
    "large": "fin/large.svg"
  }
}
```

---

## 5. AI 出零件时的提示词模板（可复用）

统一前缀：

> 儿童向扁平矢量插画，侧面剪影，头朝左尾朝右，透明背景，无文字，无阴影透视，粗描边可上色色块，单一主体，居中，适合做游戏零件。

身体例（tidekit）：

> {前缀} 一只可爱的流线小鱼身体（不要画尾巴和胸鳍），留出右侧尾柄接口，浅色块可用灰色占位。

尾巴例（forked）：

> {前缀} 仅鱼尾零件：分叉燕尾，尾根在画面左侧中点，向右张开，不要身体。

侧鳍例（large）：

> {前缀} 仅一片胸鳍，鳍根在左侧，扇形展开向右上，不要身体。

生成后人工（或脚本）检查：朝向、尾根是否在左中、有无多余身体、能否全局替换填充色。

---

## 6. 工程接入（实现时）

1. 零件入 `public/creature-parts` + `manifest.json`  
2. 新增 `TideCreatureParts`（或改造 `TideCreature`）：按 mapping 拉 SVG 字符串 → 替换 `{body}/{fin}/{glow}` → 按锚点 `<g transform="translate(...)">` 拼装  
3. Feature flag：`NEXT_PUBLIC_CREATURE_RENDER=parts|geo`（缺零件时回落几何）  
4. 现有 API 字段不动；mock/LLM 继续只输出枚举  

---

## 7. 验收标准（最小库完成定义）

- [ ] 13 个 SVG 均符合 viewBox / 朝向 / 锚点  
- [ ] 换 `body_color` / `fin_color` 三只以上生物颜色正确变化  
- [ ] 同一只鱼改 `tail_shape` 五种尾一眼可辨  
- [ ] 池内 20+ 只同屏仍流畅（保持 SVG）  
- [ ] 缺文件时自动回落几何渲染，不白屏  

---

## 8. 工作量量级

| 项 | 估计 |
|----|------|
| 美术/AI+验收 13 件 | 0.5～2 天（视返工） |
| 拼装组件 + flag + 回落 | 0.5～1 天 |
| 二期 crest/dorsal | 再 +0.5～1 天零件 |

## 9. 实现状态（已落地）

- 运行时零件：`apps/web/src/lib/creatureParts/catalog.ts`（inline，SSR 安全）
- 拼装：`TideCreatureParts.tsx`；入口 `TideCreature.tsx` 默认 `parts`
- 几何回落：`TideCreatureGeo.tsx`，设 `NEXT_PUBLIC_CREATURE_RENDER=geo`
- 可编辑镜像：`apps/web/public/creature-parts/**`（与 catalog 同步）
