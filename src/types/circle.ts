export interface Circle {
  id: string;
  name: string;
  color: string;
  children: Circle[];
}

export interface CircleNode extends Circle {
  x?: number;
  y?: number;
  r?: number;
  depth?: number;
  parent?: CircleNode | null;
}

export const DEFAULT_COLOR = '#95a5a6';

export const PRESET_COLORS = [
  '#3498db', // Blue
  '#e74c3c', // Red
  '#2ecc71', // Green
  '#f39c12', // Orange
  '#9b59b6', // Purple
  '#1abc9c', // Teal
  '#e91e63', // Pink
  '#00bcd4', // Cyan
  '#ff9800', // Amber
  '#795548', // Brown
];

export const AVAILABLE_FONTS = [
  { name: 'Inter', value: 'Inter' },
  { name: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
  { name: 'DM Sans', value: 'DM Sans' },
  { name: 'Outfit', value: 'Outfit' },
  { name: 'Sora', value: 'Sora' },
] as const;

export type FontName = typeof AVAILABLE_FONTS[number]['value'];
