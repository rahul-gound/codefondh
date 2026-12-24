import {
  COMPONENT_METADATA,
  COMPONENT_METADATA_BY_ID,
  DESIGN_GUIDELINES,
  PRESETS,
  componentIdSchema,
  getJsonSchemaForComponent,
  validateComponentConfig,
  type ComponentId,
} from '@codefondh/ai';

export const MCP_VERSION = '0.1.0';

export interface ComponentSourceOptions {
  sourceExists?: boolean;
  registryItem?: Record<string, unknown> | null;
}

export interface McpServerOptions {
  siteUrl?: string;
  loadComponentSource?: (meta: {
    id: ComponentId;
    registryName: string;
    sourcePath: string;
  }) => Promise<ComponentSourceOptions> | ComponentSourceOptions;
}

export function resolveDefaultSiteUrl(siteUrl?: string): string {
  if (siteUrl) return siteUrl;
  if (typeof process !== 'undefined' && process.env?.CODEFONDH_SITE_URL) {
    return process.env.CODEFONDH_SITE_URL;
  }
  return 'http://localhost:5173';
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function searchComponentsHandler(args: {
  query?: string;
  category?: string;
  animation?: string;
  supports3D?: boolean;
}) {
  const q = args.query?.trim().toLowerCase() ?? '';
  const cat = args.category?.trim().toLowerCase() ?? '';
  const anim = args.animation?.trim().toLowerCase() ?? '';

  const matches = COMPONENT_METADATA.filter((item) => {
    if (cat && cat !== 'all' && item.category.toLowerCase() !== cat) return false;
    if (typeof args.supports3D === 'boolean' && item.supports3D !== args.supports3D) return false;
    if (anim && !item.supportedAnimations.some((a) => a.toLowerCase() === anim)) return false;
    if (!q) return true;
    const haystack = [
      item.id,
      item.name,
      item.category,
      item.purpose,
      item.description,
      ...item.keywords,
      ...item.variants,
      ...item.supportedAnimations,
    ]
      .join(' ')
      .toLowerCase();
    return q.split(/\s+/).every((token) => haystack.includes(token));
  });

  return {
    version: MCP_VERSION,
    total: matches.length,
    results: matches.map((m) => ({
      id: m.id,
      name: m.displayName,
      category: m.category,
      purpose: m.purpose,
      variants: m.variants,
      supportedAnimations: m.supportedAnimations,
      supports3D: m.supports3D,
      installCommand: m.installCommand,
    })),
  };
}

export function getComponentHandler(args: { componentId: string }) {
  const parsedId = componentIdSchema.safeParse(args.componentId);
  if (!parsedId.success) {
    return {
      error: true,
      version: MCP_VERSION,
      message: `Unknown component ID "${args.componentId}". Use search_components to discover valid IDs.`,
      availableIds: COMPONENT_METADATA.map((c) => c.id),
    };
  }
  const meta = COMPONENT_METADATA_BY_ID[parsedId.data];
  return {
    error: false,
    version: MCP_VERSION,
    component: {
      ...meta,
      jsonSchema: getJsonSchemaForComponent(parsedId.data),
      availablePresets: PRESETS.filter((p) => Boolean(p.overrides[parsedId.data])).map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
      })),
    },
  };
}

export function configureComponentHandler(args: {
  componentId: string;
  config: Record<string, unknown>;
}) {
  const parsedId = componentIdSchema.safeParse(args.componentId);
  if (!parsedId.success) {
    return {
      valid: false,
      version: MCP_VERSION,
      message: `Unknown component ID "${args.componentId}".`,
      availableIds: COMPONENT_METADATA.map((c) => c.id),
    };
  }
  const result = validateComponentConfig(parsedId.data, args.config);
  return {
    version: MCP_VERSION,
    ...result,
    boundaryNote: DESIGN_GUIDELINES.boundary,
  };
}

