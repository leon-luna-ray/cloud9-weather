const ALLOWED = new Set(['/weather', '/forecast', '/uvi']);

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, '');

  if (req.method !== 'GET' || !ALLOWED.has(path)) {
    return new Response('Not found', { status: 404 });
  }

  url.searchParams.set('appid', process.env.OWM_API_KEY);
  const res = await fetch(`https://api.openweathermap.org/data/2.5${path}${url.search}`);

  return new Response(res.body, {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/json' },
  });
};

export const config = { path: '/api/*' };
