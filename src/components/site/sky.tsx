import { cn } from '@/lib/cn'

/**
 * Sky backdrops. Every glass surface sits on one.
 *  page: the fixed four color mesh behind the whole site (mounted once in the layout).
 *        One layer of four radial gradients, drifting by transform. Cheap to paint.
 *  hero: the horizon gradient that fills the top of a page. Parent must be relative.
 */
export function Sky({ variant, className }: { variant: 'page' | 'hero'; className?: string }) {
  if (variant === 'hero') {
    return (
      <div
        aria-hidden
        className={cn(
          'sky-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-[linear-gradient(to_bottom,var(--c-horizon-0),var(--c-horizon-1)_28%,var(--c-horizon-2)_58%,var(--c-horizon-3)_82%,var(--c-horizon-4))]',
          className,
        )}
      />
    )
  }
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="mesh-layer" />
    </div>
  )
}
