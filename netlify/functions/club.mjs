import { handleClub } from '../../lib/club-runtime.mjs';
export const config = { rateLimit: { windowSize: 60, windowLimit: 30, aggregateBy: ['ip'] } };
export default handleClub;
