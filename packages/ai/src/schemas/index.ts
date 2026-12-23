import { z } from 'zod';

export const safeColorSchema = z
  .string()
  .regex(
    /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|hsla?\(\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|var\(--cf-[a-z0-9-]+\)|transparent|currentColor)$/,
    'Color must be a valid hex, rgb/rgba, hsl/hsla, or --cf-* CSS variable.',
  );

export const shapeSchema = z.enum(['none', 'square', 'rounded', 'squircle', 'pill', 'circle', 'custom']);
export const shadowSchema = z.enum(['none', 'subtle', 'soft', 'medium', 'elevated', 'glow']);
export const iconNameSchema = z.enum([
  'none',
  'arrow-right',
  'arrow-up-right',
  'bell',
  'check',
  'chevron-down',
  'chevron-right',
  'code',
  'copy',
  'download',
  'external-link',
  'eye',
  'heart',
  'info',
  'layers',
  'lock',
  'mail',
  'plus',
  'search',
  'send',
  'settings',
  'share',
  'shield',
  'sparkles',
  'star',
  'trash',
  'user',
  'zap',
  'alert-circle',
  'check-circle',
  'alert-triangle',
]);

export const componentIdSchema = z.enum([
  'button',
  'icon-button',
  'input',
  'textarea',
  'select',
  'checkbox',
  'switch',
  'badge',
  'avatar',
  'card',
  'tilt-card',
  'tooltip',
  'popover',
  'dialog',
  'dropdown-menu',
  'tabs',
  'accordion',
  'toast',
  'progress',
  'skeleton',
]);

export type ComponentId = z.infer<typeof componentIdSchema>;

