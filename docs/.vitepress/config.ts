import { defineConfig } from 'vitepress';

export default defineConfig({
    lang: 'zh-CN',
    title: 'trans-coord',
    description: '本地离线坐标转换工具，支持 Mercator、WGS84、GCJ02、BD09 互转',
    base: '/trans-coord/',
    themeConfig: {
        nav: [
            { text: '指南', link: '/guide/getting-started' },
            { text: 'API', link: '/api/' },
            { text: '在线转换', link: '/playground' },
        ],
        sidebar: {
            '/guide/': [
                {
                    text: '使用指南',
                    items: [
                        { text: '快速开始', link: '/guide/getting-started' },
                        { text: '坐标系说明', link: '/guide/coordinate-systems' },
                    ],
                },
            ],
            '/api/': [
                {
                    text: 'API 参考',
                    items: [
                        { text: '转换函数与类型', link: '/api/' },
                    ],
                },
            ],
        },
        socialLinks: [
            { icon: 'github', link: 'https://github.com/huaiyin-hcy/trans-coord' },
        ],
        search: {
            provider: 'local',
        },
        outline: {
            label: '本页目录',
        },
        docFooter: {
            prev: '上一页',
            next: '下一页',
        },
        footer: {
            message: '基于 MIT 协议发布',
            copyright: 'Copyright © 2025-present huaiyin-hcy',
        },
    },
});
