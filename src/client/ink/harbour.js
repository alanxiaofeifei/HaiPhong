import './harbour.css';
import { mountScene } from './scene.js';

// 配色及停泊位置来自 https://alanzhu.dev/ink/home.js 。
const palettes = {
  light: {
    glow: "#f3e3bd", disc: "#f0c987", hills: ["#cfddd2", "#aec7b7", "#86a894", "#5b8570"], mist: "#eef2ec",
    water: "#dbe5dd", deep: "#9dbbab", shore: "#234636", lamp: "#f0a63c", core: "#ffe2a0", dark: "#1c332a",
  },
  dark: {
    glow: "#2b4036", disc: "#dfe8d2", hills: ["#31463b", "#293e33", "#20332a", "#172620"], mist: "#3a5145",
    water: "#2f473b", deep: "#1c2e25", shore: "#0a1310", lamp: "#ffb84d", core: "#fff0c4", dark: "#070d0b",
  },
};

export function mountHarbour(host) {
  mountScene(host, {
    palettes,
    isDark: () => document.documentElement.dataset.theme === 'dark',
    sun: false,
    moored: true,
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2000,
  });
}
