export const ANIMATION_PRESETS = [
  'none',
  'fade',
  'scale',
  'slide',
  'spring',
  'bounce',
  'press',
  'ripple',
  'magnetic',
  'tilt',
  'flip',
  'shimmer',
  'glow',
  'spotlight',
  'parallax',
  'morph',
  'expand',
  'collapse',
  'draw',
  'stagger',
] as const;

export type AnimationPreset = (typeof ANIMATION_PRESETS)[number];

export const MOTION_TRIGGERS = [
  'hover',
  'tap',
  'focus',
  'drag',
  'in-view',
  'enter',
  'exit',
  'state-change',
] as const;

export type MotionTrigger = (typeof MOTION_TRIGGERS)[number];

export const easings = {
  standard: [0.22, 1, 0.36, 1] as const,
  snappy: [0.16, 1, 0.3, 1] as const,
  gentle: [0.25, 0.1, 0.25, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  linear: [0, 0, 1, 1] as const,
} as const;

export const springs = {
  crisp: { type: 'spring' as const, stiffness: 460, damping: 32, mass: 0.9 },
  smooth: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 1 },
  bouncy: { type: 'spring' as const, stiffness: 420, damping: 18, mass: 0.9 },
  magnetic: { type: 'spring' as const, stiffness: 280, damping: 20, mass: 0.6 },
  tilt: { type: 'spring' as const, stiffness: 240, damping: 22, mass: 0.8 },
} as const;

export const durations = {
  instant: 0,
  fast: 0.14,
  normal: 0.24,
  slow: 0.38,
  deliberate: 0.56,
} as const;

export interface MotionPresetMeta {
  id: AnimationPreset;
  label: string;
  description: string;
  defaultDuration: number;
  defaultTrigger: MotionTrigger;
  usesSpring: boolean;
  gpuOnly: boolean;
}

export const motionPresetCatalog: Record<AnimationPreset, MotionPresetMeta> = {
  none: {
    id: 'none',
    label: 'None',
    description: 'Zero motion. Instant state updates for reduced-motion or dense enterprise UIs.',
    defaultDuration: 0,
    defaultTrigger: 'state-change',
    usesSpring: false,
    gpuOnly: true,
  },
  fade: {
    id: 'fade',
    label: 'Fade',
    description: 'Subtle opacity transition with no positional shift.',
    defaultDuration: 0.2,
    defaultTrigger: 'enter',
    usesSpring: false,
    gpuOnly: true,
  },
  scale: {
    id: 'scale',
    label: 'Scale',
    description: 'Crisp scale micro-transition for focused surfaces and triggers.',
    defaultDuration: 0.2,
    defaultTrigger: 'hover',
    usesSpring: false,
    gpuOnly: true,
  },
  slide: {
    id: 'slide',
    label: 'Slide',
    description: 'Directional transform entrance using compositor-only translation.',
    defaultDuration: 0.26,
    defaultTrigger: 'enter',
    usesSpring: false,
    gpuOnly: true,
  },
  spring: {
    id: 'spring',
    label: 'Spring',
    description: 'Physically damped spring curve for tactile state transitions.',
    defaultDuration: 0.34,
    defaultTrigger: 'state-change',
    usesSpring: true,
    gpuOnly: true,
  },
  bounce: {
    id: 'bounce',
    label: 'Bounce',
    description: 'Playful underdamped spring with controlled overshoot.',
    defaultDuration: 0.42,
    defaultTrigger: 'tap',
    usesSpring: true,
    gpuOnly: true,
  },
  press: {
    id: 'press',
    label: 'Press',
    description: 'Tactile micro-compression on active press with crisp rebound.',
    defaultDuration: 0.14,
    defaultTrigger: 'tap',
    usesSpring: true,
    gpuOnly: true,
  },
  ripple: {
    id: 'ripple',
    label: 'Ripple',
    description: 'Origin-aware expanding radial feedback on pointer press.',
    defaultDuration: 0.48,
    defaultTrigger: 'tap',
    usesSpring: false,
    gpuOnly: true,
  },
  magnetic: {
    id: 'magnetic',
    label: 'Magnetic',
    description: 'Subtle cursor attraction bounded to a safe offset radius.',
    defaultDuration: 0.24,
    defaultTrigger: 'hover',
    usesSpring: true,
    gpuOnly: true,
  },
  tilt: {
    id: 'tilt',
    label: 'Tilt',
    description: 'CSS 3D perspective rotation responding to pointer position.',
    defaultDuration: 0.28,
    defaultTrigger: 'hover',
    usesSpring: true,
    gpuOnly: true,
  },
  flip: {
    id: 'flip',
    label: 'Flip',
    description: 'Restrained 3D axis rotation for interactive cards and badges.',
    defaultDuration: 0.4,
    defaultTrigger: 'hover',
    usesSpring: true,
    gpuOnly: true,
  },
  shimmer: {
    id: 'shimmer',
    label: 'Shimmer',
    description: 'Sweeping light band ideal for loading skeletons and accent badges.',
    defaultDuration: 1.5,
    defaultTrigger: 'enter',
    usesSpring: false,
    gpuOnly: true,
  },
  glow: {
    id: 'glow',
    label: 'Glow',
    description: 'Controlled accent illumination along edges on hover or focus.',
    defaultDuration: 0.24,
    defaultTrigger: 'hover',
    usesSpring: false,
    gpuOnly: false,
  },
  spotlight: {
    id: 'spotlight',
    label: 'Spotlight',
    description: 'Pointer-tracking radial specular highlight on elevated surfaces.',
    defaultDuration: 0.22,
    defaultTrigger: 'hover',
    usesSpring: false,
    gpuOnly: false,
  },
  parallax: {
    id: 'parallax',
    label: 'Parallax',
    description: 'Layered depth offset for inner card content during tilt.',
    defaultDuration: 0.28,
    defaultTrigger: 'hover',
    usesSpring: true,
    gpuOnly: true,
  },
  morph: {
    id: 'morph',
    label: 'Morph',
    description: 'Shared-layout sliding indicator transition across active items.',
    defaultDuration: 0.3,
    defaultTrigger: 'state-change',
    usesSpring: true,
    gpuOnly: true,
  },
  expand: {
    id: 'expand',
    label: 'Expand',
    description: 'Smooth vertical reveal for panels, rows, and nested navigation groups.',
    defaultDuration: 0.22,
    defaultTrigger: 'state-change',
    usesSpring: false,
    gpuOnly: false,
  },
  collapse: {
    id: 'collapse',
    label: 'Collapse',
    description: 'Controlled contraction for dismissible banners, filters, and drawers.',
    defaultDuration: 0.18,
    defaultTrigger: 'exit',
    usesSpring: false,
    gpuOnly: false,
  },
  draw: {
    id: 'draw',
    label: 'Draw',
    description: 'SVG stroke path-length reveal for sparklines and progress connectors.',
    defaultDuration: 0.55,
    defaultTrigger: 'enter',
    usesSpring: false,
    gpuOnly: true,
  },
  stagger: {
    id: 'stagger',
    label: 'Stagger',
    description: 'Subtle sequential entrance offset for short timelines and item lists.',
    defaultDuration: 0.24,
    defaultTrigger: 'enter',
    usesSpring: false,
    gpuOnly: true,
  },
};
