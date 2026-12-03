# API 参考

所有转换方法接收 `[number, number]` 并返回 `[number, number]`：

- 经纬度坐标（`wgs84`、`gcj02`、`bd09`）：`[lng, lat]`
- 墨卡托投影坐标（`merc`）：`[x, y]`（单位：米）

## `merc`（Web 墨卡托）

| 方法 | 说明 | 签名 |
| --- | --- | --- |
| `merc.toWgs84` | 墨卡托转 WGS84 | `(lngLat: [number, number]) => [number, number]` |
| `merc.toGcj02` | 墨卡托转 GCJ02（高德） | `(lngLat: [number, number]) => [number, number]` |
| `merc.toBd09` | 墨卡托转 BD09（百度） | `(lngLat: [number, number]) => [number, number]` |

```ts
import { merc } from '@huaiyinhcy/trans-coord';

merc.toWgs84([12956619.22, 4852337.98]);
merc.toGcj02([12956619.22, 4852337.98]);
merc.toBd09([12956619.22, 4852337.98]);
```

## `wgs84`（WGS84）

| 方法 | 说明 | 签名 |
| --- | --- | --- |
| `wgs84.toMerc` | WGS84 转墨卡托 | `(lngLat: [number, number]) => [number, number]` |
| `wgs84.toGcj02` | WGS84 转 GCJ02（高德） | `(lngLat: [number, number]) => [number, number]` |
| `wgs84.toBd09` | WGS84 转 BD09（百度） | `(lngLat: [number, number]) => [number, number]` |

```ts
import { wgs84 } from '@huaiyinhcy/trans-coord';

wgs84.toMerc([116.391275, 39.906217]);
wgs84.toGcj02([116.391275, 39.906217]);
wgs84.toBd09([116.391275, 39.906217]);
```

## `gcj02`（高德 / 腾讯）

| 方法 | 说明 | 签名 |
| --- | --- | --- |
| `gcj02.toMerc` | GCJ02 转墨卡托 | `(lngLat: [number, number]) => [number, number]` |
| `gcj02.toWgs84` | GCJ02 转 WGS84 | `(lngLat: [number, number]) => [number, number]` |
| `gcj02.toBd09` | GCJ02 转 BD09（百度） | `(lngLat: [number, number]) => [number, number]` |

```ts
import { gcj02 } from '@huaiyinhcy/trans-coord';

gcj02.toMerc([116.397428, 39.90923]);
gcj02.toWgs84([116.397428, 39.90923]);
gcj02.toBd09([116.397428, 39.90923]);
```

## `bd09`（百度）

| 方法 | 说明 | 签名 |
| --- | --- | --- |
| `bd09.toMerc` | BD09 转墨卡托 | `(lngLat: [number, number]) => [number, number]` |
| `bd09.toWgs84` | BD09 转 WGS84 | `(lngLat: [number, number]) => [number, number]` |
| `bd09.toGcj02` | BD09 转 GCJ02（高德） | `(lngLat: [number, number]) => [number, number]` |

```ts
import { bd09 } from '@huaiyinhcy/trans-coord';

bd09.toMerc([116.403963, 39.915119]);
bd09.toWgs84([116.403963, 39.915119]);
bd09.toGcj02([116.403963, 39.915119]);
```

## TypeScript 类型导出

```ts
import type { Merc, Wgs84, Gcj02, Bd09 } from '@huaiyinhcy/trans-coord';
```
