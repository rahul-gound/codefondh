# Architecture

CodeFondh is a pnpm monorepo designed around a **single canonical source of truth** so React components, Studio controls, JSON Schemas, shadcn registry entries, and MCP validation never drift apart.

## Packages

| Package | Responsibility |
| --- | --- |
| `@codefondh/tokens` | Design tokens (colors, spacing, typography, radius, shadows, 20 motion presets) and runtime CSS variables (`tokens.css`). |
| `@codefondh/react` | Canonical source for all 40 React components (20 foundation + 20 merchant/SaaS), motion hooks (`useReducedMotion`, `useRipple`, `useMagnetic`), icon allowlist, color/URL sanitizers, and surface helpers. |
| `@codefondh/ai` | Canonical Zod v4 schemas, `z.toJSONSchema()` generator, component metadata, 7 presets, JSX generator, and design guidelines. |
| `@codefondh/renderer` | Safe component render map (`RenderNode`) and base64url `/preview` payload encoder/decoder with strict Zod validation. |
| `@codefondh/mcp` | Official `@modelcontextprotocol/sdk` server exposing 7 tools, 2 resources, and 1 prompt over stdio and stateless Streamable HTTP. |
| `@codefondh/website` | Unified Vite + React + Tailwind v4 app hosting `/`, `/components`, `/components/:id`, `/preview`, `/docs`, and `/mcp`. |

## Architectural Decisions

- **Unified Website + Studio (`apps/website`)**: Serving the marketing site, Component Studio, and `/preview` route from a single Vite app eliminates cross-origin friction and keeps preview links from MCP working out of the box.
- **No Database in v1**: Component metadata, schemas, and registry artifacts are version-controlled JSON/TypeScript files. Studio preferences persist in browser `localStorage`.
- **No Three.js for Card Tilt**: `TiltCard` uses pure CSS 3D perspective + Motion springs, keeping initial bundle size lightweight while delivering smooth 60fps pointer interaction.
- **Stateless MCP Transport**: `packages/mcp/src/http.ts` uses `WebStandardStreamableHTTPServerTransport` with `sessionIdGenerator: undefined`, rate limiting, and zero filesystem writes.
- **No Duplicate Research Report in Repo**: During the extension from 20 to 40 components, no separate deep-research report file existed in the repository; selections and APIs were validated directly against CodeFondh's existing architecture and standard WAI-ARIA APG / Radix UI / shadcn/ui conventions.
