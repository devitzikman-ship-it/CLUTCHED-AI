import { createElement, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type GlassTone = 'chip' | 'field' | 'card' | 'panel' | 'overlay' | 'bar'

const TONE: Record<GlassTone, string> = {
  chip: 'glass-chip',
  field: 'glass-field',
  card: 'glass-card',
  panel: 'glass-panel',
  overlay: 'glass-overlay',
  bar: 'glass-bar',
}

export function glassClass(tone: GlassTone): string {
  return TONE[tone]
}

type GlassProps = HTMLAttributes<HTMLElement> & {
  tone?: GlassTone
  as?: 'div' | 'section' | 'article' | 'li' | 'header' | 'aside' | 'nav' | 'figure'
  children?: ReactNode
}

/** The only way to put glass on a surface. Values come from design/tokens.json. */
export function Glass({ tone = 'card', as = 'div', className, children, ...props }: GlassProps) {
  return createElement(as, { ...props, className: cn(TONE[tone], className) }, children)
}
