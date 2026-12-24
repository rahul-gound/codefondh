import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  COMPONENT_METADATA,
  COMPONENT_METADATA_BY_ID,
  DESIGN_GUIDELINES,
  componentIdSchema,
} from '@codefondh/ai';
import {
  MCP_VERSION,
  buildComponentSourceResponse,
  configureComponentHandler,
  getComponentExamplesHandler,
  getComponentHandler,
  getDesignGuidelinesHandler,
  previewComponentConfigHandler,
  searchComponentsHandler,
  type McpServerOptions,
} from './tools/core';

export function createCodeFondhMcpServer(options: McpServerOptions = {}): McpServer {
  const server = new McpServer({
    name: 'codefondh',
    version: MCP_VERSION,
  });

  server.registerTool(
    'search_components',
    {
      title: 'Search CodeFondh Components',
      description: 'Search the CodeFondh component catalogue (40 components) by keyword, category, animation preset, or 3D support.',
      inputSchema: {
        query: z.string().optional().describe('Search keyword matching name, purpose, style, or effect.'),
        category: z.string().optional().describe('Category filter: Foundation, Form, Feedback, Overlay, Navigation, Data & Analytics, Layout, or Visual & 3D.'),
        animation: z.string().optional().describe('Animation preset filter (e.g. magnetic, spring, tilt, shimmer).'),
        supports3D: z.boolean().optional().describe('Filter to components with CSS 3D support.'),
      },
    },
    async (args) => {
      const result = searchComponentsHandler(args);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    },
  );

  server.registerTool(
    'get_component',
    {
      title: 'Get CodeFondh Component Metadata',
      description: 'Retrieve full metadata, Zod-derived JSON Schema, defaults, controls, accessibility notes, and presets for a component ID.',
      inputSchema: {
        componentId: z.string().describe('Stable component ID (e.g. button, card, tilt-card, input).'),
      },
    },
    async (args) => {
      const result = getComponentHandler(args);
      return {
        isError: result.error,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.registerTool(
    'configure_component',
    {
      title: 'Validate & Configure Component',
      description: 'Validate requested props against canonical Zod schema, returning errors for unsupported props, normalized config, JSX, and install info.',
      inputSchema: {
        componentId: z.string().describe('Stable component ID.'),
        config: z.record(z.string(), z.unknown()).describe('Key-value configuration object to validate.'),
      },
    },
    async (args) => {
      const result = configureComponentHandler(args);
      return {
        isError: !result.valid,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.registerTool(
    'preview_component_config',
    {
      title: 'Generate Preview URL',
      description: 'Validate a configuration and return a safe shareable /preview URL rendered by the CodeFondh website.',
      inputSchema: {
        componentId: z.string().describe('Stable component ID.'),
        config: z.record(z.string(), z.unknown()).optional().describe('Optional configuration overrides.'),
        theme: z.enum(['light', 'dark']).optional().describe('Initial preview theme.'),
        siteUrl: z.string().url().optional().describe('Optional base URL for the CodeFondh website.'),
      },
    },
    async (args) => {
      const result = previewComponentConfigHandler(args, options.siteUrl);
      return {
        isError: !result.valid,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_component_source',
    {
      title: 'Get Component Registry Source',
      description: 'Return exact registry item metadata, source file path, dependencies, and install instructions for a component.',
      inputSchema: {
        componentId: z.string().describe('Stable component ID.'),
      },
    },
    async (args) => {
      const parsedId = componentIdSchema.safeParse(args.componentId);
      if (!parsedId.success) {
        const result = {
          error: true,
          version: MCP_VERSION,
          message: `Unknown component ID "${args.componentId}".`,
        };
        return {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }
      const meta = COMPONENT_METADATA_BY_ID[parsedId.data];
      const source = options.loadComponentSource
        ? await options.loadComponentSource({
            id: parsedId.data,
            registryName: meta.registryName,
            sourcePath: meta.sourcePath,
          })
        : { sourceExists: false, registryItem: null };
      const result = buildComponentSourceResponse(parsedId.data, source);
      return {
        isError: result.error,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_component_examples',
    {
      title: 'Get Component Examples',
      description: 'Return valid React/TypeScript usage examples for a CodeFondh component.',
      inputSchema: {
        componentId: z.string().describe('Stable component ID.'),
        useCase: z.string().optional().describe('Optional use case filter.'),
      },
    },
    async (args) => {
      const result = getComponentExamplesHandler(args);
      return {
        isError: result.error,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_design_guidelines',
    {
      title: 'Get CodeFondh Design Guidelines',
      description: 'Return concise design, accessibility, responsive, composition, and MCP boundary guidelines.',
      inputSchema: {
        topic: z.string().optional().describe('Optional topic: all, accessibility, responsive, or composition.'),
      },
    },
    async (args) => {
      const result = getDesignGuidelinesHandler(args);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    },
  );

  server.registerResource(
    'catalogue',
    'codefondh://catalogue',
    {
      title: 'CodeFondh Component Catalogue',
      description: 'Summary list of all 40 CodeFondh components.',
      mimeType: 'application/json',
    },
    async () => ({
      contents: [
        {
          uri: 'codefondh://catalogue',
          mimeType: 'application/json',
          text: JSON.stringify(
            COMPONENT_METADATA.map((c) => ({
              id: c.id,
              name: c.displayName,
              category: c.category,
              purpose: c.purpose,
            })),
            null,
            2,
          ),
        },
      ],
    }),
  );

  server.registerResource(
    'guidelines',
    'codefondh://guidelines',
    {
      title: 'CodeFondh Design Guidelines',
      description: 'Design, accessibility, and MCP boundary rules.',
      mimeType: 'application/json',
    },
    async () => ({
      contents: [
        {
          uri: 'codefondh://guidelines',
          mimeType: 'application/json',
          text: JSON.stringify(DESIGN_GUIDELINES, null, 2),
        },
      ],
    }),
  );

  server.registerPrompt(
    'design_with_codefondh',
    {
      title: 'Design UI with CodeFondh',
      description: 'Guides an AI agent through discovering, validating, previewing, and installing CodeFondh components.',
      argsSchema: {
        goal: z.string().describe('UI goal you want to design with CodeFondh components.'),
      },
    },
    async ({ goal }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Use CodeFondh MCP tools to plan and configure UI components for: "${goal}".\n1. Call search_components.\n2. Call get_component for each match.\n3. Validate configurations with configure_component.\n4. Return preview_component_config URLs and exact source install metadata via get_component_source.`,
          },
        },
      ],
    }),
  );

  return server;
}
