const DEFAULTS = {
  apiKey: '',
  enabled: true,
  autoAdvance: true,
  autoAnswer: true,
  speed: 'fast',       // 'careful' | 'fast' | 'instant'
  delayMin: 200,
  delayMax: 800,
  platform: null,
  stats: { answered: 0, advanced: 0, timesSaved: 0 },
}

export async function get(key) {
  const result = await chrome.storage.local.get(key)
  return result[key] ?? DEFAULTS[key]
}

export async function getAll() {
  const result = await chrome.storage.local.get(null)
  return { ...DEFAULTS, ...result }
}

export async function set(obj) {
  return chrome.storage.local.set(obj)
}

export async function incrementStat(key, amount = 1) {
  const stats = await get('stats')
  stats[key] = (stats[key] || 0) + amount
  await set({ stats })
  return stats
}

export const SPEED_CONFIGS = {
  careful: { min: 1500, max: 3000, label: 'Careful', desc: 'Human-like delays' },
  fast:    { min: 300,  max: 800,  label: 'Fast',    desc: 'Quick but natural' },
  instant: { min: 50,   max: 150,  label: 'Instant', desc: 'Maximum speed'    },
}
