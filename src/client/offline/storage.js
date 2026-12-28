import { packageType, packageUrl } from '../../lib/offline.js';
import { page, state } from '../model.js';

const index = 'hp-guide-offline-index-v1';
const key = packageUrl(state.lang);
const prefix = 'hp-guide-pack-' + state.lang.toLowerCase() + '-';

export function supported() {
  return window.isSecureContext && navigator.serviceWorker && window.caches && navigator.locks?.request &&
    crypto.randomUUID && crypto.subtle;
}

export async function current() {
  const entry = await caches.match(key, { cacheName: index });
  if (!entry) return null;
  const info = await entry.json();
  if (!info.name.startsWith(prefix) || !(await caches.has(info.name))) return null;
  const cache = await caches.open(info.name);
  return (await cache.keys()).length === info.count ? info : null;
}

async function clean(keep) {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== keep) await caches.delete(name);
  }
}

function resource(path, text, when) {
  const type = packageType(path, page.home);
  if (!type || typeof text !== 'string' || !text) throw new Error('Invalid entry');
  let body = text;
  if (type === 'font/woff2' || type === 'image/webp') {
    body = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  } else if (type === 'text/html') {
    if (!text.includes(`<html lang="${state.lang}">`)) throw new Error('Unexpected locale');
    body = text.replace('<html lang=', `<html data-saved-at="${when}" lang=`);
  }
  return new Blob([body], { type: type.startsWith('text/') ? type + '; charset=utf-8' : type });
}

// 按语言串行。旧副本保持可用，最后只替换一条索引，避免中断、空间不足或跨标签页同时更新造成半成品。
export function save(report) {
  return navigator.locks.request(prefix, async () => {
    const previous = await current();
    await clean(previous?.name);
    const result = await fetch(key, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!result.ok) throw new Error('Unable to download');
    const { format, lang, files, version, missing } = await result.json();
    if (format !== 1 || lang !== state.lang || !files[page.home] || !missing || !version) throw new Error('Wrong package');
    // 与构建时的文件清单比对。即使 JSON 仍可解析，少页或缺资源也不能替换之前的整包。
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(files)));
    const received = Array.from(new Uint8Array(hash, 0, 8), (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (received !== version) throw new Error('Incomplete package');
    const entries = Object.entries(files);
    const when = Date.now();
    const name = prefix + crypto.randomUUID();
    const cache = await caches.open(name);
    let bytes = 0;
    try {
      for (const [i, [path, data]] of entries.entries()) {
        const blob = resource(path, data, when);
        bytes += blob.size;
        await cache.put(path, new Response(blob, {
          headers: { 'Content-Type': blob.type, 'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' },
        }));
        report(i + 1, entries.length);
      }
      await navigator.serviceWorker.register('/guide-sw.js', { updateViaCache: 'none' });
      await navigator.serviceWorker.ready;
      const info = { name, version, when, bytes, count: entries.length, missing };
      const registry = await caches.open(index);
      await registry.put(key, new Response(JSON.stringify(info), { headers: { 'Content-Type': 'application/json' } }));
    } catch (error) {
      await caches.delete(name);
      throw error;
    }
    await clean(name);
  });
}

export function remove() {
  return navigator.locks.request(prefix, async () => {
    const registry = await caches.open(index);
    await registry.delete(key);
    await clean();
  });
}
