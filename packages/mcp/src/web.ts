import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createCodeFondhMcpServer } from './server';
import type { McpServerOptions } from './tools/core';

export const MCP_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Authorization',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id',
  'X-Content-Type-Options': 'nosniff',
};

function withCorsHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(MCP_CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function handleMcpWebRequest(
  request: Request,
  options: McpServerOptions = {},
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: MCP_CORS_HEADERS });
  }

  const requestOrigin = new URL(request.url).origin;
  const siteUrl = (options.siteUrl || requestOrigin).replace(/\/$/, '');

  // Friendly JSON pointer when a browser opens the MCP endpoint directly.
  const accept = request.headers.get('accept') || '';
  if (request.method === 'GET' && accept.includes('text/html') && !accept.includes('text/event-stream')) {
    return new Response(
      JSON.stringify(
        {
          service: 'codefondh-mcp',
          transport: 'streamable-http',
          endpoint: `${siteUrl}/api/mcp`,
          docs: `${siteUrl}/mcp`,
          health: `${siteUrl}/api/health`,
          message: 'Connect an MCP client using Streamable HTTP (POST /api/mcp).',
        },
        null,
        2,
      ),
      {
        status: 200,
        headers: { ...MCP_CORS_HEADERS, 'Content-Type': 'application/json' },
      },
    );
  }

  try {
    const server = createCodeFondhMcpServer({
      ...options,
      siteUrl,
    });
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    return withCorsHeaders(response);
  } catch (err) {
    console.error('Streamable HTTP MCP error:', err);
    return new Response(
      JSON.stringify({ error: 'Internal MCP server error' }),
      {
        status: 500,
        headers: { ...MCP_CORS_HEADERS, 'Content-Type': 'application/json' },
      },
    );
  }
}
