import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

const SUBJECTS = ['math', 'science', 'english', 'history', 'economics', 'psychology', 'computer-science', 'spanish', 'finance', 'physics']
const PLATFORMS = ['canvas', 'edgenuity', 'blackboard', 'google-classroom', 'schoology', 'mcgraw-hill', 'pearson', 'webassign']
const COMPETITORS = ['monsterbrowser', 'edgepro', 'brainly', 'chegg', 'coursehero']

const STATIC_ROUTES = [
  { path: '', priority: 1, freq: 'daily' as const },
  { path: '/pricing', priority: 0.9, freq: 'weekly' as const },
  { path: '/download', priority: 0.9, freq: 'weekly' as const },
  { path: '/auto', priority: 0.9, freq: 'weekly' as const },
  { path: '/signup', priority: 0.9, freq: 'weekly' as const },
  { path: '/brain', priority: 0.8, freq: 'weekly' as const },
  { path: '/sms', priority: 0.8, freq: 'weekly' as const },
  { path: '/compare', priority: 0.8, freq: 'weekly' as const },
  { path: '/changelog', priority: 0.6, freq: 'monthly' as const },
  { path: '/docs/install', priority: 0.6, freq: 'monthly' as const },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticPages = STATIC_ROUTES.map(r => ({
    url: `${site.url}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }))

  const subjectPages = SUBJECTS.map(s => ({
    url: `${site.url}/subjects/${s}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const platformPages = PLATFORMS.map(p => ({
    url: `${site.url}/platforms/${p}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const comparisonPages = COMPETITORS.map(c => ({
    url: `${site.url}/compare/${c}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticPages, ...subjectPages, ...platformPages, ...comparisonPages]
}
