'use client'

import dynamic from 'next/dynamic'

const SupportChat = dynamic(() => import('@/components/site/support-chat').then((m) => m.SupportChat), { ssr: false })

export function SupportChatLazy() {
  return <SupportChat />
}
