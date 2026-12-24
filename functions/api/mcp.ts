import { handleMcpWebRequest } from '../../packages/mcp/src/web';

interface AssetsBinding {
  fetch: (input: RequestInfo | URL) => Promise<Response>;
}

interface Env {
  ASSETS?: AssetsBinding;
  CODEFONDH_SITE_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const requestOrigin = new URL(request.url).origin;

  return handleMcpWebRequest(request, {
    siteUrl: env.CODEFONDH_SITE_URL || requestOrigin,
    loadComponentSource: async ({ registryName }) => {
      if (!env.ASSETS) {
        return { sourceExists: false, registryItem: null };
      }
      const assetUrl = new URL(`/r/${registryName}.json`, requestOrigin);
      const res = await env.ASSETS.fetch(new Request(assetUrl.toString()));
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        return { sourceExists: false, registryItem: null };
      }
      const registryItem = (await res.json()) as Record<string, unknown>;
      return { sourceExists: true, registryItem };
    },
  });
}
