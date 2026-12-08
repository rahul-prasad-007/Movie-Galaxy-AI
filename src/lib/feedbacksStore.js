/** Demo + user feedback — user entries in sessionStorage, merged for the list view. */
const STORAGE_KEY = 'movie-galaxy-user-feedbacks-v1'

export const DEMO_FEEDBACKS = [
  {
    id: 'demo-1',
    name: 'Maya R.',
    rating: 5,
    message:
      'Voice search actually understood “cozy sci-fi” and nailed three perfect picks. The mood flow is chef’s kiss.',
    createdAt: Date.parse('2026-04-18T14:20:00'),
  },
  {
    id: 'demo-2',
    name: 'Chris V.',
    rating: 5,
    message:
      'Trailers load fast and the AI explanations feel human. Finally an app that doesn’t throw random blockbusters at me.',
    createdAt: Date.parse('2026-04-14T09:05:00'),
  },
  {
    id: 'demo-3',
    name: 'Sam & Lee',
    rating: 4,
    message:
      'Watchlist + recommendations sync great. Would love more indie filters but overall our movie nights are sorted.',
    createdAt: Date.parse('2026-04-09T19:40:00'),
  },
  {
    id: 'demo-4',
    name: 'Priya K.',
    rating: 5,
    message:
      'Tried AI mode on a rough day—got exactly the comfort film I needed. This is my new default before Netflix roulette.',
    createdAt: Date.parse('2026-04-04T11:15:00'),
  },
  {
    id: 'demo-5',
    name: 'Diego M.',
    rating: 4,
    message:
      'Clean UI, love the galaxy vibe. One star off until dark-only trailers on mobile get a toggle—otherwise stellar.',
    createdAt: Date.parse('2026-03-28T16:50:00'),
  },
]

function readUser() {
  if (typeof sessionStorage === 'undefined') return []
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function getMergedFeedbacks() {
  const user = readUser()
  const all = [...user, ...DEMO_FEEDBACKS]
  return all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
}

/**
 * @param {{ name: string, rating: number, message: string }} entry
 */
export function saveUserFeedback(entry) {
  if (typeof sessionStorage === 'undefined') return
  const list = readUser()
  list.unshift({
    ...entry,
    id: `user-${Date.now()}`,
    createdAt: Date.now(),
  })
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}
