import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { LANGUAGES } from '../src/data/i18n.js';
import { PLACES } from '../src/data/places.js';
import { packageType, packageUrl } from '../src/lib/offline.js';
import { pathFor } from '../src/render/context.js';

const assets = new URL('../.cloudflare/output/v1/workers/default/assets/', import.meta.url);

test('每份离线包包含一个语言的全部地点，使用本地小图和同版资源', async ({ request }) => {
  for (const { code } of LANGUAGES) {
    const home = pathFor(code);
    const result = await request.get(packageUrl(code));
    expect(result.status()).toBe(200);
    expect(result.headers()['cache-control']).toContain('no-store');
    const { lang, version, files } = await result.json();
    await result.dispose();
    expect(lang).toBe(code);
    expect(version).toMatch(/^[0-9a-f]{16}$/);
    const paths = Object.keys(files);
    expect(paths.some(path => path.startsWith('/assets/ask-') || path.startsWith('/assets/canteen-') || path.startsWith('/api/'))).toBe(false);
    expect(paths.some(path => path.startsWith('/assets/gym-') || path.startsWith('/admin/') || path.endsWith('/gym/'))).toBe(false);
    const plan = files[paths.find(path => /^\/assets\/panel-.*\.js$/.test(path))];
    for (const [, name] of plan.matchAll(/from\s*["']\.\/([^"']+\.js)["']/g)) {
      expect(files['/assets/' + name], name).toBeTruthy();
    }
    expect(paths.filter((key) => key.endsWith('/')).sort())
      .toEqual([home, ...PLACES.map(({ id }) => pathFor(code, id))].sort());
    expect(paths.filter((key) => key.endsWith('.woff2'))).toHaveLength(1);
    expect(paths.filter((key) => key.startsWith('/assets/leaflet') || key.endsWith('/404.html') || key.includes('?'))).toEqual([]);
    for (const [path, data] of Object.entries(files)) {
      const type = packageType(path, home);
      expect(type, path).toBeTruthy();
      if (type === 'text/html') {
        expect(data).toContain(`<html lang="${lang}">`);
        expect(data).not.toMatch(/cloudflareinsights|<script[^>]+src="https?:/);
        const src = [...data.matchAll(/<img [^>]*?src="([^"]+)"[^>]*?>/g)];
        expect(src.length).toBeGreaterThan(0);
        for (const [tag, image] of src) {
          expect(image).toMatch(/-(192|384)w\.webp$/);
          expect(tag).toContain(`srcset="${image} `);
          expect(files[image]).toBeTruthy();
        }
        for (const [, asset] of data.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
          expect(files[asset], asset).toBeTruthy();
        }
      } else {
        const bytes = Buffer.from(data, /webp|woff2/.test(type) ? 'base64' : 'utf8');
        expect(bytes.equals(await readFile(new URL(path.slice(1), assets))), path).toBe(true);
      }
    }
  }
});

test('离线清单拒绝外部资源、原图、接口和个性化地址', () => {
  for (const path of [
    'https://tile.openstreetmap.org/16/1/2.png', '//untrusted.invalid/script.js',
    '/api/feedback', '/admin/', '/admin/api/', '/images/photo_kfc.webp', '/images/photo_kfc-960w.webp',
    '/?q=sample', '/p/shop/?saved=1', '/assets/index-123.js?query', '/p/../', '/en/',
  ]) expect(packageType(path, '/'), path).toBeNull();
});
