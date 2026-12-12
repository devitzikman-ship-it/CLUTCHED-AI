'use client'

import { ArrowDownToLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/components/site/auth-provider'

export function DownloadButton({ variant = 'ring', size = 'lg' }: { variant?: 'ring' | 'solid'; size?: 'lg' }) {
  const { status, openAuth } = useAuth()

  const handleClick = () => {
    if (status === 'signedIn') {
      window.location.assign('/api/download')
    } else {
      openAuth({
        title: 'Create your account',
        description: 'Sign up to pick a plan and start using Clutched.',
        onSuccess: () => {
          window.location.assign('/pricing')
        },
      })
    }
  }

  return (
    <Button size={size} variant={variant} onClick={handleClick}>
      <ArrowDownToLine className="size-5" aria-hidden />
      Download for Mac
    </Button>
  )
}
