import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createCodeFondhMcpServer } from './server';
import { loadNodeComponentSource } from './tools/handlers';

async function main() {
  const server = createCodeFondhMcpServer({
    loadComponentSource: loadNodeComponentSource,
  });
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('CodeFondh MCP stdio server failed:', err);
  process.exit(1);
});
