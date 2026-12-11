import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <section className="wrap pb-24 pt-[calc(var(--nav-h)+64px)]" aria-busy="true" aria-label="Loading">
      <div className="mx-auto flex max-w-[40rem] flex-col items-center gap-5">
        <Skeleton className="h-7 w-32 rounded-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-6 w-2/3" />
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-56 rounded-card" />
        ))}
      </div>
    </section>
  )
}
