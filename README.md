# CodeFondh

An AI-native React component ecosystem combining polished, accessible UI components, Motion-powered micro-interactions, CSS 3D depth, canonical Zod schemas, a shadcn-compatible registry, an interactive Component Studio, and a real MCP server.

## Monorepo Layoutssssssss

- `apps/website` — Public landing page (`/`), interactive Component Studio (`/components`, `/components/:id`), safe preview route (`/preview`), docs (`/docs`), and MCP guide (`/mcp`).
- `packages/tokens` — Runtime CSS variables and TypeScript design tokens (colors, spacing, typography, radius, shadows, and 20 animation presets).
- `packages/react` — All 40 canonical React components (20 foundation primitives + 20 merchant/SaaS workflow components), hooks (`useReducedMotion`, `useRipple`, `useMagnetic`), icon allowlist, color sanitizer, and surface/URL helpers.
- `packages/ai` — Canonical Zod runtime schemas, JSON Schema generation (`z.toJSONSchema`), metadata, 7 presets, JSX codegen, and design guidelines.
- `packages/renderer` — Safe component render map and base64url preview payload codec.
- `packages/mcp` — Official `@modelcontextprotocol/sdk` server exposing 7 validated tools over stdio and stateless Streamable HTTP.
- `registry/default` — Generated shadcn-compatible registry items (all 40 components + `utils` + `motion-hooks`).
- `scripts/` — `build-registry.ts`, `validate-registry.ts`, and `validate-components.ts`.
- `docs/` — Architecture, design system, AI, component, accessibility, MCP, contributing, and roadmap guides.

## Quick Start

```bash
pnpm install
pnpm build:registry    # Generate registry.json and registry/default/*
pnpm validate          # Validate all 40 components, controls, presets & registry
pnpm typecheck         # Run strict TypeScript checking across workspace
pnpm test              # Run Vitest unit & integration suite
pnpm build             # Build registry + production website bundle
pnpm dev               # Start website & studio at http://localhost:5173
```

## Running the MCP Server

```bash
pnpm mcp:stdio         # Local stdio transport for MCP clients
pnpm mcp:http          # Stateless Streamable HTTP server at http://localhost:3333/mcp
```

## MCP Boundary Note

CodeFondh MCP provides component discovery, documentation, strict Zod validation, shareable `/preview` URLs, examples, and exact registry metadata. It does **not** remotely edit a user's local project files — the coding agent retrieves the info, installs the component source, and edits local files itself.
