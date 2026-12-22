import { OrderError } from './orders.mjs';
import { secureEqual } from './reviews.mjs';

export const orderJson = (value, status = 200) => new Response(JSON.stringify(value), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', Vary: 'Authorization, Cookie' }
});

export async function inputBody(request) {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) throw new OrderError('JSON required.', 415);
  const reader = request.body?.getReader();
  if (!reader) throw new OrderError('Request body required.');
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 8000) { await reader.cancel(); throw new OrderError('Request too large.', 413); }
    chunks.push(value);
  }
  try { const value = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error(); return value; }
  catch { throw new OrderError('Invalid request.'); }
}

export function createOrderHandlers({ service, authenticate, adminKey, origins, sync, verifyPayment, members }) {
  const wrap = (method, action) => async (request) => {
    try {
      if (request.method !== method) throw new OrderError('Method not allowed.', 405);
      const origin = request.headers.get('origin');
      if ((origin && !origins.includes(origin)) || request.headers.get('sec-fetch-site') === 'cross-site') throw new OrderError('Request not allowed.', 403);
      return orderJson(await action(request));
    } catch (error) {
      if (error instanceof OrderError) return orderJson({ error: error.message }, error.status);
      console.error('Order service unavailable:', error?.name || 'Error');
      return orderJson({ error: 'Orders are temporarily unavailable. Please try again.' }, 503);
    }
  };
  return {
    customer: wrap('GET', async (request) => {
      const identity = await authenticate(request);
      const params = new URL(request.url).searchParams;
      const result = await service().list({ email: identity.email, offset: Number(params.get('offset') || 0), refreshPayment: verifyPayment });
      return { ...result, email: identity.email };
    }),
    admin: wrap('POST', async (request) => {
      const key = adminKey();
      if (typeof key !== 'string' || key.length < 32) throw new OrderError('Order administration is not configured.', 503);
      const supplied = request.headers.get('authorization')?.replace(/^Bearer /, '') || '';
      if (!secureEqual(key, supplied)) throw new OrderError('Access denied.', 401);
      const input = await inputBody(request);
      if (input.action === 'list') return service().list({ admin: true, status: input.status || 'all', offset: input.offset || 0, refreshPayment: verifyPayment });
      if (input.action === 'sync') return sync(input.after || '');
      if (input.action === 'fulfill') return service().fulfill(input, verifyPayment);
      if (input.action === 'club-members' && members) return { members: await members() };
      throw new OrderError('Unknown action.');
    })
  };
}
