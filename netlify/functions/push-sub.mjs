// 휴대폰 알림 신청을 저장해요: 알림 주소(sub), 읽기·기도 시간, 시간대, 오늘 이미 했는지
import { getStore } from '@netlify/blobs';

const ok = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json' } });
const validId = id => typeof id === 'string' && /^[a-z0-9]{8,40}$/.test(id);
const validT = t => t === '' || (typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t));
const validDay = d => d === undefined || (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d));

export default async req => {
  if (req.method !== 'POST') return ok({ error: 'POST only' }, 405);
  let b;
  try { b = await req.json(); } catch { return ok({ error: 'bad json' }, 400); }
  if (!validId(b.id)) return ok({ error: 'bad id' }, 400);
  const store = getStore('push');
  if (b.op === 'delete') { await store.delete(b.id); return ok({ ok: true }); }
  const cur = (await store.get(b.id, { type: 'json' })) || {};
  const n = { ...cur };
  if (b.sub) {
    if (typeof b.sub.endpoint !== 'string' || !/^https:\/\//.test(b.sub.endpoint) || !b.sub.keys?.p256dh || !b.sub.keys?.auth) return ok({ error: 'bad sub' }, 400);
    n.sub = { endpoint: b.sub.endpoint, keys: { p256dh: String(b.sub.keys.p256dh), auth: String(b.sub.keys.auth) } };
  }
  if (b.read !== undefined) { if (!validT(b.read)) return ok({ error: 'bad time' }, 400); n.read = b.read; }
  if (b.pray !== undefined) { if (!validT(b.pray)) return ok({ error: 'bad time' }, 400); n.pray = b.pray; }
  const validW = w => Array.isArray(w) && w.length <= 7 && w.every(x => Number.isInteger(x) && x >= 0 && x <= 6);
  if (b.rd !== undefined) { if (!validW(b.rd)) return ok({ error: 'bad days' }, 400); n.rd = b.rd; }
  if (b.pd !== undefined) { if (!validW(b.pd)) return ok({ error: 'bad days' }, 400); n.pd = b.pd; }
  if (typeof b.tz === 'string' && b.tz.length < 60) n.tz = b.tz;
  if (!validDay(b.doneRead) || !validDay(b.donePray)) return ok({ error: 'bad day' }, 400);
  if (b.doneRead) n.doneRead = b.doneRead;
  if (b.donePray) n.donePray = b.donePray;
  if (!n.sub) return ok({ error: 'no sub' }, 400);
  n.updated = Date.now();
  await store.setJSON(b.id, n);
  return ok({ ok: true });
};

export const config = { path: '/api/push' };
