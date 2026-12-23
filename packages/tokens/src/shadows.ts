export const shadows = {
  light: {
    none: 'none',
    subtle: '0 1px 2px rgba(9, 9, 11, 0.04)',
    soft: '0 1px 2px rgba(9, 9, 11, 0.04), 0 4px 12px rgba(9, 9, 11, 0.05)',
    medium: '0 2px 6px rgba(9, 9, 11, 0.05), 0 12px 32px rgba(9, 9, 11, 0.08)',
    elevated: '0 4px 12px rgba(9, 9, 11, 0.06), 0 24px 48px rgba(9, 9, 11, 0.12)',
    glow: '0 0 0 1px rgba(37, 99, 235, 0.25), 0 8px 24px rgba(37, 99, 235, 0.16)',
  },
  dark: {
    none: 'none',
    subtle: '0 1px 2px rgba(0, 0, 0, 0.35)',
    soft: '0 1px 2px rgba(0, 0, 0, 0.4), 0 4px 14px rgba(0, 0, 0, 0.35)',
    medium: '0 2px 8px rgba(0, 0, 0, 0.45), 0 14px 36px rgba(0, 0, 0, 0.5)',
    elevated: '0 8px 24px rgba(0, 0, 0, 0.55), 0 28px 60px rgba(0, 0, 0, 0.65)',
    glow: '0 0 0 1px rgba(59, 130, 246, 0.35), 0 8px 28px rgba(59, 130, 246, 0.24)',
  },
} as const;

export type ShadowPreset = 'none' | 'subtle' | 'soft' | 'medium' | 'elevated' | 'glow';
