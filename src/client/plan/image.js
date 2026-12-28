// 直接排版真实文字。预留声调和下伸部，正文用系统字体，便签无需上传或截图。
const width = 1080;
const edge = 64;
const maxHeight = 8192;
const ink = '#212b28';
const pine = '#34614c';
const muted = '#5c6862';
const face = (size, weight = 400) => `${weight} ${size}px system-ui, sans-serif`;

function* wrap(ctx, text, room, lang) {
  const split = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(lang, { granularity: 'grapheme' });
  for (const paragraph of text.split(/\r\n?|\n/)) {
    let row = '';
    for (const word of paragraph.match(/\S+|\s+/gu) ?? []) {
      if (ctx.measureText(row + word).width <= room) {
        row += word;
        continue;
      }
      if (row.trim()) yield row.trimEnd();
      row = '';
      if (!word.trim()) continue;
      if (ctx.measureText(word).width <= room) {
        row = word;
        continue;
      }
      // 汉字、连续长串等没有空格的内容按完整字素换行。
      for (const part of split ? split.segment(word) : word) {
        const glyph = split ? part.segment : part;
        if (row && ctx.measureText(row + glyph).width > room) {
          yield row;
          row = '';
        }
        row += glyph;
      }
    }
    yield row.trimEnd();
  }
}

function marker(ctx, kind, y) {
  const x = edge + 22;
  ctx.lineWidth = 3;
  ctx.strokeStyle = pine;
  ctx.fillStyle = pine;
  if (typeof kind === 'number') {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, 2 * Math.PI);
    ctx.fill();
    ctx.font = face(26, 650);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(String(kind), x, y + 9);
    ctx.textAlign = 'left';
  } else {
    ctx.beginPath();
    ctx.roundRect(x - 18, y - 18, 36, 36, 7);
    if (kind) {
      ctx.fill();
      ctx.beginPath();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.moveTo(x - 10, y);
      ctx.lineTo(x - 3, y + 8);
      ctx.lineTo(x + 11, y - 8);
    }
    ctx.stroke();
  }
}

// 普通便签只生成一张。特别长的便签在行与行之间分页，防止手机画布超限。
export async function drawPlan({ note, period, heading, route, lang, say }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  const ctx = canvas.getContext('2d');
  const sheets = [];
  let rows = [];
  let top = edge;
  function finish() {
    sheets.push({ rows, height: Math.ceil(top + edge) });
    rows = [];
    top = edge;
  }
  function text(value, { size = 36, weight = 400, color = ink, gap = 0, mark, section = false } = {}) {
    const font = face(size, weight);
    ctx.font = font;
    const x = edge + (mark === undefined ? 0 : 73);
    let first = true;
    for (const row of wrap(ctx, value, width - edge - x - 6, lang)) {
      const box = ctx.measureText(row);
      const above = Math.max(size, box.actualBoundingBoxAscent);
      const below = Math.max(size * 0.33, box.actualBoundingBoxDescent);
      const height = Math.ceil(above + below + 12);
      if (top + gap + height + edge + (section ? 100 : 0) > maxHeight) finish();
      if (rows.length) top += gap;
      rows.push({ text: row, x, y: top + above + 6, top, height, color, font,
        mark: first ? mark : undefined, section: section && first });
      top += height;
      first = false;
      gap = 0;
    }
  }
  const section = (label) => text(label, { size: 34, color: pine, weight: 700, gap: 52, section: true });
  text(heading + '   /   ' + period, { size: 31, color: pine, weight: 650 });
  if (note.title.trim()) text(note.title, { size: 54, weight: 700, gap: 14 });
  if (route.stops.length) {
    section(say('planRoute'));
    text(route.total, { color: muted, size: 32 });
    text(say('planStart') + ' · ' + route.name(route.start), { color: pine, weight: 600, gap: 10 });
    route.stops.forEach((stop, i) => text(route.name(stop), { mark: i + 1, gap: 14 }));
  }
  if (note.items.length) {
    section(say('planChecklist'));
    for (const item of note.items) text(item.text, { mark: item.done, gap: 12, color: item.done ? muted : ink });
  }
  if (note.memo) {
    section(say('planMemo'));
    text(note.memo, { gap: 10 });
  }
  finish();

  const files = [];
  for (const [i, sheet] of sheets.entries()) {
    canvas.height = sheet.height;
    ctx.fillStyle = '#f6f7f4';
    ctx.fillRect(0, 0, width, sheet.height);
    ctx.fillStyle = pine;
    ctx.fillRect(0, 0, width, 14);
    for (const row of sheet.rows) {
      if (row.section) {
        ctx.fillStyle = '#cad8cd';
        ctx.fillRect(edge, row.top - 20, width - 2 * edge, 2);
      }
      if (row.mark !== undefined) marker(ctx, row.mark, row.top + row.height / 2);
      ctx.font = row.font;
      ctx.fillStyle = row.color;
      ctx.fillText(row.text, row.x, row.y);
    }
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Canvas unavailable');
    const number = sheets.length > 1 ? '-' + (i + 1) : '';
    files.push(new File([blob], `haiphong-plan${number}.png`, { type: 'image/png' }));
  }
  return files;
}
