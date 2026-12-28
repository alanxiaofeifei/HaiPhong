import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { IMAGES } from '../src/data/images.js';

// 只处理已登记的原图，缩略图只进入构建目录。原图供放大查看、菜单和网页分享。
export async function buildImages(emit) {
  const sources = new Map();
  for (const src of Object.keys(IMAGES)) {
    const original = await readFile(new URL('../public' + src, import.meta.url));
    const { width } = await sharp(original).metadata();
    const candidates = [];
    for (const target of [192, 384, 640, 960]) {
      if (target >= width * 0.9) break;
      const source = await sharp(original).resize({ width: target }).webp({ quality: 80 }).toBuffer();
      if (source.length >= original.length) continue;
      const fileName = src.slice(1).replace(/\.\w+$/, `-${target}w.webp`);
      emit({ type: 'asset', fileName, source });
      candidates.push(`/${fileName} ${target}w`);
    }
    candidates.push(`${src} ${width}w`);
    sources.set(src, candidates.join(', '));
  }
  return sources;
}
