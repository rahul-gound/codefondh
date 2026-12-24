import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { DESIGN_GUIDELINES } from '@codefondh/ai';
import { Badge, Button } from '@codefondh/react';

interface McpPageProps {
  onNavigate: (to: string) => void;
}

const TOOLS = [
  {
    name: 'search_components',
    input: '{ query?, category?, animation?, supports3D? }',
    desc: 'Search the 40 CodeFondh components by name, keyword, category, motion preset, or 3D support.',
  },
  {
    name: 'get_component',
    input: '{ componentId }',
    desc: 'Retrieve full metadata, Zod-derived JSON Schema, defaults, controls, presets, and accessibility notes.',
  },
  {
    name: 'configure_component',
    input: '{ componentId, config }',
    desc: 'Strictly validate props against canonical Zod schema. Unsupported props are explicitly flagged rather than silently dropped.',
  },
  {
    name: 'preview_component_config',
    input: '{ componentId, config?, theme?, siteUrl? }',
    desc: 'Generate a safe, base64url-encoded /preview URL rendered directly by the CodeFondh website.',
  },
  {
    name: 'get_component_source',
    input: '{ componentId }',
    desc: 'Return exact canonical source path, registry JSON file, dependencies, and install instructions.',
  },
  {
    name: 'get_component_examples',
    input: '{ componentId, useCase? }',
    desc: 'Return compiling React/TypeScript usage examples matching the live component API.',
  },
  {
    name: 'get_design_guidelines',
    input: '{ topic? }',
    desc: 'Return design, accessibility, responsive, composition, and MCP architecture boundary guidelines.',
  },
];

export const McpPage: React.FC<McpPageProps> = ({ onNavigate }) => {
  const [copied, setCopied] = React.useState(false);

  const stdioConfig = JSON.stringify(
    {
      mcpServers: {
        codefondh: {
          command: 'pnpm',
          args: ['--dir', '/path/to/codefondh', 'mcp:stdio'],
        },
      },
    },
    null,
    2,
  );

  const copy = () => {
    navigator.clipboard?.writeText(stdioConfig);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-3 border-b border-[var(--cf-border)] pb-8">
        <Badge variant="dot" dotColor="#2563EB" size="sm" className="w-fit">
          Official @modelcontextprotocol/sdk · stdio + Streamable HTTP
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--cf-fg)]">
          CodeFondh MCP Server
        </h1>
        <p className="text-sm leading-relaxed text-[var(--cf-muted-fg)]">
          {DESIGN_GUIDELINES.boundary}
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Implemented Tools (7)</h2>
        <div className="mt-4 flex flex-col gap-3">
          {TOOLS.map((t) => (
            <div key={t.name} className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="text-sm font-semibold text-[var(--cf-fg)]">{t.name}</code>
                <code className="rounded bg-[var(--cf-surface-muted)] px-2 py-0.5 text-[11px] text-[var(--cf-muted-fg)]">
                  {t.input}
                </code>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--cf-muted-fg)]">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Local Client Configuration (stdio)</h2>
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] px-3 text-xs font-medium text-[var(--cf-fg)] cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--cf-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
        </div>
        <pre className="mt-3 overflow-auto rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 font-mono text-xs leading-relaxed text-[var(--cf-fg)]">
          {stdioConfig}
        </pre>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[var(--cf-fg)]">Remote Stateless Streamable HTTP</h2>
        <pre className="mt-3 overflow-auto rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 font-mono text-xs leading-relaxed text-[var(--cf-fg)]">
{`# Cloudflare Pages Functions (production)
# Health check: GET  /api/health
# MCP endpoint: POST /api/mcp

# Local Node server
PORT=3333 CODEFONDH_SITE_URL=http://localhost:5173 pnpm mcp:http
# Health check: GET  http://localhost:3333/health
# MCP endpoint: POST http://localhost:3333/mcp`}
        </pre>
      </section>

      <div className="mt-10 flex gap-3">
        <Button onClick={() => onNavigate('/components')}>Try Component Studio</Button>
        <Button variant="outline" onClick={() => onNavigate('/docs')}>Read Docs</Button>
      </div>
    </main>
  );
};
