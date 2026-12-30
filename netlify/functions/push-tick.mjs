// 5분마다 돌면서, 정해 둔 시간이 된 사람에게 "지금 성경 읽어볼까요?" "지금 기도할까요?" 알림을 보내요
import { getStore } from '@netlify/blobs';
import webpush from 'web-push';

const MSG = {
  read: { title: '말씀 동행', body: '📖 지금 성경 읽어볼까요?', url: './#home' },
  pray: { title: '말씀 동행', body: '🙏 지금 기도할까요?', url: './#prayer' },
};

function local(tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}

export default async () => {
  const pub = process.env.VAPID_PUBLIC, priv = process.env.VAPID_PRIVATE;
  if (!pub || !priv) return;
  webpush.setVapidDetails('https://malsseum-walk.netlify.app', pub, priv);
  const store = getStore('push');
  const { blobs } = await store.list();
  for (const { key } of blobs) {
    const s = await store.get(key, { type: 'json' });
    if (!s?.sub) continue;
    let L; try { L = local(s.tz); } catch { L = local('Asia/Seoul'); }
    let changed = false;
    for (const k of ['read', 'pray']) {
      const t = s[k]; if (!t) continue;
      const [h, m] = t.split(':').map(Number), d = L.min - (h * 60 + m);
      const done = k === 'read' ? s.doneRead : s.donePray;
      if (d < 0 || d >= 10 || s['sent_' + k] === L.day || done === L.day) continue;
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ ...MSG[k], tag: 'nu-' + k }), { TTL: 1800 });
        s['sent_' + k] = L.day; changed = true;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) { await store.delete(key); changed = false; break; }
      }
    }
    if (changed) await store.setJSON(key, s);
  }
};

export const config = { schedule: '*/5 * * * *' };
