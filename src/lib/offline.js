// 构建和保存时共用白名单。只接受相对根目录的固定路径，查询条件和表单不能成为缓存键。
export function packageType(path, home) {
  if (path === home || (path.startsWith(home) && /^p\/[a-z0-9-]+\/$/.test(path.slice(home.length)))) {
    return 'text/html';
  }
  if (path === '/favicon.svg' || path === '/ink/brush.svg') return 'image/svg+xml';
  if (/^\/images\/[\w-]+-(192|384)w\.webp$/.test(path)) return 'image/webp';
  if (/^\/assets\/noto-serif-sc-(zh-cn|zh-tw|vi|en)-\w+\.woff2$/.test(path)) return 'font/woff2';
  const code = /^\/assets\/(?:index|panel|offline|harbour|_virtual_guide-search-aliases)-[\w-]+\.(css|js)$/.exec(path);
  if (code) return code[1] === 'css' ? 'text/css' : 'text/javascript';
  return null;
}

export function packageUrl(lang) {
  return '/offline/' + lang.toLowerCase() + '.json';
}
