<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { bd09, gcj02, merc, wgs84 } from '../../../src/index';

type CoordType = 'wgs84' | 'gcj02' | 'bd09' | 'merc';

interface Preset {
    label: string;
    type: CoordType;
    coord: string;
}

const CONFIRM_ZOOM = 17;

const coordMeta: Record<CoordType, { name: string; desc: string; placeholder: string; digits: number }> = {
    wgs84: { name: 'WGS84', desc: 'GPS / 国际通用 / 天地图', placeholder: '116.391275, 39.906217', digits: 6 },
    gcj02: { name: 'GCJ02', desc: '高德 / 腾讯 / 谷歌中国', placeholder: '116.397516, 39.907618', digits: 6 },
    bd09: { name: 'BD09', desc: '百度地图', placeholder: '116.403890, 39.913962', digits: 6 },
    merc: { name: 'Web Mercator', desc: 'EPSG:3857 墨卡托（米）', placeholder: '12956619.22, 4852337.98', digits: 2 },
};

const presets: Preset[] = [
    { label: '北京天安门', type: 'wgs84', coord: '116.391275, 39.906217' },
    { label: '上海东方明珠', type: 'wgs84', coord: '121.495330, 31.241680' },
    { label: '广州塔', type: 'wgs84', coord: '113.318946, 23.108871' },
];

const sourceType = ref<CoordType>('wgs84');
const inputText = ref('116.391275, 39.906217');
const errorMsg = ref('');

const activeType = ref<CoordType>('wgs84');
const activeCoord = ref<[number, number]>([116.391275, 39.906217]);
const copiedKey = ref<string | null>(null);
const mapEl = ref<HTMLElement | null>(null);

const currentMeta = computed(() => coordMeta[sourceType.value]);

function convertAll(type: CoordType, p: [number, number]): Record<CoordType, [number, number]> {
    switch (type) {
        case 'wgs84':
            return {
                wgs84: p,
                gcj02: wgs84.toGcj02(p),
                bd09: wgs84.toBd09(p),
                merc: wgs84.toMerc(p),
            };
        case 'gcj02':
            return {
                wgs84: gcj02.toWgs84(p),
                gcj02: p,
                bd09: gcj02.toBd09(p),
                merc: gcj02.toMerc(p),
            };
        case 'bd09':
            return {
                wgs84: bd09.toWgs84(p),
                gcj02: bd09.toGcj02(p),
                bd09: p,
                merc: bd09.toMerc(p),
            };
        case 'merc':
            return {
                wgs84: merc.toWgs84(p),
                gcj02: merc.toGcj02(p),
                bd09: merc.toBd09(p),
                merc: p,
            };
    }
}

const results = computed(() => convertAll(activeType.value, activeCoord.value));

const amapMarkerUrl = computed(() => {
    const [lng, lat] = results.value.gcj02;
    return `https://uri.amap.com/marker?position=${lng.toFixed(6)},${lat.toFixed(6)}&name=${encodeURIComponent('trans-coord (GCJ02)')}`;
});

const baiduMarkerUrl = computed(() => {
    const [lng, lat] = results.value.bd09;
    return `https://api.map.baidu.com/marker?location=${lat.toFixed(6)},${lng.toFixed(6)}&title=${encodeURIComponent('trans-coord (BD09)')}&content=${encodeURIComponent(`${lng.toFixed(6)}, ${lat.toFixed(6)}`)}&output=html&coord_type=bd09ll`;
});

function formatCoord(coord: [number, number], digits: number): string {
    return `${coord[0].toFixed(digits)}, ${coord[1].toFixed(digits)}`;
}

function parseCoordText(text: string): [number, number] | null {
    const parts = text.trim().split(/[,，]/).map(s => s.trim()).filter(Boolean);
    if (parts.length !== 2) return null;
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return [x, y];
}

let mapInstance: import('ol/Map').default | null = null;
let updateMapPoint: ((coord: [number, number], zoom?: number) => void) | null = null;

