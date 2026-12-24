import React from 'react';
import {
  Accordion,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DropdownMenu,
  IconButton,
  Input,
  Popover,
  Progress,
  Select,
  Skeleton,
  Switch,
  Tabs,
  Textarea,
  TiltCard,
  Toast,
  Tooltip,
  type IconName,
} from '@codefondh/react';
import type { ComponentId } from '@codefondh/ai';
import type { ShadowPreset, ShapePreset } from '@codefondh/tokens';
import { merchantRenderMap } from './merchant-map';

const SAMPLE_SELECT_OPTIONS = [
  { value: 'apple-premium', label: 'Apple Premium', description: 'Quiet borders and squircle radii' },
  { value: 'minimal', label: 'Minimal', description: 'Flat hairlines, zero motion' },
  { value: 'modern-saas', label: 'Modern SaaS', description: 'Cobalt accent with soft elevation' },
  { value: 'enterprise', label: 'Enterprise', description: 'Compact and high-contrast' },
  { value: 'creative-motion', label: 'Creative Motion', description: 'Magnetic and spring interactions' },
];

const SAMPLE_MENU_ITEMS = [
  { id: 'copy-jsx', label: 'Copy JSX', icon: 'copy' as IconName, shortcut: '⌘C' },
  { id: 'copy-json', label: 'Copy Config JSON', icon: 'code' as IconName, shortcut: '⌘⇧C' },
  {
    id: 'presets',
    label: 'Apply Preset',
    icon: 'sparkles' as IconName,
    separatorBefore: true,
    children: [
      { id: 'p-apple', label: 'Apple Premium' },
      { id: 'p-minimal', label: 'Minimal' },
      { id: 'p-saas', label: 'Modern SaaS' },
    ],
  },
  { id: 'export', label: 'Export Registry Entry', icon: 'download' as IconName },
  { id: 'reset', label: 'Reset Defaults', icon: 'trash' as IconName, destructive: true, separatorBefore: true },
];

const SAMPLE_TABS = [
  {
    value: 'preview',
    label: 'Overview',
    content: 'Live React surface synchronized to canonical Zod schemas.',
  },
  {
    value: 'tokens',
    label: 'Tokens',
    content: 'Driven by CSS variables for seamless light and dark theming.',
  },
  {
    value: 'mcp',
    label: 'MCP',
    content: 'Discoverable and validated through the official TypeScript SDK.',
  },
];

const SAMPLE_ACCORDION = [
  {
    value: 'architecture',
    title: 'How does canonical metadata work?',
    content:
      'Every component defines one Zod schema and metadata record that generates studio controls, MCP validation, JSON Schema, and JSX output.',
  },
  {
    value: 'mcp-boundary',
    title: 'Does MCP modify local files directly?',
    content:
      'No. MCP returns validated configuration, examples, preview URLs, and registry metadata. Your coding agent installs the source and applies local edits.',
  },
  {
    value: 'reduced-motion',
    title: 'How is reduced motion handled?',
    content:
      'Every Motion interaction subscribes to prefers-reduced-motion and automatically degrades to instant or static updates.',
  },
];

export type ComponentRendererFn = (config: Record<string, unknown>) => React.ReactNode;

