# AI Guidelines

CodeFondh metadata in `packages/ai/src/metadata/index.ts` and Zod schemas in `packages/ai/src/schemas/index.ts` are the single machine-readable contract consumed by the Studio inspector and MCP server.

## Rules for AI Agents

1. **Discover first**: Call `search_components` before inventing component names.
2. **Inspect schema**: Call `get_component` to read exact supported properties, defaults, constraints, and accessibility rules.
3. **Validate always**: Call `configure_component` before emitting JSX. Never ignore `unsupportedProps` — retrieve source with `get_component_source` if a custom source-level edit is required.
4. **Preview safely**: Use `preview_component_config` to produce a validated `/preview?data=...` link. Never inject executable JavaScript or arbitrary CSS strings.
5. **Respect the boundary**: MCP returns metadata, validated configs, examples, and registry info. The coding agent performs the actual installation and file edits in the local project.
