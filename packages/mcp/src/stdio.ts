import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createCodeFondhMcpServer } from './server';

async function main() {
  const server = createCodeFondhMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('CodeFondh MCP stdio server failed:', err);
  process.exit(1);
});
