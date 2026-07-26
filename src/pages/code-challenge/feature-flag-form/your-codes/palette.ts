export const VARIATION_DOT_COLORS = [
  'bg-emerald-500',
  'bg-orange-500',
  'bg-rose-500',
  'bg-sky-500',
  'bg-violet-500',
]

export const UNKNOWN_VARIATION_DOT_COLOR = 'bg-slate-300 dark:bg-slate-600'

export function variationDotColor(index: number): string {
  if (!Number.isInteger(index) || index < 0) return UNKNOWN_VARIATION_DOT_COLOR
  return VARIATION_DOT_COLORS[index % VARIATION_DOT_COLORS.length]
}
