# Design System

CodeFondh uses CSS variables in `packages/tokens/src/tokens.css` as the runtime source of truth for both light (`[data-theme="light"]`) and dark (`.dark` / `[data-theme="dark"]`) themes.

## Semantic Color Tokens

- Canvas & surfaces: `--cf-bg`, `--cf-fg`, `--cf-surface`, `--cf-surface-elevated`, `--cf-surface-muted`, `--cf-card`, `--cf-popover`.
- Brand & status: `--cf-primary`, `--cf-secondary`, `--cf-accent` (cobalt `#2563EB` light / `#3B82F6` dark), `--cf-destructive`, `--cf-success`, `--cf-warning`.
- Borders & focus: `--cf-border`, `--cf-border-strong`, `--cf-input`, `--cf-ring`.

## Typography

- UI font: `Inter` with system UI fallbacks.
- Code/data font: `JetBrains Mono` with system monospace fallbacks.

## Geometry & Elevation

- Shapes: `none` (`0px`), `square` (`2px`), `rounded` (`10px`), `squircle` (`18px`), `pill` / `circle` (`9999px`), and bounded `custom`.
- Shadows: `none`, `subtle`, `soft`, `medium`, `elevated`, and `glow`.

## Motion Presets (16)

`none`, `fade`, `scale`, `slide`, `spring`, `bounce`, `press`, `ripple`, `magnetic`, `tilt`, `flip`, `shimmer`, `glow`, `spotlight`, `parallax`, `morph`.

Every preset prioritizes compositor-friendly `transform` and `opacity` properties and honors `prefers-reduced-motion`.
