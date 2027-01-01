import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';
import { guidePages } from './scripts/guide-pages.mjs';

export default defineConfig({
  plugins: [guidePages(), cloudflare()],
  build: {
    target: 'es2022',
  },
  environments: {
    client: { build: { rolldownOptions: { input: ['index.html', 'canteen.html', 'gym.html'] } } },
  },
  // 测试会分别用正式网址和预览网址访问本地构建结果
  preview: {
    allowedHosts: ['.haiphong.alanzhu.dev'],
  },
});
