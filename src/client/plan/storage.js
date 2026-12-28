import * as z from 'zod/mini';
import { points } from 'virtual:guide-plan';

export const periods = ['today', 'saturday', 'sunday', 'weekend'];
const key = 'hp-guide-plans';
const period = z.enum(periods);
const ids = (origin) => Object.keys(points).filter((id) => points[id].origin === origin);
const route = z.strictObject({
  origin: z.enum(ids(true)),
  ids: z.array(z.enum(ids(false))).check(z.refine((list) => new Set(list).size === list.length)),
});
const note = z.strictObject({
  title: z.string(),
  items: z.array(z.strictObject({ text: z.string(), done: z.boolean() })),
  memo: z.string(),
  route: z.optional(route),
});

// 备份与本地数据共用一个格式。四张便签必须齐全，不接受部分覆盖。
const plans = z.strictObject({
  version: z.literal(1),
  active: period,
  notes: z.record(period, note),
});

function emptyPlans() {
  return {
    version: 1, active: 'today',
    notes: Object.fromEntries(periods.map((id) => [id, { title: '', items: [], memo: '' }])),
  };
}

export function parseBackup(text) {
  return plans.parse(JSON.parse(text));
}

// 存储不可用时，关闭再打开面板仍保留当前页上的编辑，允许先导出。
let unsaved;
export function loadPlans() {
  if (unsaved) return unsaved;
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return { data: emptyPlans(), warning: 'planUnavailable' };
  }
  try {
    return { data: raw === null ? emptyPlans() : parseBackup(raw), warning: '' };
  } catch {
    return { data: emptyPlans(), warning: 'planDamaged' };
  }
}

export function persist(data, previous, restoring = false) {
  let warning = '';
  if (previous.warning === 'planDamaged' && !restoring) {
    warning = previous.warning;
  } else {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      warning = error.name === 'QuotaExceededError' ? 'planQuota' : 'planUnavailable';
    }
  }
  // 恢复失败时，连内存中尚未保存的修改也保留。
  if (restoring && warning) return { ...previous, failed: true };
  const next = { data, warning };
  unsaved = warning ? next : undefined;
  return next;
}

export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
