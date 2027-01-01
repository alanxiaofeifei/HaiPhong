import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { mealPhoto, photoLimit } from '../../src/lib/meal-photo.js';
import { sampleMenu } from '../../src/data/canteen.js';
import { shift } from '../../src/lib/canteen.js';
import { origin } from '../../worker/http.mjs';
import { readPhoto, writePhoto } from '../../worker/canteen/photo.mjs';
import { fixture } from './community.mjs';
import { post } from './support.mjs';

const path = '/admin/api/canteen/photo';
const rgb = (background, width = 100) => sharp({ create: { width, height: 64, channels: 3, background } });
const raw = await rgb('red').jpeg().toBuffer();
const pixels = mealPhoto(raw, true);
const encoded = value => Buffer.from(value).toString('base64');
const image = encoded(pixels);
const real = encoded(mealPhoto(await rgb('green').jpeg().toBuffer(), true));

async function setup(t) {
  const session = fixture(t);
  const { week, admin, manage, env, now, setTime } = session;
  assert.equal((await admin({ action: 'publish', week, menus: sampleMenu })).status, 201);
  const at = (time, day = 0) => setTime(Date.parse(shift(week, day) + 'T' + time + ':00+07:00'));
  const write = (body, headers = {}) => {
    const req = post(path, body, headers);
    return writePhoto(req, env, new URL(req.url), now());
  };
  const draft = async (slot, patch = {}) => {
    const meal = (await manage()).meals[slot];
    return { action: 'upload', week, slot, kind: 'ai', revision: meal.revision, previous: meal.photo?.version ?? '',
      credit: '', confirmed: true, image, ...patch };
  };
  const read = async (version, manager = false) => {
    const url = new URL(origin + (manager ? '/admin' : '') + '/api/canteen/photo/' + version);
    return readPhoto(new Request(url), env, url, manager, now());
  };
  const edit = async (slot, patch) => {
    const { revision, menu } = (await manage()).meals[slot];
    return admin({ week, slot, revision, menu, action: 'update', ...patch });
  };
  return { ...session, at, write, draft, read, edit };
}

test('只收画布压缩后的 JPEG，复核尺寸与片段，拒绝附带原始元数据或尾随内容的请求', async () => {
  const meta = await rgb('blue').withMetadata().jpeg().toBuffer();
  assert.equal(mealPhoto(meta), null);
  const stripped = mealPhoto(meta, true);
  assert.ok(stripped && stripped.length < meta.length);
  const info = await sharp(stripped).metadata();
  assert.equal(info.width, 100);
  assert.equal(info.exif, undefined);
  assert.equal(info.icc, undefined);
  assert.deepEqual(mealPhoto(stripped), stripped);
  assert.deepEqual(mealPhoto(pixels), pixels);
  assert.ok(mealPhoto(await rgb('#eee').jpeg({ progressive: true }).toBuffer(), true));
  for (const invalid of [new Uint8Array(), pixels.slice(0, -1), pixels.slice(0, 40),
    Buffer.concat([pixels, Buffer.from('extra')]), Buffer.from('<svg/>'), new Uint8Array(photoLimit + 1),
    await rgb('orange', 1441).jpeg().toBuffer(), Buffer.from([255,216,255,218,0,8,1,0,0,0,0,0,255,217])]) {
    assert.equal(mealPhoto(invalid, true), null);
  }
});

test('上传绑定餐次和版本，需同源并确认，预览拒绝。取消餐次、移除及容量不足不影响其他图', async t => {
  const { draft, write, read, view, manage, edit, db, env } = await setup(t);
  const base = await draft(0);
  assert.equal((await write(base, { Origin: 'https://example.invalid' })).status, 403);
  const foreign = new URL('https://preview.invalid' + path);
  assert.equal((await writePhoto(new Request(foreign), env, foreign)).status, 503);
  assert.equal((await readPhoto(new Request(foreign), env, foreign)).status, 503);
  assert.equal((await write({ ...base, image: 'x'.repeat(405_001) })).status, 413);
  for (const patch of [{ confirmed: false }, { slot: 7 }, { kind: 'real' }, { kind: 'licensed' }, { credit: 'x' },
    { image: encoded(Buffer.from('<svg/>')) }, { image: 'bad-' }, { image: encoded(new Uint8Array(photoLimit + 1)) }]) {
    assert.equal((await write({ ...base, ...patch })).status, 400);
  }
  for (let slot = 0; slot < 6; slot++) {
    assert.equal((await write(await draft(slot, { kind: 'licensed', credit: '测试授权' }))).status, 200);
  }
  const initial = (await view()).meals;
  assert.equal(initial.filter(row => row.photo).length, 6);
  assert.equal(initial[0].photo.credit, '测试授权');
  assert.equal((await write(base)).status, 409);
  const { version } = initial[0].photo;
  assert.equal((await edit(0, { state: 'cancelled' })).status, 200);
  assert.equal((await read(version)).status, 404);
  assert.equal((await read(version, true)).status, 200);
  assert.equal((await view()).meals[0].photo, undefined);
  assert.equal((await write(await draft(0))).status, 409);
  const remove = await draft(0, { action: 'remove' });
  assert.equal((await write(remove)).status, 200);
  assert.equal((await write(remove)).status, 409);
  assert.equal((await read(version, true)).status, 404);
  assert.deepEqual((await manage()).meals[1].photo, initial[1].photo);
  // 只在这一个内存库模拟其他槽位已经占满容量。
  db.sql.function('length', { deterministic: true }, value => typeof value === 'string' ? value.length : 90_000_000);
  await edit(0, { state: 'open' });
  assert.equal((await (await write(await draft(0))).json()).error, 'storage');
  assert.equal((await manage()).meals[0].photo, undefined);
});

