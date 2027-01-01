export const photoLimit = 300_000;
export const longestSide = 1440;

// 客户端只提交画布重新编码的 JPEG。去掉 APPn（EXIF、位置、缩略图、色彩配置等）和注释。
// 服务端独立复核结构和尺寸，拒绝额外数据、元信息段以及截断的图像。
export function mealPhoto(bytes, strip = false) {
  if (!(bytes instanceof Uint8Array) || bytes.length > photoLimit ||
      bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const number = i => bytes[i] * 256 + bytes[i + 1];
  let frame = false, scan = false, quant = false, codes = false;
  let cursor = 2, start = 0, size = 0;
  const clean = strip ? new Uint8Array(bytes.length) : bytes;
  const keep = end => {
    if (strip) clean.set(bytes.subarray(start, end), size);
    size += end - start;
  };
  while (cursor < bytes.length) {
    const marker = cursor;
    if (bytes[cursor++] !== 0xff) return null;
    while (bytes[cursor] === 0xff) cursor++;
    const tag = bytes[cursor++];
    if (tag === 0xd9) {
      if (cursor !== bytes.length || !scan) return null;
      keep(cursor);
      return clean.subarray(0, size);
    }
    const len = number(cursor);
    if (!Number.isInteger(len) || len < 2 || cursor + len > bytes.length) return null;
    if ((tag >= 0xe0 && tag <= 0xef) || tag === 0xfe) {
      if (!strip) return null;
      keep(marker);
      start = cursor + len;
    } else if (tag === 0xdb) {
      if (len < 67) return null;
      quant = true;
    } else if (tag === 0xc4) {
      if (len < 20) return null;
      codes = true;
    } else if (tag === 0xc0 || tag === 0xc2) {
      const height = number(cursor + 3), width = number(cursor + 5), components = bytes[cursor + 7];
      if (frame || bytes[cursor + 2] !== 8 || ![1, 3].includes(components) || len !== 8 + 3 * components ||
          !width || !height || Math.max(width, height) > longestSide) return null;
      frame = true;
    } else if (tag === 0xda) {
      const components = bytes[cursor + 2];
      if (!frame || !codes || !quant || ![1, 2, 3].includes(components) || len !== 6 + 2 * components) return null;
      cursor += len;
      const from = cursor;
      // 扫描数据中的 FF 00 属于像素，FF D0–D7 为重启标记。
      while (cursor < bytes.length) {
        if (bytes[cursor] !== 0xff) { cursor++; continue; }
        const next = bytes[cursor + 1];
        if (next !== 0 && !(next >= 0xd0 && next <= 0xd7)) break;
        cursor += 2;
      }
      if (cursor === from) return null;
      scan = true;
      continue;
    } else if (tag !== 0xdd || len !== 4) return null;
    cursor += len;
  }
  return null;
}
