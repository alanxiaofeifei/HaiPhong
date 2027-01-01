import { longestSide, mealPhoto, photoLimit } from '../../lib/meal-photo.js';

const toJPEG = (canvas, quality) => new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));

// 原文件留在本机。按浏览器解码后的方向重绘，不继承相册里的位置、设备或原文件名。
export async function compress(file) {
  if (!file?.size || file.size > 24_000_000 || !/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)) {
    throw new Error('fileError');
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  const canvas = document.createElement('canvas');
  try {
    image.src = url;
    await image.decode();
    const w = image.naturalWidth, h = image.naturalHeight;
    if (!w || !h || w * h > 52_000_000) throw new Error('fileError');
    const context = canvas.getContext('2d');
    for (const side of [longestSide, 1080, 800]) {
      const scale = Math.min(1, side / Math.max(w, h));
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.84, 0.72, 0.6]) {
        const result = await toJPEG(canvas, quality);
        if (!result || result.size > photoLimit) continue;
        const clean = mealPhoto(new Uint8Array(await result.arrayBuffer()), true);
        if (clean) return new Blob([clean], { type: 'image/jpeg' });
      }
    }
    throw new Error('badPhoto');
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 1;
  }
}

export function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('fileError'));
    reader.readAsDataURL(blob);
  });
}
