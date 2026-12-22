import { OrderError } from './orders.mjs';
import { inputBody, orderJson } from './order-http.mjs';
import { rewardQuote } from './club.mjs';

export function createClubHandlers({ service, authenticate, origins, cart }) {
  return async (request) => {
    try {
      if (!['GET', 'POST'].includes(request.method)) throw new OrderError('Method not allowed.', 405);
      const origin = request.headers.get('origin');
      if ((request.method === 'POST' && !origins.includes(origin)) || (origin && !origins.includes(origin)) || request.headers.get('sec-fetch-site') === 'cross-site') throw new OrderError('Request not allowed.', 403);
      const identity = await authenticate(request);
      if (request.method === 'GET') return orderJson(await service.summary(identity.email));
      const input = await inputBody(request);
      if (input.action === 'preferences') {
        const member = await service.preference(identity.email, input.marketing);
        return orderJson({ marketing: member.marketing, saved: true });
      }
      if (input.action === 'cancel') return orderJson(await service.cancel(identity.email, input.reward));
      if (input.action === 'quote') {
        const membership = await service.summary(identity.email);
        return orderJson({ ...membership, quote: rewardQuote(cart(input.items), membership.offers, input.useReward !== false) });
      }
      throw new OrderError('Unknown Club request.');
    } catch (error) {
      return orderJson({ error: error instanceof OrderError ? error.message : 'Club benefits are temporarily unavailable. Please try again.' }, error.status || 503);
    }
  };
}
