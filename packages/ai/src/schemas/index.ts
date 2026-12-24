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
  'bar-chart',
  'calendar',
  'chevron-left',
  'chevrons-left',
  'chevrons-right',
  'clock',
  'command',
  'credit-card',
  'file-text',
  'filter',
  'folder',
  'globe',
  'grip-vertical',
  'home',
  'image',
  'inbox',
  'layout-dashboard',
  'map-pin',
  'minus',
  'package',
  'panel-left',
  'refresh',
  'shopping-cart',
  'sliders',
  'store',
  'tag',
  'trending-down',
  'trending-up',
  'upload',
  'users',
  'x',
  'x-circle',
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
  // Components 21–40
  'data-table',
  'filter-bar',
  'pagination',
  'date-range-picker',
  'command-palette',
  'combobox',
  'form-field',
  'file-dropzone',
  'media-gallery',
  'sidebar-navigation',
  'breadcrumbs',
  'drawer',
  'resizable-panels',
  'empty-state',
  'alert-banner',
  'metric-card',
  'sparkline-chart',
  'activity-timeline',
  'status-timeline',
  'stepper',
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

  // Components 21–40
  'data-table': z
    .object({
      density: z.enum(['comfortable', 'normal', 'compact']).default('normal'),
      selectable: z.boolean().default(true),
      showColumnToggle: z.boolean().default(true),
      resizable: z.boolean().default(false),
      stickyHeader: z.boolean().default(true),
      bordered: z.boolean().default(true),
      loading: z.boolean().default(false),
      error: z.string().max(160).default(''),
      maxHeight: z.number().min(180).max(720).default(400),
      cellPaddingX: z.number().min(8).max(32).default(16),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      headerSurface: safeColorSchema.optional(),
      selectedRowBg: safeColorSchema.optional(),
      hoverRowBg: safeColorSchema.optional(),
    })
    .strict(),

  'filter-bar': z
    .object({
      searchPlaceholder: z.string().max(80).default('Search sample orders…'),
      searchPlacement: z.enum(['left', 'right']).default('left'),
      density: z.enum(['comfortable', 'normal', 'compact']).default('normal'),
      chipShape: shapeSchema.default('pill'),
      customRadius: z.number().min(0).max(32).default(12),
      dropdownAlign: z.enum(['left', 'right']).default('left'),
      showActiveCount: z.boolean().default(true),
      showClearAll: z.boolean().default(true),
      collapsibleAdvanced: z.boolean().default(true),
      gap: z.number().min(4).max(20).default(8),
      activeChipBg: safeColorSchema.optional(),
      activeChipFg: safeColorSchema.optional(),
    })
    .strict(),

  pagination: z
    .object({
      totalItems: z.number().min(0).max(10000).default(240),
      pageSize: z.number().min(5).max(100).default(10),
      siblingCount: z.number().min(0).max(3).default(1),
      variant: z.enum(['expanded', 'compact']).default('expanded'),
      showFirstLast: z.boolean().default(true),
      showTotal: z.boolean().default(true),
      showPageSizeSelector: z.boolean().default(true),
      disabled: z.boolean().default(false),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      buttonSize: z.number().min(28).max(48).default(34),
      gap: z.number().min(2).max(16).default(4),
      activeColor: safeColorSchema.optional(),
      activeForeground: safeColorSchema.optional(),
    })
    .strict(),

  'date-range-picker': z
    .object({
      label: z.string().max(80).default('Reporting period'),
      placeholder: z.string().max(80).default('Select date range'),
      presetLayout: z.enum(['sidebar', 'top']).default('sidebar'),
      showComparison: z.boolean().default(true),
      weekStartsOn: z.union([z.literal(0), z.literal(1)]).default(1),
      locale: z.enum(['en-US', 'en-IN', 'en-GB', 'de-DE']).default('en-US'),
      timeZone: z.enum(['UTC', 'Asia/Kolkata', 'America/New_York', 'Europe/London']).default('UTC'),
      clearable: z.boolean().default(true),
      disabled: z.boolean().default(false),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      selectedColor: safeColorSchema.optional(),
      rangeHighlight: safeColorSchema.optional(),
      calendarSurface: safeColorSchema.optional(),
    })
    .strict(),

  'command-palette': z
    .object({
      placeholder: z.string().max(80).default('Search workspace commands…'),
      shortcutHint: z.string().max(12).default('⌘K'),
      width: z.number().min(360).max(760).default(540),
      itemHeight: z.number().min(32).max(56).default(40),
      groupSpacing: z.number().min(4).max(24).default(12),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(32).default(18),
      activeColor: safeColorSchema.optional(),
      surface: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
    })
    .strict(),

  combobox: z
    .object({
      label: z.string().max(80).default('Product category'),
      placeholder: z.string().max(80).default('Search categories…'),
      multiple: z.boolean().default(false),
      loading: z.boolean().default(false),
      clearable: z.boolean().default(true),
      allowCreate: z.boolean().default(true),
      disabled: z.boolean().default(false),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      triggerHeight: z.number().min(34).max(56).default(40),
      optionSpacing: z.number().min(0).max(12).default(2),
      selectedBg: safeColorSchema.optional(),
    })
    .strict(),

  'form-field': z
    .object({
      label: z.string().max(80).default('Storefront name'),
      description: z.string().max(160).default('Shown on receipts and order confirmation pages.'),
      error: z.string().max(160).default(''),
      success: z.string().max(160).default(''),
      required: z.boolean().default(true),
      optional: z.boolean().default(false),
      disabled: z.boolean().default(false),
      layout: z.enum(['vertical', 'horizontal']).default('vertical'),
      labelWidth: z.number().min(100).max(240).default(150),
      gap: z.number().min(2).max(16).default(6),
      maxLength: z.number().min(10).max(120).default(48),
      hintColor: safeColorSchema.optional(),
      errorColor: safeColorSchema.optional(),
      successColor: safeColorSchema.optional(),
    })
    .strict(),

  'file-dropzone': z
    .object({
      label: z.string().max(100).default('Drop product images or click to browse'),
      multiple: z.boolean().default(true),
      maxFiles: z.number().min(1).max(20).default(5),
      showPreviews: z.boolean().default(true),
      disabled: z.boolean().default(false),
      borderStyle: z.enum(['dashed', 'solid']).default('dashed'),
      align: z.enum(['center', 'left']).default('center'),
      minHeight: z.number().min(100).max(280).default(148),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(32).default(18),
      surface: safeColorSchema.optional(),
      activeColor: safeColorSchema.optional(),
    })
    .strict(),

  'media-gallery': z
    .object({
      layout: z.enum(['grid', 'list']).default('grid'),
      columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
      aspectRatio: z.enum(['square', '4/3', '16/9']).default('square'),
      gap: z.number().min(4).max(28).default(12),
      allowReorder: z.boolean().default(true),
      loading: z.boolean().default(false),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      selectedBorderColor: safeColorSchema.optional(),
    })
    .strict(),

  'sidebar-navigation': z
    .object({
      collapsed: z.boolean().default(false),
      collapsible: z.boolean().default(true),
      width: z.number().min(180).max(320).default(240),
      collapsedWidth: z.number().min(52).max(88).default(64),
      itemHeight: z.number().min(30).max(48).default(36),
      itemShape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(24).default(10),
      iconSize: z.number().min(14).max(22).default(16),
      groupSpacing: z.number().min(8).max(32).default(20),
      activeIndicator: z.boolean().default(true),
      activeBg: safeColorSchema.optional(),
      surface: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
    })
    .strict(),

  breadcrumbs: z
    .object({
      separator: z.enum(['chevron', 'slash', 'dot', 'arrow']).default('chevron'),
      maxItems: z.number().min(2).max(6).default(4),
      iconSize: z.number().min(12).max(20).default(14),
      spacing: z.number().min(2).max(20).default(8),
      activeColor: safeColorSchema.optional(),
      hoverColor: safeColorSchema.optional(),
    })
    .strict(),

  drawer: z
    .object({
      triggerLabel: z.string().max(60).default('Open Order Drawer'),
      title: z.string().max(80).default('Sample Order #1042'),
      description: z.string().max(200).default('Illustrative order detail panel with focus trapping and Escape-to-close.'),
      side: z.enum(['right', 'left', 'top', 'bottom']).default('right'),
      width: z.number().min(280).max(640).default(400),
      height: z.number().min(200).max(520).default(320),
      overlayOpacity: z.number().min(0.1).max(0.85).default(0.45),
      showHandle: z.boolean().default(true),
      showCloseButton: z.boolean().default(true),
      shape: shapeSchema.default('none'),
      customRadius: z.number().min(0).max(32).default(16),
      headerPadding: z.number().min(12).max(32).default(20),
      surface: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
    })
    .strict(),

  'resizable-panels': z
    .object({
      direction: z.enum(['horizontal', 'vertical']).default('horizontal'),
      defaultSize: z.number().min(20).max(80).default(48),
      minSize: z.number().min(10).max(45).default(20),
      maxSize: z.number().min(55).max(90).default(80),
      dividerWidth: z.number().min(4).max(16).default(8),
      height: z.number().min(160).max(420).default(220),
      handleColor: safeColorSchema.optional(),
      activeHandleColor: safeColorSchema.optional(),
    })
    .strict(),

  'empty-state': z
    .object({
      variant: z.enum(['first-use', 'search-empty', 'compact', 'spacious']).default('first-use'),
      icon: iconNameSchema.default('inbox'),
      iconSize: z.number().min(16).max(44).default(24),
      title: z.string().max(80).default('No orders yet'),
      description: z.string().max(220).default('When orders arrive in your store, they will appear here ready for fulfilment.'),
      align: z.enum(['center', 'left']).default('center'),
      actionPlacement: z.enum(['row', 'stack']).default('row'),
      contentWidth: z.number().min(220).max(560).default(380),
      surface: z.enum(['solid', 'transparent', 'tinted', 'bordered', 'elevated']).default('solid'),
      bordered: z.boolean().default(true),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(32).default(18),
      animation: z.enum(['none', 'fade', 'scale']).default('fade'),
      background: safeColorSchema.optional(),
    })
    .strict(),

  'alert-banner': z
    .object({
      variant: z.enum(['info', 'success', 'warning', 'error']).default('info'),
      title: z.string().max(100).default('Sample payout schedule updated'),
      description: z.string().max(240).default('Illustrative notice: settlements are processed on business days according to your configured account.'),
      icon: iconNameSchema.default('none'),
      hideIcon: z.boolean().default(false),
      dismissible: z.boolean().default(true),
      layout: z.enum(['inline', 'full-width']).default('full-width'),
      actionPlacement: z.enum(['right', 'bottom']).default('right'),
      density: z.enum(['comfortable', 'normal', 'compact']).default('normal'),
      shape: shapeSchema.default('rounded'),
      customRadius: z.number().min(0).max(32).default(10),
      animation: z.enum(['none', 'fade', 'slide']).default('fade'),
      background: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
      iconColor: safeColorSchema.optional(),
    })
    .strict(),

  'metric-card': z
    .object({
      label: z.string().max(80).default('Sample gross sales'),
      value: z.string().max(40).default('$24,860'),
      description: z.string().max(140).default('Demo figure for preview only'),
      comparison: z.string().max(80).default('vs. prior period'),
      trend: z.enum(['up', 'down', 'neutral']).default('up'),
      trendValue: z.string().max(20).default('+12.4%'),
      icon: iconNameSchema.default('credit-card'),
      variant: z.enum(['default', 'compact', 'expanded']).default('default'),
      orientation: z.enum(['vertical', 'horizontal']).default('vertical'),
      align: z.enum(['left', 'center']).default('left'),
      loading: z.boolean().default(false),
      error: z.string().max(140).default(''),
      interactive: z.boolean().default(false),
      bordered: z.boolean().default(true),
      shape: shapeSchema.default('squircle'),
      customRadius: z.number().min(0).max(32).default(18),
      shadow: shadowSchema.default('subtle'),
      padding: z.number().min(12).max(36).default(20),
      background: safeColorSchema.optional(),
      borderColor: safeColorSchema.optional(),
      valueColor: safeColorSchema.optional(),
      positiveColor: safeColorSchema.optional(),
      negativeColor: safeColorSchema.optional(),
    })
    .strict(),

  'sparkline-chart': z
    .object({
      width: z.number().min(120).max(480).default(260),
      height: z.number().min(32).max(160).default(64),
      strokeWidth: z.number().min(1).max(5).default(2),
      curve: z.enum(['linear', 'smooth']).default('smooth'),
      showArea: z.boolean().default(true),
      showPoints: z.boolean().default(false),
      showMinMax: z.boolean().default(true),
      showGrid: z.boolean().default(false),
      gradientFill: z.boolean().default(false),
      trend: z.enum(['neutral', 'positive', 'negative']).default('positive'),
      loading: z.boolean().default(false),
      animate: z.boolean().default(true),
      strokeColor: safeColorSchema.optional(),
      fillColor: safeColorSchema.optional(),
    })
    .strict(),

  'activity-timeline': z
    .object({
      groupByDate: z.boolean().default(true),
      showConnector: z.boolean().default(true),
      markerShape: z.enum(['circle', 'rounded', 'square']).default('circle'),
      markerSize: z.number().min(20).max(40).default(28),
      spacing: z.number().min(8).max(32).default(16),
      surface: z.enum(['none', 'subtle', 'bordered']).default('none'),
      loading: z.boolean().default(false),
      lineColor: safeColorSchema.optional(),
    })
    .strict(),

  'status-timeline': z
    .object({
      orientation: z.enum(['horizontal', 'vertical']).default('vertical'),
      labelPosition: z.enum(['bottom', 'right']).default('bottom'),
      markerSize: z.number().min(20).max(40).default(28),
      markerShape: z.enum(['circle', 'rounded', 'square']).default('circle'),
      connectorThickness: z.number().min(1).max(6).default(2),
      spacing: z.number().min(10).max(36).default(20),
      animate: z.boolean().default(true),
      completedColor: safeColorSchema.optional(),
      currentColor: safeColorSchema.optional(),
      upcomingColor: safeColorSchema.optional(),
      failedColor: safeColorSchema.optional(),
    })
    .strict(),

  stepper: z
    .object({
      orientation: z.enum(['horizontal', 'vertical']).default('horizontal'),
      markerShape: z.enum(['circle', 'rounded', 'square']).default('circle'),
      markerSize: z.number().min(22).max(40).default(28),
      connectorThickness: z.number().min(1).max(6).default(2),
      spacing: z.number().min(8).max(32).default(16),
      showProgressBar: z.boolean().default(true),
      showNavigation: z.boolean().default(true),
      allowStepClick: z.boolean().default(true),
      completedColor: safeColorSchema.optional(),
      activeColor: safeColorSchema.optional(),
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
