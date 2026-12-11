import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

const ROUTES = ['', '/pricing', '/download', '/changelog', '/docs/install'] as const

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((path) => ({
    url: `${site.url}${path}`,
    lastModified: new Date('2026-12-03'),
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }))
}
