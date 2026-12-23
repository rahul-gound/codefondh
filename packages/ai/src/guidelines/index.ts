export const DESIGN_GUIDELINES = {
  version: '0.1.0',
  principles: [
    'Use CSS variables from @codefondh/tokens as the runtime source of truth for light and dark themes.',
    'Prefer transform and opacity animations for compositor-friendly 60fps performance.',
    'Respect prefers-reduced-motion automatically and always offer a no-motion configuration.',
    'Use 3D tilt, glare, and parallax selectively — never apply 3D transforms to dense forms or data tables.',
    'Keep interactive elements keyboard-accessible with visible focus-visible rings.',
    'Never hide essential information behind hover-only tooltips.',
  ],
  boundary:
    'MCP exposes discovery, schemas, validated configuration, preview links, examples, and source metadata. It does not remotely modify local project files; the coding agent installs source and edits files itself.',
  responsiveRules: [
    'Verify every interactive component at mobile (390px), tablet (768px), and desktop (1280px).',
    'Disable pointer-tracking tilt and glare on touch pointers so page scrolling remains smooth.',
    'Use fluid max-width constraints on dialogs, toasts, and popovers.',
  ],
  compositionRules: [
    'Pair IconButton with Tooltip only as supplemental reinforcement; aria-label is always mandatory.',
    'Wrap multi-section interfaces in Card surfaces with consistent squircle or rounded tokens.',
    'Use Switch for immediate binary toggles and Checkbox for form submission choices.',
  ],
  colorTokens: {
    light: ['--cf-bg', '--cf-fg', '--cf-surface', '--cf-primary', '--cf-accent', '--cf-border'],
    dark: ['--cf-bg', '--cf-fg', '--cf-surface', '--cf-primary', '--cf-accent', '--cf-border'],
  },
} as const;
