# 快速开始

`@huaiyinhcy/trans-coord` 提供 Web 墨卡托（`merc`）、`wgs84`、高德/腾讯（`gcj02`）、百度（`bd09`）四套坐标系之间的本地互转能力。

## 安装

```bash
npm install @huaiyinhcy/trans-coord
```

## 基本用法

所有转换方法统一采用 **`[lng, lat]`（经度在前，纬度在后）** 的二元数组格式（Web 墨卡托为 `[x, y]`，单位：米）。

### ESM（推荐）

```ts
import { wgs84, gcj02, bd09, merc } from '@huaiyinhcy/trans-coord';

// WGS84 -> 高德 (GCJ02)
const gcjPoint = wgs84.toGcj02([116.391275, 39.906217]);

// 高德 (GCJ02) -> 百度 (BD09)
const bdPoint = gcj02.toBd09(gcjPoint);

// 百度 (BD09) -> Web 墨卡托 (EPSG:3857)
const mercPoint = bd09.toMerc(bdPoint);

// Web 墨卡托 -> WGS84
const wgsPoint = merc.toWgs84(mercPoint);
```

### CommonJS

```js
const { wgs84, gcj02 } = require('@huaiyinhcy/trans-coord');

const result = wgs84.toGcj02([116.391275, 39.906217]);
```

### UMD（浏览器全局变量）

打包产物 `dist/index.umd.cjs` 会导出全局变量 `transCoord`（依赖全局变量 `turf`）：

```js
const { wgs84 } = window.transCoord;
const result = wgs84.toGcj02([116.391275, 39.906217]);
```

## 下一步

- 查看 [坐标系说明](/guide/coordinate-systems) 了解各坐标系适用平台与精度说明
- 查看 [API 参考](/api/) 获取全部 12 个方法签名与类型定义
- 前往 [在线转换](/playground) 直接输入坐标测试转换效果