test('到点后宣传图不进回顾。实拍写入失败保留原图，替换成功后旧网址失效，周六与周日单独归档', async t => {
  const { at, draft, write, read, view, manage, week, db } = await setup(t);
  at('07:59');
  assert.equal((await write(await draft(0))).status, 200);
  const initial = (await view()).meals[0].photo;
  assert.equal(initial.kind, 'ai');
  at('08:00');
  assert.equal((await view()).meals[0].photo, undefined);
  assert.equal((await read(initial.version)).status, 404);
  assert.equal((await read(initial.version, true)).status, 200);
  assert.deepEqual((await view()).archive, []);
  assert.equal((await write(await draft(0))).status, 400);
  const replace = await draft(0, { kind: 'real', image: real });
  assert.equal((await write({ ...replace, image: 'invalid' })).status, 400);
  db.sql.exec("CREATE TRIGGER interrupted BEFORE UPDATE ON canteen_photos BEGIN SELECT RAISE(ABORT, 'cancel test'); END;");
  await assert.rejects(write(replace), /cancel test/);
  assert.deepEqual((await manage()).meals[0].photo, initial);
  db.sql.exec('DROP TRIGGER interrupted');
  assert.equal((await write(replace)).status, 200);
  assert.equal((await write(replace)).status, 409);
  assert.equal((await read(initial.version, true)).status, 404);
  const saved = (await view()).meals[0].photo;
  assert.equal(saved.kind, 'real');
  const res = await read(saved.version);
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.match(res.headers.get('cache-control'), /no-store/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(Buffer.from(await res.arrayBuffer()).toString('base64'), real);
  assert.equal(db.sql.prepare('SELECT COUNT(*) n FROM canteen_photos').get().n, 1);
  at('18:05', 1);
  assert.equal((await write(await draft(5, { kind: 'real', image: real }))).status, 200);
  assert.deepEqual((await view('', shift(week, 7))).archive, [shift(week, 1), week]);
  assert.equal((await write(await draft(0, { kind: 'ai' }))).status, 400);
  assert.equal((await view()).meals[5].photo.kind, 'real');
});

test('只让实到者餐后评价。点赞与建议互相独立，点名更正同步生效，公开页无点赞、昵称或建议', async t => {
  const { invite, enter, send, admin, week, manage, view, edit, at } = await setup(t);
  const { code } = await invite();
  const a = await enter(code, 'first');
  const b = await enter(code, 'second');
  const bystander = await enter(code, 'absent');
  const [person, other] = (await manage()).members.filter(r => r.nickname !== 'absent').map(r => r.id);
  const bill = { action: 'settle', attendees: [person, other], extra: 0, total: 0 };
  await edit(0, { state: 'closed' });
  assert.equal((await edit(0, bill)).status, 200);
  const review = async (cookie, patch = {}) => {
    const meal = (await view(cookie)).meals[0];
    return { action: 'review', slot: 0, week, revision: meal.revision, liked: true, note: 'PRIVATE-菜偏咸',
      own: meal.review?.revision ?? '', ...patch };
  };
  const initial = await review(a);
  assert.equal((await send(initial, a)).status, 409);
  at('08:15');
  assert.equal((await send(initial)).status, 401);
  assert.equal((await send(initial, bystander)).status, 409);
  assert.equal((await send({ ...initial, note: 'a'.repeat(301) }, a)).status, 400);
  assert.equal((await send(initial, a)).status, 200);
  assert.equal((await send(initial, a)).status, 409);
  assert.equal((await send(await review(b, { note: '' }), b)).status, 200);
  assert.equal((await view(a)).meals[0].likes, 2);
  assert.equal((await view(b)).meals[0].review.note, '');
  assert.equal((await view(bystander)).meals[0].review, undefined);
  assert.equal((await view(bystander)).meals[0].likes, 2);
  assert.doesNotMatch(JSON.stringify(await view(bystander)), /PRIVATE-/);
  assert.doesNotMatch(JSON.stringify(await view()), /PRIVATE-|likes|review|nickname|first|second|share/);
  const managed = (await manage()).meals[0];
  assert.deepEqual(managed.reviews, [{ nickname: 'first', note: 'PRIVATE-菜偏咸' }]);
  assert.equal((await send(await review(a, { liked: false, note: '少放点盐' }), a)).status, 200);
  assert.equal((await view(a)).meals[0].likes, 1);
  assert.equal((await send(await review(b, { liked: false, note: '' }), b)).status, 200);
  assert.equal((await view(b)).meals[0].review, null);
  assert.equal((await send(await review(a), a)).status, 200);
  const outOfDate = await review(a);
  assert.equal((await admin({ ...bill, week, slot: 0, menu: managed.menu, revision: crypto.randomUUID(), attendees: [other] })).status, 409);
  assert.equal((await manage()).meals[0].reviews.length, 1);
  assert.equal((await edit(0, { ...bill, attendees: [other] })).status, 200);
  assert.equal((await send(outOfDate, a)).status, 409);
  assert.equal((await manage()).meals[0].likes, 0);
  assert.deepEqual((await manage()).meals[0].reviews, []);
  assert.equal((await edit(0, bill)).status, 200);
  assert.equal((await view(a)).meals[0].review, null);
  assert.deepEqual((await view()).archive, [week]);
});
