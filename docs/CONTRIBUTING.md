# Contributing

1. Clone `https://github.com/rahul-gound/codefondh.git`.
2. Run `pnpm install`.
3. Make changes following `docs/COMPONENT_GUIDELINES.md` and `docs/ACCESSIBILITY.md`.
4. Run the full verification pipeline:

```bash
pnpm build:registry
pnpm validate
pnpm typecheck
pnpm test
pnpm build
```

5. Do not manually edit generated files under `registry/default/` or root `registry.json` — regenerate them with `pnpm build:registry`.
