import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
    plugins: [dts({ include: ['src'] })],
    build: {
        emptyOutDir: true,
        target: 'es2015',
        lib: {
            name: 'transCoord',
            entry: 'src/index.ts',
            formats: ['es', 'cjs', 'umd'],
            fileName: format => {
                if (format === 'es') return 'index.js';
                if (format === 'cjs') return 'index.cjs';
                return 'index.umd.cjs';
            },
        },
        rollupOptions: {
            external: [/^@turf($|\/.*)/],
            output: {
                globals: {
                    '@turf/turf': 'turf',
                },
            },
        },
    },
});
