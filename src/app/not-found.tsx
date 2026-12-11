import Link from 'next/link'
import { PageHero } from '@/components/site/page-hero'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <>
      <PageHero eyebrow="Error 404" title="Page not found." lead="That link went somewhere else.">
        <div className="flex justify-center">
          <Button asChild size="lg">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </PageHero>
      <div className="h-24" />
    </>
  )
}
