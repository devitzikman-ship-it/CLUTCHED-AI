import { ImageIcon } from 'lucide-react'

type Props = { step: number; label: string }

/** 16:10 frame that holds a spot for a real capture. Drop images into public/docs. */
export function ScreenshotPlaceholder({ step, label }: Props) {
  return (
    <figure data-screenshot-placeholder={`step-${step}`} className="glass-card overflow-hidden p-3">
      <div className="grid aspect-[16/10] place-items-center rounded-field border border-dashed border-divider bg-glass-fill-strong">
        <div className="flex flex-col items-center gap-2 px-4 text-center">
          <span className="glass-chip grid size-12 place-items-center rounded-full">
            <ImageIcon className="size-5 text-ink-3" aria-hidden />
          </span>
          <p className="t-label text-ink">Screenshot: {label}</p>
          <p className="t-caption text-ink-3">public/docs/step-{step}.png</p>
        </div>
      </div>
      <figcaption className="sr-only">Placeholder screenshot for step {step}: {label}</figcaption>
    </figure>
  )
}
