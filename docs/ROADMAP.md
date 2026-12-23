# Roadmap

## Completed in v0.1.0

- pnpm monorepo with `@codefondh/tokens`, `@codefondh/react`, `@codefondh/ai`, `@codefondh/renderer`, `@codefondh/mcp`, and `@codefondh/website`.
- All 20 v1 components implemented with Motion, Radix UI primitives where appropriate, light/dark CSS variables, and reduced-motion support.
- 16 reusable motion preset definitions and 7 validated configuration presets.
- Canonical Zod v4 schemas + `z.toJSONSchema()` generation.
- Generated shadcn-compatible registry (`registry.json` + `registry/default/ui/*.json` + `effects/motion-hooks.json`).
- Official MCP TypeScript SDK server with all 7 tools over stdio and stateless Streamable HTTP.
- Public marketing homepage, metadata-driven Component Studio (`/components/:id`), safe `/preview` route, `/docs`, and `/mcp`.
- Vitest suite covering components, schemas, presets, MCP handlers, preview decoding, and registry output.

## Planned Next (Not Yet Implemented)

- Storybook workspace (`apps/storybook`) with interactive stories for all 20 components.
- Playwright browser end-to-end test suite (no browser binary installed in the current sandbox).
- Automated clean-project shadcn CLI install smoke test against a hosted HTTPS registry URL.
- Authentication / API key middleware for public multi-tenant MCP HTTP hosting.
- Additional block compositions and optional React Three Fiber scenes for complex 3D demos.
