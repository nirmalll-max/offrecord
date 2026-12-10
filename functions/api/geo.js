export async function onRequestGet(context) {
  const country = context.request.cf?.country || 'UN';
  const city = context.request.cf?.city || null;

  return new Response(
    JSON.stringify({
      country,
      city,
      source: 'cloudflare-pages',
    }),
    {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store, max-age=0',
      },
    }
  );
}
