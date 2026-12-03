import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import 'ol/ol.css';
import CoordPlayground from './CoordPlayground.vue';

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        app.component('CoordPlayground', CoordPlayground);
    },
} satisfies Theme;