export const configSchemas = {
  button: z
    .object({
      label: z.string().min(1).max(80).default('Deploy workspace'),
      variant: z.enum(['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient']).default('primary'),
      size: z.enum(['xs', 'sm', 'md', 'lg', 'xl']).default('md'),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(64).default(10),
      shadow: shadowSchema.default('subtle'),
      icon: iconNameSchema.default('arrow-right'),
      iconPosition: z.enum(['left', 'right']).default('right'),
      iconMotion: z.boolean().default(true),
      interaction: z.enum(['none', 'hover-lift', 'press', 'spring', 'ripple', 'magnetic', 'glow']).default('press'),
      loading: z.boolean().default(false),
      disabled: z.boolean().default(false),
      fullWidth: z.boolean().default(false),
      background: safeColorSchema.optional(),
      foreground: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
      fontWeight: z.union([z.literal(400), z.literal(500), z.literal(600), z.literal(700)]).default(500),
      animationDuration: z.number().min(0).max(1.2).default(0.18),
      springStiffness: z.number().min(120).max(800).default(460),
      springDamping: z.number().min(8).max(60).default(30),
    })
    .strict(),

  'icon-button': z
    .object({
      ariaLabel: z.string().min(1).max(80).default('Quick actions'),
      icon: iconNameSchema.default('sparkles'),
      variant: z.enum(['primary', 'secondary', 'outline', 'ghost', 'destructive']).default('secondary'),
      size: z.enum(['xs', 'sm', 'md', 'lg', 'xl']).default('md'),
      shape: z.enum(['circle', 'square', 'squircle', 'rounded', 'custom']).default('circle'),
      customRadius: z.number().min(0).max(64).default(12),
      shadow: shadowSchema.default('subtle'),
      interaction: z.enum(['none', 'scale', 'rotate', 'bounce', 'spin', 'press']).default('scale'),
      tooltip: z.string().max(120).default('Quick actions'),
      background: safeColorSchema.optional(),
      foreground: safeColorSchema.optional(),
      disabled: z.boolean().default(false),
    })
    .strict(),

  input: z
    .object({
      label: z.string().max(80).default('Workspace email'),
      placeholder: z.string().max(120).default('you@company.com'),
      description: z.string().max(160).default('We use this for release notifications.'),
      error: z.string().max(160).default(''),
      variant: z.enum(['outlined', 'filled', 'underlined', 'floating']).default('outlined'),
      size: z.enum(['sm', 'md', 'lg']).default('md'),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(40).default(10),
      icon: iconNameSchema.default('mail'),
      iconPosition: z.enum(['left', 'right']).default('left'),
      disabled: z.boolean().default(false),
      background: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
      focusColor: safeColorSchema.optional(),
    })
    .strict(),

  textarea: z
    .object({
      label: z.string().max(80).default('Component prompt'),
      placeholder: z.string().max(160).default('Describe the behavior and visual tone you need…'),
      description: z.string().max(160).default('Auto-grows cleanly as you write.'),
      error: z.string().max(160).default(''),
      minHeight: z.number().min(64).max(240).default(96),
      maxHeight: z.number().min(120).max(480).default(240),
      autoGrow: z.boolean().default(true),
      resize: z.enum(['none', 'vertical', 'horizontal', 'both']).default('vertical'),
      showCount: z.boolean().default(true),
      showWordCount: z.boolean().default(true),
      maxLength: z.number().min(20).max(2000).default(280),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(40).default(10),
    })
    .strict(),

  select: z
    .object({
      label: z.string().max(80).default('Motion preset'),
      placeholder: z.string().max(80).default('Choose a preset…'),
      multiple: z.boolean().default(false),
      searchable: z.boolean().default(true),
      placement: z.enum(['bottom', 'top']).default('bottom'),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      itemSpacing: z.number().min(0).max(16).default(4),
      disabled: z.boolean().default(false),
    })
    .strict(),

  checkbox: z
    .object({
      label: z.string().max(100).default('Enable reduced-motion safeguards'),
      description: z.string().max(160).default('Respects system prefers-reduced-motion automatically.'),
      shape: z.enum(['square', 'rounded', 'circle']).default('rounded'),
      size: z.enum(['sm', 'md', 'lg']).default('md'),
      labelGap: z.number().min(4).max(24).default(10),
      accentColor: safeColorSchema.optional(),
      defaultChecked: z.boolean().default(true),
      disabled: z.boolean().default(false),
    })
    .strict(),

  switch: z
    .object({
      label: z.string().max(100).default('Streamable HTTP transport'),
      description: z.string().max(160).default('Expose stateless MCP endpoints for remote agents.'),
      size: z.enum(['sm', 'md', 'lg']).default('md'),
      radius: z.number().min(0).max(999).default(999),
      glow: z.boolean().default(false),
      defaultChecked: z.boolean().default(true),
      trackColor: safeColorSchema.optional(),
      thumbColor: safeColorSchema.optional(),
      disabled: z.boolean().default(false),
    })
    .strict(),

  badge: z
    .object({
      label: z.string().min(1).max(60).default('Schema validated'),
      variant: z.enum(['filled', 'soft', 'outlined', 'pill', 'dot', 'gradient']).default('dot'),
      size: z.enum(['sm', 'md', 'lg']).default('md'),
      shape: shapeSchema.default('pill'),
      customRadius: z.number().min(0).max(40).default(12),
      icon: iconNameSchema.default('none'),
      dotColor: safeColorSchema.optional(),
      background: safeColorSchema.optional(),
      foreground: safeColorSchema.optional(),
      pulse: z.boolean().default(false),
      shimmer: z.boolean().default(false),
    })
    .strict(),

  avatar: z
    .object({
      initials: z.string().max(3).default('CF'),
      alt: z.string().max(80).default('CodeFondh Design Engineer'),
      size: z.enum(['xs', 'sm', 'md', 'lg', 'xl']).default('lg'),
      shape: z.enum(['circle', 'rounded', 'square', 'squircle']).default('circle'),
      status: z.enum(['none', 'online', 'away', 'busy', 'offline']).default('online'),
      hoverLift: z.boolean().default(true),
      showGroup: z.boolean().default(false),
      background: safeColorSchema.optional(),
    })
    .strict(),

  card: z
    .object({
      title: z.string().max(80).default('Canonical Metadata'),
      description: z.string().max(240).default('One Zod schema powers the studio controls, runtime validation, and MCP tool contracts.'),
      variant: z.enum(['flat', 'bordered', 'elevated', 'gradient', 'glass']).default('bordered'),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(48).default(18),
      shadow: shadowSchema.default('soft'),
      padding: z.number().min(8).max(48).default(24),
      gap: z.number().min(4).max(32).default(12),
      hoverLift: z.boolean().default(true),
      spotlight: z.boolean().default(true),
      reveal: z.boolean().default(false),
      tilt: z.boolean().default(false),
      tiltIntensity: z.number().min(0).max(20).default(8),
      layoutMode: z.enum(['stack', 'row']).default('stack'),
      background: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
    })
    .strict(),

  'tilt-card': z
    .object({
      title: z.string().max(80).default('Tactile 3D Depth'),
      subtitle: z.string().max(180).default('Pure CSS perspective and spring physics with automatic reduced-motion fallback.'),
      perspective: z.number().min(400).max(2000).default(1000),
      maxTilt: z.number().min(0).max(28).default(14),
      depth: z.number().min(0).max(64).default(28),
      glare: z.boolean().default(true),
      glareOpacity: z.number().min(0).max(0.6).default(0.24),
      parallax: z.boolean().default(true),
      scaleOnHover: z.number().min(1).max(1.08).default(1.02),
      springStiffness: z.number().min(100).max(600).default(240),
      springDamping: z.number().min(8).max(50).default(22),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(48).default(20),
      shadow: shadowSchema.default('medium'),
      padding: z.number().min(12).max(48).default(28),
      background: safeColorSchema.optional(),
    })
    .strict(),

  tooltip: z
    .object({
      triggerLabel: z.string().max(60).default('Hover or focus me'),
      content: z.string().max(180).default('Keyboard accessible with arrow alignment'),
      side: z.enum(['top', 'right', 'bottom', 'left']).default('top'),
      delayDuration: z.number().min(0).max(1000).default(180),
      sideOffset: z.number().min(2).max(24).default(8),
      showArrow: z.boolean().default(true),
      maxWidth: z.number().min(120).max(360).default(240),
      background: safeColorSchema.optional(),
      foreground: safeColorSchema.optional(),
    })
    .strict(),

  popover: z
    .object({
      triggerLabel: z.string().max(60).default('Open Inspector'),
      heading: z.string().max(80).default('Token Overrides'),
      body: z.string().max(220).default('Adjust radius, elevation, and spring response directly through CSS variables.'),
      side: z.enum(['top', 'right', 'bottom', 'left']).default('bottom'),
      align: z.enum(['start', 'center', 'end']).default('center'),
      width: z.number().min(180).max(420).default(280),
      showArrow: z.boolean().default(true),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(36).default(12),
      transitionPreset: z.enum(['spring', 'fade', 'scale']).default('spring'),
    })
    .strict(),

  dialog: z
    .object({
      triggerLabel: z.string().max(60).default('Open Dialog'),
      title: z.string().max(80).default('Export Component Preset'),
      description: z.string().max(220).default('Copy this validated configuration JSON or share a live preview URL with an AI agent.'),
      maxWidth: z.number().min(300).max(720).default(460),
      backdropBlur: z.number().min(0).max(20).default(6),
      backdropOpacity: z.number().min(0.1).max(0.85).default(0.45),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(40).default(18),
      shadow: shadowSchema.default('elevated'),
      entrance: z.enum(['scale', 'slide', 'fade']).default('scale'),
    })
    .strict(),

  'dropdown-menu': z
    .object({
      triggerLabel: z.string().max(60).default('Actions'),
      align: z.enum(['start', 'center', 'end']).default('start'),
      width: z.number().min(160).max(340).default(220),
      itemGap: z.number().min(0).max(12).default(2),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(28).default(12),
    })
    .strict(),

  tabs: z
    .object({
      variant: z.enum(['underline', 'pill', 'boxed', 'segmented']).default('segmented'),
      size: z.enum(['sm', 'md', 'lg']).default('md'),
      spacing: z.number().min(0).max(20).default(4),
      indicatorColor: safeColorSchema.optional(),
      showPanels: z.boolean().default(true),
    })
    .strict(),

  accordion: z
    .object({
      type: z.enum(['single', 'multiple']).default('single'),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(12),
      spacing: z.number().min(0).max(24).default(8),
      iconStyle: z.enum(['chevron', 'plus']).default('chevron'),
      bordered: z.boolean().default(true),
    })
    .strict(),

  toast: z
    .object({
      title: z.string().max(80).default('Registry validated'),
      description: z.string().max(180).default('All 20 component definitions passed schema checks.'),
      variant: z.enum(['default', 'success', 'warning', 'destructive']).default('success'),
      showProgress: z.boolean().default(true),
      progressPercent: z.number().min(0).max(100).default(72),
      width: z.number().min(260).max(480).default(360),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(12),
      entrance: z.enum(['slide', 'bounce', 'fade']).default('slide'),
      background: safeColorSchema.optional(),
      foreground: safeColorSchema.optional(),
    })
    .strict(),

  progress: z
    .object({
      label: z.string().max(80).default('Schema coverage'),
      value: z.number().min(0).max(100).default(76),
      mode: z.enum(['linear', 'circular', 'segmented', 'indeterminate']).default('linear'),
      segments: z.number().min(3).max(12).default(6),
      thickness: z.number().min(4).max(18).default(8),
      size: z.number().min(56).max(160).default(96),
      showValue: z.boolean().default(true),
      gradient: z.boolean().default(false),
      color: safeColorSchema.optional(),
    })
    .strict(),

  skeleton: z
    .object({
      label: z.string().max(80).default('Loading component preview'),
      mode: z.enum(['shimmer', 'pulse', 'static']).default('shimmer'),
      shape: z.enum(['line', 'rect', 'circle', 'rounded']).default('rounded'),
      height: z.number().min(10).max(200).default(24),
      customRadius: z.number().min(0).max(64).default(12),
      speed: z.number().min(0.6).max(4).default(1.6),
      direction: z.enum(['ltr', 'rtl']).default('ltr'),
      shimmerColor: safeColorSchema.optional(),
    })
    .strict(),
} as const;

export type ComponentConfigMap = {
  [K in keyof typeof configSchemas]: z.infer<(typeof configSchemas)[K]>;
};

export function getJsonSchemaForComponent(id: ComponentId): Record<string, unknown> {
  const schema = configSchemas[id];
  return z.toJSONSchema(schema) as Record<string, unknown>;
}
