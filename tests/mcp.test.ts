import { describe, it, expect } from 'vitest';
import {
  configureComponentHandler,
  getComponentExamplesHandler,
  getComponentHandler,
  getComponentSourceHandler,
  getDesignGuidelinesHandler,
  previewComponentConfigHandler,
  searchComponentsHandler,
} from '@codefondh/mcp';
import { decodePreviewConfig } from '@codefondh/renderer';
import { onRequest as mcpOnRequest } from '../functions/api/mcp';
import { onRequestGet as healthOnRequestGet } from '../functions/api/health';

describe('CodeFondh MCP Tool Handlers (7 tools)', () => {
  it('1. search_components filters by keyword, category, and 3D support', () => {
    const all = searchComponentsHandler({});
    expect(all.total).toBe(40);
    const threeD = searchComponentsHandler({ supports3D: true });
    expect(threeD.results.map((r) => r.id)).toContain('tilt-card');
    const mag = searchComponentsHandler({ animation: 'magnetic' });
    expect(mag.results.map((r) => r.id)).toContain('button');
    const dataCat = searchComponentsHandler({ category: 'Data & Analytics' });
    expect(dataCat.results.map((r) => r.id)).toContain('data-table');
    expect(dataCat.results.map((r) => r.id)).toContain('metric-card');
    expect(dataCat.results.map((r) => r.id)).toContain('sparkline-chart');
  });

  it('2. get_component returns full schema & rejects unknown IDs', () => {
    const ok = getComponentHandler({ componentId: 'tilt-card' });
    expect(ok.error).toBe(false);
    expect(ok.component?.jsonSchema).toBeDefined();
    const bad = getComponentHandler({ componentId: 'non-existent' });
    expect(bad.error).toBe(true);
  });

  it('3. configure_component validates config and flags unsupported keys', () => {
    const valid = configureComponentHandler({
      componentId: 'button',
      config: { variant: 'gradient', shape: 'squircle', interaction: 'magnetic' },
    }) as any;
    expect(valid.valid).toBe(true);
    expect(valid.jsx).toContain('variant="gradient"');

    const invalid = configureComponentHandler({
      componentId: 'button',
      config: { fakeProp: true },
    }) as any;
    expect(invalid.valid).toBe(false);
    expect(invalid.unsupportedProps).toContain('fakeProp');
  });

  it('4. preview_component_config generates a URL that decodes safely', () => {
    const preview = previewComponentConfigHandler({
      componentId: 'card',
      config: { variant: 'glass', spotlight: true },
      theme: 'dark',
      siteUrl: 'http://localhost:5173',
    });
    expect(preview.valid).toBe(true);
    expect(preview.previewUrl).toContain('/preview?data=');
    const url = new URL(preview.previewUrl!);
    const decoded = decodePreviewConfig(url.searchParams.get('data')!);
    expect(decoded.valid).toBe(true);
    expect(decoded.componentId).toBe('card');
    expect(decoded.config?.variant).toBe('glass');
  });

  it('5. get_component_source returns real canonical source paths', () => {
    const res = getComponentSourceHandler({ componentId: 'button' });
    expect(res.error).toBe(false);
    expect(res.sourcePath).toBe('packages/react/src/components/Button.tsx');
    expect(res.sourceExists).toBe(true);
    const dt = getComponentSourceHandler({ componentId: 'data-table' });
    expect(dt.error).toBe(false);
    expect(dt.sourcePath).toBe('packages/react/src/components/DataTable.tsx');
    expect(dt.sourceExists).toBe(true);
  });

  it('6. get_component_examples returns valid examples', () => {
    const res = getComponentExamplesHandler({ componentId: 'button' });
    expect(res.error).toBe(false);
    expect(res.examples!.length).toBeGreaterThan(0);
  });

  it('7. get_design_guidelines returns boundary notes and presets', () => {
    const res = getDesignGuidelinesHandler({ topic: 'all' });
    expect(res.version).toBe('0.1.0');
    expect((res as any).boundary).toContain('does not remotely modify');
  });
});

describe('Cloudflare Pages Functions (/api/health & /api/mcp)', () => {
  it('returns ok from /api/health', async () => {
    const res = await healthOnRequestGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.endpoint).toBe('/api/mcp');
  });

  it('handles CORS preflight OPTIONS and browser GET on /api/mcp', async () => {
    const optionsRes = await mcpOnRequest({
      request: new Request('https://codefondh.pages.dev/api/mcp', { method: 'OPTIONS' }),
      env: {},
    });
    expect(optionsRes.status).toBe(204);
    expect(optionsRes.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const getRes = await mcpOnRequest({
      request: new Request('https://codefondh.pages.dev/api/mcp', {
        method: 'GET',
        headers: { Accept: 'text/html' },
      }),
      env: {},
    });
    expect(getRes.status).toBe(200);
    const info = await getRes.json();
    expect(info.endpoint).toBe('https://codefondh.pages.dev/api/mcp');
    expect(info.docs).toBe('https://codefondh.pages.dev/mcp');
  });

  it('handles Streamable HTTP tool call using ASSETS binding without fs', async () => {
    const mockAsset = { name: 'button', title: 'Button' };
    const req = new Request('https://codefondh.pages.dev/api/mcp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'get_component_source',
          arguments: { componentId: 'button' },
        },
      }),
    });

    const res = await mcpOnRequest({
      request: req,
      env: {
        ASSETS: {
          fetch: async () =>
            new Response(JSON.stringify(mockAsset), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            }),
        },
      },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    const text = await res.text();
    const dataLine = text.split('\n').find((line) => line.startsWith('data: '));
    expect(dataLine).toBeDefined();
    const rpc = JSON.parse(dataLine!.slice('data: '.length));
    const payload = JSON.parse(rpc.result.content[0].text);
    expect(payload.error).toBe(false);
    expect(payload.sourcePath).toBe('packages/react/src/components/Button.tsx');
    expect(payload.sourceExists).toBe(true);
    expect(payload.registryItem).toEqual(mockAsset);
  });
});
