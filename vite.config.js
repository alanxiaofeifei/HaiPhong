import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    target: 'es2022',
  },
  // 测试会分别用正式网址和预览网址访问本地构建结果
  preview: {
    allowedHosts: ['.haiphong.alanzhu.dev'],
  },
});
