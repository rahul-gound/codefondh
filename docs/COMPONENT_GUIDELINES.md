# Component Guidelines

All v1 components live canonically inside `packages/react/src/components/`.

## Adding or Updating a Component

1. Create the component in `packages/react/src/components/<Name>.tsx` using tokens (`--cf-*`) and `sanitizeColor` / `resolveRadius` / `resolveShadow`.
2. Export it from `packages/react/src/index.ts`.
3. Add its strict Zod schema (`configSchemas`), metadata, controls, defaults, and examples to `packages/ai/src/`.
4. Register its safe renderer in `packages/renderer/src/component-map.tsx`.
5. Run `pnpm build:registry && pnpm validate && pnpm typecheck && pnpm test`.
6. Verify visually in both light and dark modes inside `/components/<id>` across desktop, tablet, and mobile viewports.
