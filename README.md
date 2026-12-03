# trans-coord

[![npm version](https://img.shields.io/npm/v/@huaiyinhcy/trans-coord.svg)](https://www.npmjs.com/package/@huaiyinhcy/trans-coord)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

本地离线坐标转换工具，支持 **Web 墨卡托（Mercator）**、**WGS84**、**高德（GCJ02）**、**百度（BD09）** 四套坐标系之间的互转，无需调用外部接口。

- 📖 [在线文档](https://huaiyin-hcy.github.io/trans-coord/)
- 🧭 [在线坐标转换工具](https://huaiyin-hcy.github.io/trans-coord/playground.html)

## 特性

- **四套坐标系全互转**：内置 `merc`、`wgs84`、`gcj02`、`bd09` 共 12 个转换方法
- **纯本地离线执行**：无网络请求、无 API Key 依赖，浏览器与 Node.js 均可直接使用
- **完整类型与多格式产物**：同时输出 ESM、CJS、UMD 及 TypeScript `.d.ts` 声明文件

## 支持的坐标系

| 模块名 | 坐标系 | 典型适用场景 |
| --- | --- | --- |
| `wgs84` | WGS84（EPSG:4326） | GPS 设备、OpenStreetMap、天地图、Google 国际版 |
| `gcj02` | GCJ02（火星坐标） | 高德地图、腾讯地图、Google 中国 |
| `bd09` | BD09（百度坐标） | 百度地图 |
| `merc` | Web 墨卡托（EPSG:3857） | OpenLayers / Mapbox 等平面投影坐标（单位：米） |

## 安装

```bash
npm install @huaiyinhcy/trans-coord
```

## 快速开始

所有方法统一采用 `[lng, lat]`（墨卡托为 `[x, y]`）二元数组格式：

```ts
import { wgs84, gcj02, bd09, merc } from '@huaiyinhcy/trans-coord';

// WGS84 -> 高德 (GCJ02)
const gcjPoint = wgs84.toGcj02([116.391275, 39.906217]);

// 高德 (GCJ02) -> 百度 (BD09)
const bdPoint = gcj02.toBd09(gcjPoint);

// 百度 (BD09) -> Web 墨卡托
const mercPoint = bd09.toMerc(bdPoint);

// Web 墨卡托 -> WGS84
const wgsPoint = merc.toWgs84(mercPoint);
```

## API 速览

| 模块 | 方法 |
| --- | --- |
| `merc` | `toWgs84(coord)`、`toGcj02(coord)`、`toBd09(coord)` |
| `wgs84` | `toMerc(coord)`、`toGcj02(coord)`、`toBd09(coord)` |
| `gcj02` | `toMerc(coord)`、`toWgs84(coord)`、`toBd09(coord)` |
| `bd09` | `toMerc(coord)`、`toWgs84(coord)`、`toGcj02(coord)` |

完整参数与 TypeScript 类型说明请参考 [API 文档](https://huaiyin-hcy.github.io/trans-coord/api/)。

## 注意事项

- 输入与输出统一为 `[lng, lat]`（经度在前、纬度在后），与 GeoJSON 保持一致。
- `WGS84 <-> GCJ02` 仅对中国范围（经度 `72.004 ~ 137.8347`，纬度 `0.8293 ~ 55.8271`）内坐标进行偏移，境外坐标原样返回。

## 本地开发

```bash
# 安装依赖
pnpm install

# 类型检查并打包库产物（输出到 dist/）
pnpm build

# 启动文档站点本地预览
pnpm docs:dev

# 构建文档静态站点（输出到 docs/.vitepress/dist/）
pnpm docs:build
```

## License

[MIT](./LICENSE) © huaiyin-hcy
