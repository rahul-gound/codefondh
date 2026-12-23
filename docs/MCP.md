# CodeFondh MCP Server

Built with the official `@modelcontextprotocol/sdk` (`1.32.x`).

## Tools (7)

1. `search_components` — Search by keyword, category, animation preset, or `supports3D`.
2. `get_component` — Full metadata, Zod-derived JSON Schema, defaults, controls, presets, and a11y notes.
3. `configure_component` — Strict Zod validation; returns errors, `unsupportedProps`, normalized config, JSX, install command, and dependencies.
4. `preview_component_config` — Validates config and returns a safe base64url `/preview?data=...` URL.
5. `get_component_source` — Exact canonical source path, registry JSON file, dependencies, and install instructions.
6. `get_component_examples` — Compiling React/TypeScript examples filtered optionally by use case.
7. `get_design_guidelines` — Design, accessibility, responsive, composition, and MCP boundary notes.

## Resources & Prompts

- Resources: `codefondh://catalogue`, `codefondh://guidelines`.
- Prompt: `design_with_codefondh`.

## Running Locally & Remotely

```bash
# Local stdio transport
pnpm mcp:stdio

# Stateless Streamable HTTP transport
PORT=3333 CODEFONDH_SITE_URL=http://localhost:5173 pnpm mcp:http
```

## Security Notes

- Zero filesystem write access and zero arbitrary code execution.
- Strict Zod schemas reject unknown properties and unsafe color strings.
- Preview payloads are capped at 8 KB and strictly validated before rendering.
- In-memory rate limiting (`120 req/min/IP`) is included on the HTTP server; deploy behind authentication and TLS/reverse proxy for public production traffic.
