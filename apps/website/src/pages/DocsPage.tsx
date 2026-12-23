import * as React from 'react';
import { DESIGN_GUIDELINES, PRESETS } from '@codefondh/ai';
import { Badge, Button } from '@codefondh/react';

interface DocsPageProps {
  onNavigate: (to: string) => void;
}

export const DocsPage: React.FC<DocsPageProps> = ({ onNavigate }) => {
  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-3 border-b border-[var(--cf-border)] pb-8">
        <Badge variant="soft" size="sm" className="w-fit">Documentation · v0.1.0</Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--cf-fg)]">
          Architecture & Design System
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cf-muted-fg)]">
          CodeFondh uses a single canonical schema source to power React components, studio property controls, JSON Schema exports, shadcn registry output, and MCP tools.
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-10">
        <section>
          <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Core Design Principles</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-[var(--cf-muted-fg)]">
            {DESIGN_GUIDELINES.principles.map((p) => (
              <li key={p} className="rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] px-4 py-2.5">
                {p}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Monorepo Packages</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              ['@codefondh/tokens', 'Color, spacing, typography, radius, shadow, and 16 motion presets + CSS variables.'],
              ['@codefondh/react', 'All 20 canonical React components, hooks, icon allowlist, and color sanitizer.'],
              ['@codefondh/ai', 'Zod runtime schemas, JSON Schema generation, metadata, 7 presets, and JSX codegen.'],
              ['@codefondh/renderer', 'Safe component map and URL payload encoder/decoder for /preview.'],
              ['@codefondh/mcp', 'Official MCP SDK server exposing 7 validated tools over stdio and Streamable HTTP.'],
              ['@codefondh/website', 'Public landing page, interactive Component Studio, /preview, /docs, and /mcp.'],
            ].map(([name, desc]) => (
              <div key={name} className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4">
                <code className="text-xs font-semibold text-[var(--cf-fg)]">{name}</code>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--cf-muted-fg)]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Built-in Configuration Presets</h2>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PRESETS.map((preset) => (
              <div key={preset.id} className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--cf-fg)]">{preset.name}</span>
                  <code className="text-[11px] text-[var(--cf-muted-fg)]">{preset.id}</code>
                </div>
                <p className="mt-1 text-xs text-[var(--cf-muted-fg)]">{preset.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Local Development Commands</h2>
          <pre className="mt-3 overflow-auto rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 font-mono text-xs leading-relaxed text-[var(--cf-fg)]">
{`pnpm install
pnpm build:registry    # Generate registry.json + registry/default/ui/*.json
pnpm validate          # Validate all 20 components, controls, presets & registry
pnpm typecheck         # Full workspace TypeScript verification
pnpm test              # Vitest suite (components, schemas, MCP, renderer, registry)
pnpm dev               # Start CodeFondh website & studio on localhost:5173
pnpm mcp:stdio         # Run local MCP server over stdio
pnpm mcp:http          # Run stateless Streamable HTTP MCP server on :3333/mcp`}
          </pre>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button onClick={() => onNavigate('/components')}>Open Studio</Button>
          <Button variant="outline" onClick={() => onNavigate('/mcp')}>MCP Guide</Button>
        </div>
      </div>
    </main>
  );
};
