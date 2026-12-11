import Image from 'next/image'
import { cn } from '@/lib/cn'

type MarkProps = {
  className?: string
  /** Use the 768px file. For anything larger than about 96px. */
  large?: boolean
  priority?: boolean
}

/**
 * The mark: a glass speech bubble with an eye. A 3D render, cut out on a transparent background.
 * Sources live in design/brand and public/brand. Rebuild them with `pnpm brand`.
 */
export function LogoMark({ className, large, priority }: MarkProps) {
  return (
    <Image
      src={large ? '/brand/logo-768.webp' : '/brand/logo-256.webp'}
      alt=""
      width={large ? 768 : 256}
      height={large ? 768 : 256}
      unoptimized
      priority={priority}
      draggable={false}
      className={cn('size-11 shrink-0 select-none object-contain', className)}
    />
  )
}

export function Logo({ variant = 'full', className }: { variant?: 'full' | 'mark'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <LogoMark priority className="size-12" />
      {variant === 'full' ? (
        <span className="font-display text-[30px] font-black leading-none tracking-[-0.06em] text-ink">Clutched AI</span>
      ) : null}
    </span>
  )
}
