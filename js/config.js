/* ==========================================================================
   AEGON — shared config
   Picks the local API automatically during development. Once the API is
   deployed to Vercel, replace DEPLOYED_API_BASE below with your real
   URL, e.g. 'https://aegon-api.vercel.app/api'.
   ========================================================================== */
const DEPLOYED_API_BASE = 'https://REPLACE-WITH-YOUR-VERCEL-URL.vercel.app/api';
const LOCAL_API_BASE = 'http://localhost:5000/api';

const AEGON_API_BASE = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  ? LOCAL_API_BASE
  : DEPLOYED_API_BASE;
