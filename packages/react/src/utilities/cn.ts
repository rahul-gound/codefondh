import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function resolveRadius(shape?: ShapePreset, customRadius?: number): string | undefined {
  if (!shape) return undefined;
  switch (shape) {
    case 'none':
      return 'var(--cf-radius-none)';
    case 'square':
      return 'var(--cf-radius-square)';
    case 'rounded':
      return 'var(--cf-radius-md)';
    case 'squircle':
      return 'var(--cf-radius-squircle)';
    case 'pill':
    case 'circle':
      return 'var(--cf-radius-pill)';
    case 'custom':
      return typeof customRadius === 'number'
        ? `${Math.max(0, Math.min(999, customRadius))}px`
        : 'var(--cf-radius-md)';
  }
}

export function resolveShadow(shadow?: ShadowPreset): string | undefined {
  if (!shadow) return undefined;
  switch (shadow) {
    case 'none':
      return 'var(--cf-shadow-none)';
    case 'subtle':
      return 'var(--cf-shadow-subtle)';
    case 'soft':
      return 'var(--cf-shadow-soft)';
    case 'medium':
      return 'var(--cf-shadow-medium)';
    case 'elevated':
      return 'var(--cf-shadow-elevated)';
    case 'glow':
      return 'var(--cf-shadow-glow)';
  }
}

const SAFE_COLOR_REGEX =
  /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|hsla?\(\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|var\(--cf-[a-z0-9-]+\)|transparent|currentColor)$/;

export function sanitizeColor(color?: string): string | undefined {
  if (!color) return undefined;
  const trimmed = color.trim();
  return SAFE_COLOR_REGEX.test(trimmed) ? trimmed : undefined;
}

export type SurfaceStyle = 'solid' | 'transparent' | 'tinted' | 'bordered' | 'elevated';

export function resolveSurfaceClass(surface?: SurfaceStyle): string {
  switch (surface) {
    case 'transparent':
      return 'bg-transparent border-transparent shadow-none';
    case 'tinted':
      return 'bg-[var(--cf-surface-muted)] border border-transparent';
    case 'bordered':
      return 'bg-[var(--cf-surface)] border border-[var(--cf-border)]';
    case 'elevated':
      return 'bg-[var(--cf-surface-elevated)] border border-[var(--cf-border)] shadow-[var(--cf-shadow-soft)]';
    case 'solid':
    default:
      return 'bg-[var(--cf-surface)] border border-[var(--cf-border)]';
  }
}

export function sanitizeUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return trimmed;
  }
  if (/^(https?:\/\/|mailto:|blob:|data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,)/i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}
