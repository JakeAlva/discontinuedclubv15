import { handleOrders } from '../../lib/order-runtime.mjs';
export const config = { rateLimit: { windowSize: 60, windowLimit: 40, aggregateBy: ['ip'] } };
export default (request, context) => handleOrders('admin', request, context);