export const componentRenderMap: Record<ComponentId, ComponentRendererFn> = {
  button: (c) => (
    <Button
      variant={c.variant as any}
      size={c.size as any}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      shadow={c.shadow as ShadowPreset}
      icon={c.icon as IconName}
      iconPosition={c.iconPosition as any}
      iconMotion={Boolean(c.iconMotion)}
      interaction={c.interaction as any}
      loading={Boolean(c.loading)}
      disabled={Boolean(c.disabled)}
      fullWidth={Boolean(c.fullWidth)}
      background={c.background as string | undefined}
      foreground={c.foreground as string | undefined}
      borderColor={c.borderColor as string | undefined}
      fontWeight={c.fontWeight as any}
      animationDuration={c.animationDuration as number}
      springStiffness={c.springStiffness as number}
      springDamping={c.springDamping as number}
    >
      {String(c.label ?? 'Deploy workspace')}
    </Button>
  ),

  'icon-button': (c) => (
    <IconButton
      aria-label={String(c.ariaLabel ?? 'Quick actions')}
      icon={c.icon as IconName}
      variant={c.variant as any}
      size={c.size as any}
      shape={c.shape as any}
      customRadius={c.customRadius as number}
      shadow={c.shadow as ShadowPreset}
      interaction={c.interaction as any}
      tooltip={c.tooltip as string}
      background={c.background as string | undefined}
      foreground={c.foreground as string | undefined}
      disabled={Boolean(c.disabled)}
    />
  ),

  input: (c) => (
    <div className="w-full max-w-sm">
      <Input
        label={c.label as string}
        placeholder={c.placeholder as string}
        description={(c.description as string) || undefined}
        error={(c.error as string) || undefined}
        variant={c.variant as any}
        size={c.size as any}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        icon={c.icon as IconName}
        iconPosition={c.iconPosition as any}
        disabled={Boolean(c.disabled)}
        background={c.background as string | undefined}
        borderColor={c.borderColor as string | undefined}
        focusColor={c.focusColor as string | undefined}
      />
    </div>
  ),

  textarea: (c) => (
    <div className="w-full max-w-md">
      <Textarea
        label={c.label as string}
        placeholder={c.placeholder as string}
        description={(c.description as string) || undefined}
        error={(c.error as string) || undefined}
        minHeight={c.minHeight as number}
        maxHeight={c.maxHeight as number}
        autoGrow={Boolean(c.autoGrow)}
        resize={c.resize as any}
        showCount={Boolean(c.showCount)}
        showWordCount={Boolean(c.showWordCount)}
        maxLength={c.maxLength as number}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
      />
    </div>
  ),

  select: (c) => (
    <div className="w-full max-w-sm">
      <Select
        label={c.label as string}
        placeholder={c.placeholder as string}
        options={SAMPLE_SELECT_OPTIONS}
        multiple={Boolean(c.multiple)}
        searchable={Boolean(c.searchable)}
        placement={c.placement as any}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        itemSpacing={c.itemSpacing as number}
        disabled={Boolean(c.disabled)}
      />
    </div>
  ),

  checkbox: (c) => (
    <Checkbox
      key={`${String(c.defaultChecked)}-${String(c.shape)}`}
      label={c.label as string}
      description={c.description as string}
      shape={c.shape as any}
      size={c.size as any}
      labelGap={c.labelGap as number}
      accentColor={c.accentColor as string | undefined}
      defaultChecked={Boolean(c.defaultChecked)}
      disabled={Boolean(c.disabled)}
    />
  ),

  switch: (c) => (
    <Switch
      key={`${String(c.defaultChecked)}-${String(c.size)}`}
      label={c.label as string}
      description={c.description as string}
      size={c.size as any}
      radius={c.radius as number}
      glow={Boolean(c.glow)}
      defaultChecked={Boolean(c.defaultChecked)}
      trackColor={c.trackColor as string | undefined}
      thumbColor={c.thumbColor as string | undefined}
      disabled={Boolean(c.disabled)}
    />
  ),

  badge: (c) => (
    <Badge
      variant={c.variant as any}
      size={c.size as any}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      icon={c.icon as IconName}
      dotColor={c.dotColor as string | undefined}
      background={c.background as string | undefined}
      foreground={c.foreground as string | undefined}
      pulse={Boolean(c.pulse)}
      shimmer={Boolean(c.shimmer)}
    >
      {String(c.label ?? 'Schema validated')}
    </Badge>
  ),

  avatar: (c) =>
    c.showGroup ? (
      <AvatarGroup max={4}>
        <Avatar initials="CF" alt="CodeFondh" size={c.size as any} shape={c.shape as any} status="online" hoverLift={Boolean(c.hoverLift)} background={c.background as string | undefined} />
        <Avatar initials="RG" alt="Rahul Gound" size={c.size as any} shape={c.shape as any} status="online" hoverLift={Boolean(c.hoverLift)} />
        <Avatar initials="AI" alt="MCP Agent" size={c.size as any} shape={c.shape as any} status="away" hoverLift={Boolean(c.hoverLift)} />
        <Avatar initials="UI" alt="Design System" size={c.size as any} shape={c.shape as any} status="offline" hoverLift={Boolean(c.hoverLift)} />
        <Avatar initials="DS" alt="Tokens" size={c.size as any} shape={c.shape as any} />
      </AvatarGroup>
    ) : (
      <Avatar
        initials={String(c.initials ?? 'CF')}
        alt={String(c.alt ?? 'Avatar')}
        size={c.size as any}
        shape={c.shape as any}
        status={c.status as any}
        hoverLift={Boolean(c.hoverLift)}
        background={c.background as string | undefined}
      />
    ),

  card: (c) => (
    <Card
      variant={c.variant as any}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      shadow={c.shadow as ShadowPreset}
      padding={c.padding as number}
      gap={c.gap as number}
      hoverLift={Boolean(c.hoverLift)}
      spotlight={Boolean(c.spotlight)}
      reveal={Boolean(c.reveal)}
      tilt={Boolean(c.tilt)}
      tiltIntensity={c.tiltIntensity as number}
      layoutMode={c.layoutMode as any}
      background={c.background as string | undefined}
      borderColor={c.borderColor as string | undefined}
      className="w-full max-w-sm"
    >
      <CardHeader>
        <CardTitle>{String(c.title ?? 'Canonical Metadata')}</CardTitle>
        <CardDescription>{String(c.description ?? '')}</CardDescription>
      </CardHeader>
      <CardFooter className="pt-1">
        <Badge variant="soft" size="sm">v0.1.0</Badge>
        <span className="font-mono text-[11px] text-[var(--cf-muted-fg)]">@codefondh/react</span>
      </CardFooter>
    </Card>
  ),

  'tilt-card': (c) => (
    <TiltCard
      perspective={c.perspective as number}
      maxTilt={c.maxTilt as number}
      depth={c.depth as number}
      glare={Boolean(c.glare)}
      glareOpacity={c.glareOpacity as number}
      parallax={Boolean(c.parallax)}
      scaleOnHover={c.scaleOnHover as number}
      springStiffness={c.springStiffness as number}
      springDamping={c.springDamping as number}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      shadow={c.shadow as ShadowPreset}
      padding={c.padding as number}
      background={c.background as string | undefined}
      className="w-full max-w-sm"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Badge variant="dot" dotColor="#2563EB" size="sm">Interactive 3D</Badge>
          <span className="font-mono text-[11px] text-[var(--cf-muted-fg)]">CSS perspective</span>
        </div>
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-[var(--cf-fg)]">
            {String(c.title ?? 'Tactile 3D Depth')}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--cf-muted-fg)]">
            {String(c.subtitle ?? '')}
          </p>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-[var(--cf-border)] pt-3 text-xs text-[var(--cf-muted-fg)]">
          <span>Move pointer across surface</span>
          <span className="font-mono text-[var(--cf-fg)]">{String(c.maxTilt ?? 14)}°</span>
        </div>
      </div>
    </TiltCard>
  ),

  tooltip: (c) => (
    <Tooltip
      content={String(c.content ?? 'Tooltip content')}
      side={c.side as any}
      delayDuration={c.delayDuration as number}
      sideOffset={c.sideOffset as number}
      showArrow={Boolean(c.showArrow)}
      maxWidth={c.maxWidth as number}
      background={c.background as string | undefined}
      foreground={c.foreground as string | undefined}
    >
      <Button variant="outline">{String(c.triggerLabel ?? 'Hover or focus me')}</Button>
    </Tooltip>
  ),

  popover: (c) => (
    <Popover
      trigger={<Button variant="outline">{String(c.triggerLabel ?? 'Open Inspector')}</Button>}
      side={c.side as any}
      align={c.align as any}
      width={c.width as number}
      showArrow={Boolean(c.showArrow)}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      transitionPreset={c.transitionPreset as any}
    >
      <div className="flex flex-col gap-1.5">
        <h4 className="text-sm font-semibold text-[var(--cf-fg)]">{String(c.heading ?? 'Token Overrides')}</h4>
        <p className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">{String(c.body ?? '')}</p>
      </div>
    </Popover>
  ),

  dialog: (c) => (
    <Dialog
      trigger={<Button variant="primary">{String(c.triggerLabel ?? 'Open Dialog')}</Button>}
      title={String(c.title ?? 'Export Component Preset')}
      description={String(c.description ?? '')}
      maxWidth={c.maxWidth as number}
      backdropBlur={c.backdropBlur as number}
      backdropOpacity={c.backdropOpacity as number}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      shadow={c.shadow as ShadowPreset}
      entrance={c.entrance as any}
      footer={
        <>
          <Badge variant="soft" size="sm">Focus trapped</Badge>
          <Badge variant="outlined" size="sm">Esc to close</Badge>
        </>
      }
    >
      <div className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] p-3 font-mono text-xs text-[var(--cf-fg)]">
        pnpm dlx shadcn@latest add @codefondh/dialog
      </div>
    </Dialog>
  ),

  'dropdown-menu': (c) => (
    <DropdownMenu
      trigger={<Button variant="outline" icon="chevron-down" iconPosition="right">{String(c.triggerLabel ?? 'Actions')}</Button>}
      items={SAMPLE_MENU_ITEMS}
      align={c.align as any}
      width={c.width as number}
      itemGap={c.itemGap as number}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
    />
  ),

  tabs: (c) => (
    <div className="w-full max-w-md">
      <Tabs
        items={SAMPLE_TABS}
        variant={c.variant as any}
        size={c.size as any}
        spacing={c.spacing as number}
        indicatorColor={c.indicatorColor as string | undefined}
        showPanels={Boolean(c.showPanels)}
      />
    </div>
  ),

  accordion: (c) => (
    <div className="w-full max-w-md">
      <Accordion
        key={`${String(c.type)}`}
        items={SAMPLE_ACCORDION}
        type={c.type as any}
        shape={c.shape as ShapePreset}
        customRadius={c.customRadius as number}
        spacing={c.spacing as number}
        iconStyle={c.iconStyle as any}
        bordered={Boolean(c.bordered)}
      />
    </div>
  ),

  toast: (c) => (
    <Toast
      key={`${String(c.variant)}-${String(c.entrance)}`}
      title={String(c.title ?? 'Registry validated')}
      description={String(c.description ?? '')}
      variant={c.variant as any}
      showProgress={Boolean(c.showProgress)}
      progressPercent={c.progressPercent as number}
      width={c.width as number}
      shape={c.shape as ShapePreset}
      customRadius={c.customRadius as number}
      entrance={c.entrance as any}
      background={c.background as string | undefined}
      foreground={c.foreground as string | undefined}
      onDismiss={() => undefined}
    />
  ),

  progress: (c) => (
    <div className="flex w-full max-w-sm justify-center">
      <Progress
        label={c.label as string}
        value={c.value as number}
        mode={c.mode as any}
        segments={c.segments as number}
        thickness={c.thickness as number}
        size={c.size as number}
        showValue={Boolean(c.showValue)}
        gradient={Boolean(c.gradient)}
        color={c.color as string | undefined}
      />
    </div>
  ),

  skeleton: (c) => (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" width={40} height={40} mode={c.mode as any} speed={c.speed as number} direction={c.direction as any} shimmerColor={c.shimmerColor as string | undefined} label={c.label as string} />
        <div className="flex-1 flex flex-col gap-2">
          <Skeleton shape="line" width="60%" height={12} mode={c.mode as any} speed={c.speed as number} direction={c.direction as any} shimmerColor={c.shimmerColor as string | undefined} />
          <Skeleton shape="line" width="38%" height={10} mode={c.mode as any} speed={c.speed as number} direction={c.direction as any} shimmerColor={c.shimmerColor as string | undefined} />
        </div>
      </div>
      <Skeleton
        shape={c.shape as any}
        height={c.height as number}
        customRadius={c.customRadius as number}
        mode={c.mode as any}
        speed={c.speed as number}
        direction={c.direction as any}
        shimmerColor={c.shimmerColor as string | undefined}
        label={c.label as string}
      />
    </div>
  ),

  ...merchantRenderMap,
};
