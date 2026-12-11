'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { StateView } from '@/components/ui/state-view'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="wrap pb-24 pt-[calc(var(--nav-h)+80px)]">
      <div className="glass-panel mx-auto max-w-[34rem]">
        <StateView
          state="error"
          title="Something broke"
          description="That was on us. Try again, and it should work."
          action={<Button onClick={reset}>Try again</Button>}
        />
      </div>
    </section>
  )
}
