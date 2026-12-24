const ALLOWED = new Set(['/weather']);
const PARAMS = ['q', 'id', 'lat', 'lon', 'units'];

// OpenWeather updates its data about every 10 minutes
const CACHE_TTL = 600;

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, '');

  if (req.method !== 'GET' || !ALLOWED.has(path)) {
    return new Response('Not found', { status: 404 });
  }

  const query = new URLSearchParams();
  for (const name of PARAMS) {
    const value = url.searchParams.get(name);
    if (value) query.set(name, value);
  }
  query.set('appid', process.env.OWM_API_KEY);

  const res = await fetch(`https://api.openweathermap.org/data/2.5${path}?${query}`);

  const headers = {
    'Content-Type': res.headers.get('Content-Type') ?? 'application/json',
    // Must be the same on every response from this URL, errors included
    'Netlify-Vary': `query=${PARAMS.join('|')}`,
  };
  if (res.ok) headers['Netlify-CDN-Cache-Control'] = `public, durable, max-age=${CACHE_TTL}`;

  return new Response(res.body, { status: res.status, headers });
};

export const config = {
  path: '/api/*',
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