function isValidWgs84([lng, lat]: [number, number]): boolean {
    return lng >= -180 && lng <= 180 && lat >= -85 && lat <= 85;
}

function confirmInput() {
    const parsed = parseCoordText(inputText.value);
    if (!parsed) {
        errorMsg.value = `格式有误，请输入例如：${currentMeta.value.placeholder}`;
        return;
    }
    errorMsg.value = '';
    activeType.value = sourceType.value;
    activeCoord.value = parsed;
    inputText.value = formatCoord(parsed, coordMeta[sourceType.value].digits);
    updateMapPoint?.(results.value.wgs84, CONFIRM_ZOOM);
}

function applyPreset(preset: Preset) {
    sourceType.value = preset.type;
    inputText.value = preset.coord;
    confirmInput();
}

async function copyCoord(type: CoordType) {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    const text = formatCoord(results.value[type], coordMeta[type].digits);
    await navigator.clipboard.writeText(text);
    copiedKey.value = type;
    setTimeout(() => {
        if (copiedKey.value === type) copiedKey.value = null;
    }, 1500);
}

onMounted(async () => {
    if (!mapEl.value) return;

    const [
        { default: OlMap },
        { default: View },
        { default: Feature },
        { default: Point },
        { default: TileLayer },
        { default: VectorLayer },
        { default: OSM },
        { default: VectorSource },
        { default: Style },
        { default: CircleStyle },
        { default: Fill },
        { default: Stroke },
        { fromLonLat, toLonLat },
    ] = await Promise.all([
        import('ol/Map'),
        import('ol/View'),
        import('ol/Feature'),
        import('ol/geom/Point'),
        import('ol/layer/Tile'),
        import('ol/layer/Vector'),
        import('ol/source/OSM'),
        import('ol/source/Vector'),
        import('ol/style/Style'),
        import('ol/style/Circle'),
        import('ol/style/Fill'),
        import('ol/style/Stroke'),
        import('ol/proj'),
    ]);

    const initialCenter = fromLonLat(results.value.wgs84);

    const markerGeometry = new Point(initialCenter);
    const markerFeature = new Feature({ geometry: markerGeometry });
    markerFeature.setStyle(
        new Style({
            image: new CircleStyle({
                radius: 7,
                fill: new Fill({ color: '#e11d48' }),
                stroke: new Stroke({ color: '#ffffff', width: 2.5 }),
            }),
        }),
    );

    const view = new View({
        center: initialCenter,
        zoom: CONFIRM_ZOOM,
    });

    mapInstance = new OlMap({
        target: mapEl.value,
        layers: [
            new TileLayer({ source: new OSM() }),
            new VectorLayer({ source: new VectorSource({ features: [markerFeature] }) }),
        ],
        view,
    });

    updateMapPoint = (coord: [number, number], zoom?: number) => {
        if (!isValidWgs84(coord)) return;
        const projCoord = fromLonLat(coord);
        markerGeometry.setCoordinates(projCoord);
        view.setCenter(projCoord);
        if (zoom !== undefined) {
            view.setZoom(zoom);
        }
    };

    mapInstance.on('singleclick', evt => {
        const [lng, lat] = toLonLat(evt.coordinate);
        const picked: [number, number] = [Number(lng.toFixed(6)), Number(lat.toFixed(6))];
        errorMsg.value = '';
        sourceType.value = 'wgs84';
        activeType.value = 'wgs84';
        activeCoord.value = picked;
        inputText.value = formatCoord(picked, 6);
        markerGeometry.setCoordinates(evt.coordinate);
    });
});

onBeforeUnmount(() => {
    mapInstance?.setTarget(undefined);
    mapInstance = null;
    updateMapPoint = null;
});
</script>

