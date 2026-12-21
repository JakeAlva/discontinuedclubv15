import { createClerkClient } from '@clerk/backend';
import { normalizeEmail, OrderError } from './orders.mjs';

export function accountConfig(env = process.env, production = true) {
  const key = env.CLERK_PUBLISHABLE_KEY || '';
  const secret = env.CLERK_SECRET_KEY || '';
  const enabled = env.CUSTOMER_ACCOUNTS_ENABLED === 'true'
    && key.startsWith(production ? 'pk_live_' : 'pk_test_')
    && secret.startsWith(production ? 'sk_live_' : 'sk_test_');
  if (!enabled) return { enabled: false };
  let host;
  try { host = Buffer.from(key.slice(8), 'base64').toString('utf8').replace(/\$$/, ''); }
  catch { return { enabled: false }; }
  const validHost = production ? host === 'clerk.discontinuedclub.com' : /^[a-z0-9-]+\.clerk\.accounts\.dev$/.test(host);
  if (!validHost) return { enabled: false };
  return { enabled: true, publishableKey: key, frontendOrigin: `https://${host}` };
}

export function createCustomerAuthenticator({ config, secretKey, origins, client }) {
  return async (request) => {
    if (!config.enabled) throw new OrderError('Customer sign-in is not available yet. Guest checkout is still open.', 503);
    const clerk = client || createClerkClient({ publishableKey: config.publishableKey, secretKey });
    const state = await clerk.authenticateRequest(request, { authorizedParties: origins, acceptsToken: 'session_token' });
    if (!state.isAuthenticated) throw new OrderError('Please sign in again.', 401);
    const auth = state.toAuth();
    if (!auth?.userId) throw new OrderError('Please sign in again.', 401);
    const user = await clerk.users.getUser(auth.userId);
    const primary = user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId);
    if (user.banned || user.locked || primary?.verification?.status !== 'verified') throw new OrderError('Verify your primary email address before viewing orders.', 403);
    return { userId: user.id, email: normalizeEmail(primary.emailAddress) };
  };
}
