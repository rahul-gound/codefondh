export async function onRequestGet(): Promise<Response> {
  return new Response(
    JSON.stringify({
      status: 'ok',
      service: 'codefondh-mcp',
      transport: 'streamable-http',
      runtime: 'cloudflare-pages-functions',
      endpoint: '/api/mcp',
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}
