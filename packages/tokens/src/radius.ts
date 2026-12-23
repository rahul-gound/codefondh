export const radius = {
  none: '0px',
  square: '2px',
  xs: '4px',
  sm: '6px',
  md: '10px',
  rounded: '10px',
  lg: '14px',
  squircle: '18px',
  xl: '20px',
  '2xl': '28px',
  pill: '9999px',
  circle: '9999px',
} as const;

export type ShapePreset = 'none' | 'square' | 'rounded' | 'squircle' | 'pill' | 'circle' | 'custom';
