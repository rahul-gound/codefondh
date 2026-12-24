import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COMPONENT_METADATA_BY_ID,
  componentIdSchema,
  type ComponentId,
} from '@codefondh/ai';
import {
  MCP_VERSION,
  type ComponentSourceOptions,
} from './core';

export {
  MCP_VERSION,
  buildComponentSourceResponse,
  configureComponentHandler,
  getComponentExamplesHandler,
  getComponentHandler,
  getDesignGuidelinesHandler,
  previewComponentConfigHandler,
  resolveDefaultSiteUrl,
  searchComponentsHandler,
  type ComponentSourceOptions,
  type McpServerOptions,
} from './core';

function getRepoRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, '..', '..', '..', '..');
}

export function loadNodeComponentSource(meta: {
  id: ComponentId;
  registryName: string;
  sourcePath: string;
}): ComponentSourceOptions {
  const root = getRepoRoot();
  const absSource = path.resolve(root, meta.sourcePath);
  const registryItemPath = path.resolve(root, 'registry/default/ui', `${meta.registryName}.json`);

  let registryItem: Record<string, unknown> | null = null;
  if (fs.existsSync(registryItemPath)) {
    registryItem = JSON.parse(fs.readFileSync(registryItemPath, 'utf8'));
  }

  return {
    sourceExists: fs.existsSync(absSource),
    registryItem,
  };
}

export function getComponentSourceHandler(args: { componentId: string }) {
  const parsedId = componentIdSchema.safeParse(args.componentId);
  if (!parsedId.success) {
    return {
      error: true,
      version: MCP_VERSION,
      message: `Unknown component ID "${args.componentId}".`,
    };
  }
  const meta = COMPONENT_METADATA_BY_ID[parsedId.data];
  const source = loadNodeComponentSource({
    id: parsedId.data,
    registryName: meta.registryName,
    sourcePath: meta.sourcePath,
  });
  return {
    error: false,
    version: MCP_VERSION,
    componentId: parsedId.data,
    registryName: `@codefondh/${meta.registryName}`,
    sourcePath: meta.sourcePath,
    sourceExists: source.sourceExists ?? false,
    dependencies: meta.dependencies,
    registryDependencies: meta.registryDependencies,
    installCommand: meta.installCommand,
    directRegistryFile: `registry/default/ui/${meta.registryName}.json`,
    registryItem: source.registryItem ?? null,
    boundaryNote:
      'Retrieve this source metadata and have your coding agent install or write the component files inside the target project.',
  };
}
