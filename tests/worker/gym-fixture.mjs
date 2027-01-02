import { fixture } from './community.mjs';
import { origin } from '../../worker/http.mjs';
import { gym } from '../../worker/gym.mjs';
import { post } from './support.mjs';

export function gymFixture(t) {
  const kitchen = fixture(t);
  const { env, now, setTime } = kitchen;
  const day = '2027-01-02';
  const at = (time, date = day) => setTime(Date.parse(date + 'T' + time + ':00+07:00'));
  at('04:55');
  const send = (body, cookie = '', admin = false, headers = {}) => {
    const path = admin ? '/admin/api/gym' : '/api/gym';
    const request = body ? post(path, body, { Cookie: cookie, ...headers })
      : new Request(origin + path, { headers: { Cookie: cookie, ...headers } });
    return gym(request, env, new URL(request.url), admin, now());
  };
  const read = async cookie => (await send(null, cookie)).json();
  const manage = async () => (await send(null, '', true)).json();
  const create = (patch = {}) => send({ action: 'publish', day, starts: '07:00', ends: '08:00', ...patch }, '', true);
  const cancel = id => send({ action: 'cancel', id }, '', true);
  return { kitchen, day, at, send, read, manage, create, cancel };
}