<template>
    <div class="tc-shell">
        <div class="tc-header">
            <h1 class="tc-title">在线坐标转换</h1>
            <p class="tc-subtitle">
                左侧选择源坐标系并输入坐标确认转换，右侧以 OpenLayers 渲染 WGS84 参考底图，并支持一键跳转高德/百度地图打点验证精度。
            </p>
        </div>

        <div class="tc-layout">
            <div class="tc-left">
                <form class="tc-panel" @submit.prevent="confirmInput">
                    <div class="tc-row">
                        <span class="tc-label">源坐标系</span>
                        <div class="tc-tabs">
                            <button
                                v-for="(meta, key) in coordMeta"
                                :key="key"
                                type="button"
                                class="tc-tab"
                                :class="{ active: sourceType === key }"
                                @click="sourceType = key as CoordType"
                            >
                                {{ meta.name }}
                            </button>
                        </div>
                    </div>

                    <div class="tc-input-group">
                        <input
                            v-model="inputText"
                            type="text"
                            class="tc-coord-input"
                            :placeholder="currentMeta.placeholder"
                        />
                        <button type="submit" class="tc-confirm-btn">确认</button>
                    </div>

                    <p v-if="errorMsg" class="tc-error">{{ errorMsg }}</p>

                    <div class="tc-presets">
                        <span class="tc-presets-label">快捷示例 (WGS84)：</span>
                        <button
                            v-for="preset in presets"
                            :key="preset.label"
                            type="button"
                            class="tc-preset-btn"
                            @click="applyPreset(preset)"
                        >
                            {{ preset.label }}
                        </button>
                    </div>
                </form>

                <div class="tc-grid">
                    <div
                        v-for="(meta, key) in coordMeta"
                        :key="key"
                        class="tc-card"
                        :class="{ current: activeType === key }"
                    >
                        <div class="tc-card-head">
                            <div class="tc-card-meta">
                                <strong>{{ meta.name }}</strong>
                                <span v-if="activeType === key" class="tc-badge">输入</span>
                                <span class="tc-desc">{{ meta.desc }}</span>
                            </div>
                            <button type="button" class="tc-copy" @click="copyCoord(key as CoordType)">
                                {{ copiedKey === key ? '已复制' : '复制' }}
                            </button>
                        </div>
                        <code class="tc-value">{{ formatCoord(results[key as CoordType], meta.digits) }}</code>
                    </div>
                </div>
            </div>

            <div class="tc-right">
                <div class="tc-verify">
                    <span class="tc-verify-label">外部打点验证：</span>
                    <a class="tc-verify-link" :href="amapMarkerUrl" target="_blank" rel="noopener noreferrer">
                        高德地图打点（GCJ02）↗
                    </a>
                    <a class="tc-verify-link" :href="baiduMarkerUrl" target="_blank" rel="noopener noreferrer">
                        百度地图打点（BD09）↗
                    </a>
                </div>

                <div class="tc-map-card">
                    <div class="tc-map-head">
                        <strong>WGS84 参考地图（OpenLayers）</strong>
                        <span class="tc-map-tip">点击地图可拾取 WGS84 坐标</span>
                    </div>
                    <div ref="mapEl" class="tc-map" />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.tc-shell {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: calc(100vh - var(--vp-nav-height, 64px));
    max-width: 1400px;
    margin: 0 auto;
    padding: 14px 20px;
    box-sizing: border-box;
    overflow: hidden;
}

.tc-header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 14px;
    flex-shrink: 0;
}

.tc-title {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--vp-c-text-1);
}

.tc-subtitle {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--vp-c-text-2);
}

.tc-layout {
    display: grid;
    grid-template-columns: minmax(380px, 440px) minmax(0, 1fr);
    gap: 16px;
    min-height: 0;
    align-items: stretch;
}

.tc-left {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 0;
}

.tc-panel {
    padding: 14px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 10px;
    background: var(--vp-c-bg-soft);
    flex-shrink: 0;
}

.tc-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
}

.tc-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--vp-c-text-2);
}