export function previewComponentConfigHandler(
  args: {
    componentId: string;
    config?: Record<string, unknown>;
    theme?: 'light' | 'dark';
    siteUrl?: string;
  },
  defaultSiteUrl?: string,
) {
  const parsedId = componentIdSchema.safeParse(args.componentId);
  if (!parsedId.success) {
    return {
      valid: false,
      version: MCP_VERSION,
      message: `Unknown component ID "${args.componentId}".`,
    };
  }
  const validation = validateComponentConfig(parsedId.data, args.config ?? {});
  if (!validation.valid) {
    return {
      valid: false,
      version: MCP_VERSION,
      errors: validation.errors,
      unsupportedProps: validation.unsupportedProps,
      message: 'Fix configuration errors before generating a preview URL.',
    };
  }
  const baseUrl = resolveDefaultSiteUrl(args.siteUrl || defaultSiteUrl).replace(/\/$/, '');
  const encoded = toBase64Url(
    JSON.stringify({ id: parsedId.data, config: validation.normalizedConfig }),
  );
  const themeParam = args.theme ? `&theme=${args.theme}` : '';
  return {
    valid: true,
    version: MCP_VERSION,
    componentId: parsedId.data,
    previewUrl: `${baseUrl}/preview?data=${encoded}${themeParam}`,
    normalizedConfig: validation.normalizedConfig,
    note: 'Open previewUrl in a browser running the CodeFondh website to inspect this exact validated configuration.',
  };
}

export function buildComponentSourceResponse(
  componentId: ComponentId,
  options: ComponentSourceOptions = {},
) {
  const meta = COMPONENT_METADATA_BY_ID[componentId];
  return {
    error: false as const,
    version: MCP_VERSION,
    componentId,
    registryName: `@codefondh/${meta.registryName}`,
    sourcePath: meta.sourcePath,
    sourceExists: options.sourceExists ?? false,
    dependencies: meta.dependencies,
    registryDependencies: meta.registryDependencies,
    installCommand: meta.installCommand,
    directRegistryFile: `registry/default/ui/${meta.registryName}.json`,
    registryItem: options.registryItem ?? null,
    boundaryNote:
      'Retrieve this source metadata and have your coding agent install or write the component files inside the target project.',
  };
}

export function getComponentExamplesHandler(args: {
  componentId: string;
  useCase?: string;
}) {
  const parsedId = componentIdSchema.safeParse(args.componentId);
  if (!parsedId.success) {
    return {
      error: true,
      version: MCP_VERSION,
      message: `Unknown component ID "${args.componentId}".`,
    };
  }
  const meta = COMPONENT_METADATA_BY_ID[parsedId.data];
  const q = args.useCase?.trim().toLowerCase() ?? '';
  const examples = q
    ? meta.examples.filter(
        (ex) =>
          ex.title.toLowerCase().includes(q) || ex.useCase.toLowerCase().includes(q),
      )
    : meta.examples;

  return {
    error: false,
    version: MCP_VERSION,
    componentId: parsedId.data as ComponentId,
    examples: examples.length > 0 ? examples : meta.examples,
    relatedComponents: meta.relatedComponents,
  };
}

export function getDesignGuidelinesHandler(args?: { topic?: string }) {
  const topic = args?.topic?.trim().toLowerCase();
  if (topic === 'accessibility') {
    return { version: MCP_VERSION, topic, principles: DESIGN_GUIDELINES.principles, boundary: DESIGN_GUIDELINES.boundary };
  }
  if (topic === 'responsive') {
    return { version: MCP_VERSION, topic, responsiveRules: DESIGN_GUIDELINES.responsiveRules };
  }
  if (topic === 'composition') {
    return { version: MCP_VERSION, topic, compositionRules: DESIGN_GUIDELINES.compositionRules };
  }
  return {
    ...DESIGN_GUIDELINES,
    version: MCP_VERSION,
    topic: topic || 'all',
    presets: PRESETS.map((p) => ({ id: p.id, name: p.name, description: p.description })),
  };
}
