/* ==========================================================================
   AEGON — shared config
   Always points at the live deployed API, whether or not a local
   `node server.js` happens to be running. Routes have NO /api prefix
   (e.g. https://ageon-api.vercel.app/products).
   ========================================================================== */
const AEGON_API_BASE = 'https://ageon-api.vercel.app';
