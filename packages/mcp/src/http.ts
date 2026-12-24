import http from 'node:http';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createCodeFondhMcpServer } from './server';
import { loadNodeComponentSource } from './tools/handlers';

const PORT = Number(process.env.PORT || 3333);
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 120;
const buckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = buckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) return false;
  entry.count += 1;
  return true;
}

const server = http.createServer(async (req, res) => {
  const ip = req.socket.remoteAddress || 'local';
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'codefondh-mcp', transport: 'streamable-http' }));
    return;
  }

  if (!req.url?.startsWith('/mcp')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found. Use POST /mcp or GET /health.' }));
    return;
  }

  if (!checkRateLimit(ip)) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Rate limit exceeded. Retry shortly.' }));
    return;
  }

  try {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);
    const bodyText = Buffer.concat(chunks).toString('utf8');

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(key, value);
      else if (Array.isArray(value)) headers.set(key, value.join(', '));
    }

    const webRequest = new Request(`http://${req.headers.host || `localhost:${PORT}`}${req.url}`, {
      method: req.method || 'POST',
      headers,
      body: ['GET', 'HEAD'].includes(req.method || '') ? undefined : bodyText,
    });

    const mcp = createCodeFondhMcpServer({
      loadComponentSource: loadNodeComponentSource,
    });
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await mcp.connect(transport);
    const webResponse = await transport.handleRequest(webRequest);

    res.statusCode = webResponse.status;
    webResponse.headers.forEach((value, key) => res.setHeader(key, value));

    if (webResponse.body) {
      const reader = webResponse.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    }
    res.end();
  } catch (err) {
    console.error('Streamable HTTP MCP error:', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal MCP server error' }));
    }
  }
});

server.listen(PORT, () => {
  console.log(`CodeFondh stateless Streamable HTTP MCP server listening on http://localhost:${PORT}/mcp`);
});
