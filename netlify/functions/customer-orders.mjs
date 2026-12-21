import { handleOrders } from '../../lib/order-runtime.mjs';
export const config = { rateLimit: { windowSize: 60, windowLimit: 30, aggregateBy: ['ip'] } };
export default (request, context) => handleOrders('customer', request, context);
