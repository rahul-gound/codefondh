import type { ComponentId } from '../schemas/index';

export interface PresetDefinition {
  id:
    | 'apple-premium'
    | 'minimal'
    | 'modern-saas'
    | 'enterprise'
    | 'playful'
    | 'creative-motion'
    | '3d-interactive';
  name: string;
  description: string;
  overrides: Partial<Record<ComponentId, Record<string, unknown>>>;
}

export const PRESETS: PresetDefinition[] = [
  {
    id: 'apple-premium',
    name: 'Apple Premium',
    description: 'Generous squircle corners, quiet borders, crisp spring restraint, subtle depth.',
    overrides: {
      button: { variant: 'primary', shape: 'squircle', customRadius: 14, shadow: 'soft', interaction: 'press', springStiffness: 420, springDamping: 32 },
      'icon-button': { variant: 'secondary', shape: 'circle', shadow: 'subtle', interaction: 'scale' },
      input: { variant: 'filled', shape: 'squircle', customRadius: 12 },
      textarea: { shape: 'squircle', customRadius: 12, autoGrow: true },
      select: { shape: 'squircle', customRadius: 12 },
      checkbox: { shape: 'circle' },
      switch: { size: 'md', glow: false },
      badge: { variant: 'soft', shape: 'pill', pulse: false, shimmer: false },
      card: { variant: 'elevated', shape: 'squircle', customRadius: 20, shadow: 'medium', hoverLift: true, spotlight: false, tilt: false },
      'tilt-card': { perspective: 1200, maxTilt: 8, depth: 20, glare: true, glareOpacity: 0.16, shape: 'squircle', customRadius: 24, shadow: 'elevated' },
      tabs: { variant: 'segmented', size: 'md' },
      dialog: { shape: 'squircle', customRadius: 22, backdropBlur: 12, entrance: 'scale' },
      toast: { shape: 'squircle', customRadius: 16, entrance: 'slide' },
      'metric-card': { shape: 'squircle', customRadius: 20, shadow: 'soft' },
      'empty-state': { shape: 'squircle', customRadius: 20, surface: 'elevated' },
      'alert-banner': { shape: 'squircle', customRadius: 14 },
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Flat contrast, crisp hairlines, zero decorative glow or excessive motion.',
    overrides: {
      button: { variant: 'outline', shape: 'rounded', customRadius: 6, shadow: 'none', interaction: 'none' },
      'icon-button': { variant: 'outline', shape: 'square', shadow: 'none', interaction: 'none' },
      input: { variant: 'underlined', shape: 'none' },
      textarea: { shape: 'square', autoGrow: true },
      checkbox: { shape: 'square' },
      switch: { size: 'sm', glow: false },
      badge: { variant: 'outlined', shape: 'rounded', pulse: false, shimmer: false },
      card: { variant: 'bordered', shape: 'rounded', customRadius: 8, shadow: 'none', hoverLift: false, spotlight: false, tilt: false },
      'tilt-card': { maxTilt: 0, glare: false, parallax: false, shadow: 'none', shape: 'rounded' },
      tabs: { variant: 'underline', size: 'sm' },
      accordion: { bordered: false, iconStyle: 'plus', spacing: 0 },
      skeleton: { mode: 'static' },
    },
  },
  {
    id: 'modern-saas',
    name: 'Modern SaaS',
    description: 'Refined cobalt accents, balanced rounded geometry, responsive micro-feedback.',
    overrides: {
      button: { variant: 'gradient', shape: 'rounded', customRadius: 10, shadow: 'glow', interaction: 'hover-lift' },
      'icon-button': { variant: 'primary', shape: 'rounded', shadow: 'soft', interaction: 'scale' },
      input: { variant: 'outlined', shape: 'rounded', customRadius: 10 },
      badge: { variant: 'dot', shape: 'pill', pulse: true, dotColor: '#2563EB' },
      card: { variant: 'bordered', shape: 'rounded', customRadius: 14, shadow: 'soft', hoverLift: true, spotlight: true },
      'tilt-card': { perspective: 1000, maxTilt: 12, depth: 24, glare: true, glareOpacity: 0.22 },
      tabs: { variant: 'pill', size: 'md' },
      progress: { mode: 'linear', gradient: true },
      'metric-card': { shape: 'squircle', shadow: 'subtle', interactive: true },
      'sparkline-chart': { trend: 'positive', gradientFill: true, showMinMax: true },
      'filter-bar': { chipShape: 'pill', density: 'normal' },
    },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'High information density, predictable corners, strict zero-distraction stability.',
    overrides: {
      button: { variant: 'primary', size: 'sm', shape: 'rounded', customRadius: 6, shadow: 'none', interaction: 'press', fontWeight: 600 },
      'icon-button': { variant: 'outline', size: 'sm', shape: 'rounded', shadow: 'none', interaction: 'press' },
      input: { variant: 'outlined', size: 'sm', shape: 'rounded', customRadius: 6 },
      textarea: { shape: 'rounded', customRadius: 6, minHeight: 80 },
      select: { shape: 'rounded', customRadius: 6, itemSpacing: 2 },
      checkbox: { shape: 'square', size: 'sm' },
      switch: { size: 'sm', glow: false },
      badge: { variant: 'filled', size: 'sm', shape: 'rounded', pulse: false, shimmer: false },
      card: { variant: 'bordered', shape: 'rounded', customRadius: 8, shadow: 'subtle', padding: 16, hoverLift: false, spotlight: false },
      tabs: { variant: 'boxed', size: 'sm' },
      accordion: { bordered: true, iconStyle: 'chevron', spacing: 4 },
      dialog: { shape: 'rounded', customRadius: 8, backdropBlur: 2, entrance: 'fade' },
      progress: { mode: 'segmented', segments: 8, gradient: false },
      'data-table': { density: 'compact', stickyHeader: true, bordered: true, shape: 'rounded', customRadius: 6 },
      'filter-bar': { density: 'compact', chipShape: 'rounded', customRadius: 6 },
      pagination: { shape: 'rounded', customRadius: 6, buttonSize: 30 },
      'metric-card': { variant: 'compact', shape: 'rounded', customRadius: 8, shadow: 'none' },
      'alert-banner': { density: 'compact', shape: 'rounded', customRadius: 6 },
    },
  },
  {
    id: 'playful',
    name: 'Playful',
    description: 'Full pill geometry, bouncy spring response, expressive hover micro-interactions.',
    overrides: {
      button: { variant: 'gradient', shape: 'pill', shadow: 'soft', interaction: 'spring', springStiffness: 420, springDamping: 16 },
      'icon-button': { variant: 'primary', shape: 'circle', shadow: 'soft', interaction: 'bounce' },
      input: { variant: 'filled', shape: 'pill' },
      checkbox: { shape: 'circle', size: 'lg' },
      switch: { size: 'lg', glow: true },
      badge: { variant: 'gradient', shape: 'pill', shimmer: true },
      avatar: { shape: 'squircle', hoverLift: true, size: 'xl' },
      card: { variant: 'gradient', shape: 'squircle', customRadius: 24, shadow: 'medium', hoverLift: true, spotlight: true },
      'tilt-card': { maxTilt: 18, depth: 36, glare: true, glareOpacity: 0.3, scaleOnHover: 1.04, springStiffness: 340, springDamping: 16 },
      tabs: { variant: 'pill', size: 'lg' },
      toast: { shape: 'squircle', entrance: 'bounce' },
    },
  },
  {
    id: 'creative-motion',
    name: 'Creative Motion',
    description: 'Magnetic buttons, ripple feedback, spotlight surfaces, and fluid morphing tabs.',
    overrides: {
      button: { variant: 'primary', shape: 'squircle', shadow: 'glow', interaction: 'magnetic', iconMotion: true },
      'icon-button': { variant: 'secondary', shape: 'squircle', interaction: 'spin', shadow: 'soft' },
      input: { variant: 'floating', shape: 'squircle', customRadius: 14 },
      badge: { variant: 'gradient', shape: 'pill', shimmer: true },
      card: { variant: 'glass', shape: 'squircle', customRadius: 22, spotlight: true, hoverLift: true, reveal: true },
      'tilt-card': { perspective: 900, maxTilt: 18, depth: 40, glare: true, parallax: true },
      tabs: { variant: 'pill', size: 'md' },
      popover: { transitionPreset: 'spring', shape: 'squircle' },
      progress: { mode: 'circular', gradient: true },
      skeleton: { mode: 'shimmer', speed: 1.2 },
    },
  },
  {
    id: '3d-interactive',
    name: '3D Interactive',
    description: 'Purposeful perspective depth, specular glare, and elevated parallax surfaces.',
    overrides: {
      button: { variant: 'primary', shape: 'squircle', shadow: 'elevated', interaction: 'hover-lift' },
      card: { variant: 'elevated', shape: 'squircle', customRadius: 20, shadow: 'elevated', tilt: true, tiltIntensity: 12, spotlight: true },
      'tilt-card': { perspective: 850, maxTilt: 20, depth: 48, glare: true, glareOpacity: 0.32, parallax: true, scaleOnHover: 1.04, shadow: 'elevated' },
      dialog: { entrance: 'scale', backdropBlur: 10, shadow: 'elevated' },
    },
  },
];

export function applyPreset(
  componentId: ComponentId,
  defaults: Record<string, unknown>,
  presetId: PresetDefinition['id'],
): Record<string, unknown> {
  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) return defaults;
  return {
    ...defaults,
    ...(preset.overrides[componentId] ?? {}),
  };
}
