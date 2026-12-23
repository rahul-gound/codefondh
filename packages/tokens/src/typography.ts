export const typography = {
  fontFamily: {
    sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  fontSize: {
    xs: { size: '0.75rem', lineHeight: '1rem', letterSpacing: '0.01em' },
    sm: { size: '0.8125rem', lineHeight: '1.25rem', letterSpacing: '0em' },
    base: { size: '0.875rem', lineHeight: '1.45rem', letterSpacing: '-0.006em' },
    md: { size: '1rem', lineHeight: '1.55rem', letterSpacing: '-0.011em' },
    lg: { size: '1.125rem', lineHeight: '1.65rem', letterSpacing: '-0.016em' },
    xl: { size: '1.375rem', lineHeight: '1.8rem', letterSpacing: '-0.022em' },
    '2xl': { size: '1.75rem', lineHeight: '2.1rem', letterSpacing: '-0.028em' },
    '3xl': { size: '2.5rem', lineHeight: '1.08', letterSpacing: '-0.036em' },
    '4xl': { size: '3.5rem', lineHeight: '1.03', letterSpacing: '-0.042em' },
    '5xl': { size: '4.25rem', lineHeight: '1.0', letterSpacing: '-0.045em' },
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;