.tc-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.tc-tab {
    padding: 4px 10px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg);
    color: var(--vp-c-text-1);
    font-size: 13px;
    cursor: pointer;
    transition: border-color 0.2s, background-color 0.2s, color 0.2s;
}

.tc-tab:hover {
    border-color: var(--vp-c-brand-1);
}

.tc-tab.active {
    border-color: var(--vp-c-brand-1);
    background: var(--vp-c-brand-1);
    color: #fff;
}

.tc-input-group {
    display: flex;
    gap: 8px;
    margin-bottom: 10px;
}

.tc-coord-input {
    flex: 1;
    min-width: 0;
    padding: 7px 12px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg);
    color: var(--vp-c-text-1);
    font-family: var(--vp-font-family-mono);
    font-size: 14px;
}

.tc-coord-input:focus {
    outline: none;
    border-color: var(--vp-c-brand-1);
}

.tc-confirm-btn {
    padding: 7px 18px;
    border: 1px solid var(--vp-c-brand-1);
    border-radius: 6px;
    background: var(--vp-c-brand-1);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
}

.tc-confirm-btn:hover {
    background: var(--vp-c-brand-2);
    border-color: var(--vp-c-brand-2);
}

.tc-error {
    margin: -4px 0 8px;
    color: var(--vp-c-danger-1);
    font-size: 12px;
}

.tc-presets {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

.tc-presets-label {
    font-size: 12px;
    color: var(--vp-c-text-2);
}

.tc-preset-btn {
    padding: 3px 8px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg);
    color: var(--vp-c-text-2);
    font-size: 12px;
    cursor: pointer;
}

.tc-preset-btn:hover {
    border-color: var(--vp-c-brand-1);
    color: var(--vp-c-brand-1);
}

.tc-grid {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.tc-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 10px;
    background: var(--vp-c-bg-soft);
}

.tc-card.current {
    border-color: var(--vp-c-brand-1);
}

.tc-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 14px;
}

.tc-card-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-width: 0;
}

.tc-badge {
    padding: 1px 5px;
    border-radius: 4px;
    background: var(--vp-c-brand-soft);
    color: var(--vp-c-brand-1);
    font-size: 11px;
    font-weight: 600;
}

.tc-desc {
    font-size: 12px;
    color: var(--vp-c-text-2);
}

.tc-copy {
    padding: 3px 8px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg);
    color: var(--vp-c-text-2);
    font-size: 12px;
    cursor: pointer;
    flex-shrink: 0;
}

.tc-copy:hover {
    border-color: var(--vp-c-brand-1);
    color: var(--vp-c-brand-1);
}

.tc-value {
    display: block;
    padding: 7px 10px;
    border-radius: 6px;
    background: var(--vp-c-bg);
    font-size: 13px;
    word-break: break-all;
}

.tc-right {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 0;
}

.tc-verify {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 10px;
    background: var(--vp-c-bg-soft);
    flex-shrink: 0;
}

.tc-verify-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-2);
}

.tc-verify-link {
    padding: 4px 10px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 6px;
    background: var(--vp-c-bg);
    color: var(--vp-c-brand-1);
    font-size: 12px;
    text-decoration: none;
}

.tc-verify-link:hover {
    border-color: var(--vp-c-brand-1);
}

.tc-map-card {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    border: 1px solid var(--vp-c-divider);
    border-radius: 10px;
    overflow: hidden;
    background: var(--vp-c-bg-soft);
}

.tc-map-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--vp-c-divider);
    font-size: 13px;
    flex-shrink: 0;
}

.tc-map-tip {
    color: var(--vp-c-text-2);
    font-size: 12px;
}

.tc-map {
    flex: 1;
    width: 100%;
    min-height: 0;
}

@media (max-width: 960px) {
    .tc-shell {
        height: auto;
        overflow: visible;
    }

    .tc-layout {
        grid-template-columns: 1fr;
    }

    .tc-map {
        height: 380px;
    }
}
</style>
