import reels from '../public/reels.json'
import { feedTopics } from './catalog'
export { reels }
export const points = { like: 1.25, quick: -0.9, skip: -0.35, less: -2.2 }
export type Signal = keyof typeof points
export type FeedState = {
  base: number[]
  path: number[]
  cursor: number
  signals: Partial<Record<number, Signal>>
  watched: Partial<Record<number, number>>
  blocked: number[]
  last?: {
    id: number
    topic: number
    action: Signal | 'undo' | 'watch' | 'complete'
    before: number
    after: number
  }
}
export function start(seed: number[] = [], openingTopic?: number): FeedState {
  // The six introductory pairs cover four topics. Unseen topics start neutral.
  const base = feedTopics.map((_, i) => seed[i] ?? 0)
  const topic =
    openingTopic !== undefined && feedTopics[openingTopic]
      ? openingTopic
      : base.indexOf(Math.max(...base))
  return {
    base,
    path: [reels.findIndex((p) => p.topic === topic)],
    cursor: 0,
    signals: {},
    watched: {},
    blocked: feedTopics.map(() => 0),
  }
}
// Durations of the two local media sets are checked by scripts/verify.mjs.
export const duration = (id: number) => (reels[id].id.startsWith('reel-') ? 6 : 5)
export const fraction = (s: FeedState, id: number) => (s.watched[id] ?? 0) / duration(id)
function bonus(f: number) {
  return f >= 1 ? 1 : Math.max(0, (f - 0.5) * 1.4)
}
export function profile(s: FeedState) {
  const scores = s.base.slice()
  const counts = { like: 0, skip: 0, less: 0 }
  for (const [id, a] of Object.entries(s.signals)) {
    if (!a) continue
    scores[reels[+id].topic] += points[a]
    counts[a === 'quick' ? 'skip' : a]++
  }
  for (const key of Object.keys(s.watched)) {
    const id = Number(key)
    if (s.signals[id] !== 'less') scores[reels[id].topic] += bonus(fraction(s, id))
  }
  // Signed log compression followed by softmax, keeping all topics reachable.
  const weights = scores.map((x) => (x >= 0 ? 1 + x : 1 / (1 - x)))
  const sum = weights.reduce((a, b) => a + b)
  const shares = weights.map((w) => w / sum)
  const percentages = shares.map((x) => Math.floor(x * 100))
  const order = shares.map((x, i) => ({ i, f: x * 100 - percentages[i] })).sort((a, b) => b.f - a.f)
  const remainder = 100 - percentages.reduce((a, b) => a + b)
  for (const { i } of order.slice(0, remainder)) percentages[i]++
  return { shares, percentages, counts }
}
function recommend(s: FeedState, path: number[], shares: number[]) {
  const recent = path.slice(-7).map((i) => reels[i].topic)
  const current = recent.at(-1)
  const pool = reels
    .map((p, id) => ({ id, topic: p.topic, seen: path.lastIndexOf(id) }))
    .filter((p) => p.id !== path.at(-1))
  // Respect cooldowns first. When every topic is hidden, release the oldest one.
  const wait = (t: number) => Math.max(0, s.blocked[t] - path.length)
  const minWait = Math.min(...pool.map((p) => wait(p.topic)))
  const available = pool.filter((p) => wait(p.topic) === minWait)
  const fresh = available.filter((p) => p.seen === -1)
  const candidates = fresh.length ? fresh : available
  const priority = shares.map((ratio, t) => {
    const used = recent.filter((r) => r === t).length
    const id = path.at(-1)!
    const boost =
      t !== current || s.signals[id] === 'less'
        ? 0
        : s.signals[id] === 'like'
          ? 0.8
          : fraction(s, id) === 1
            ? 0.72
            : 0
    const repeat = t === current && recent.at(-2) === t ? 10 : 0
    return ratio * (recent.length + 1) - used + boost - repeat
  })
  return candidates.sort(
    (a, b) => priority[b.topic] - priority[a.topic] || a.seen - b.seen || a.id - b.id,
  )[0].id
}
export function forecast(s: FeedState, length = 5) {
  const path = s.path.slice()
  const { shares } = profile(s)
  while (path.length <= s.cursor + length) path.push(recommend(s, path, shares))
  return path.slice(s.cursor + 1, s.cursor + 1 + length)
}
function change(
  s: FeedState,
  next: FeedState,
  action: NonNullable<FeedState['last']>['action'],
): FeedState {
  const id = s.path[s.cursor],
    topic = reels[id].topic
  const continuing =
    (action === 'watch' || action === 'complete') && s.last?.action === 'watch' && s.last.id === id
  const before = continuing ? s.last!.before : profile(s).percentages[topic]
  const path = s.path.slice(0, s.cursor + 1)
  const blocked = feedTopics.map(() => 0)
  path.forEach((item, i) => {
    if (next.signals[item] === 'less') blocked[reels[item].topic] = i + 5
  })
  return {
    ...next,
    path,
    blocked,
    last: { id, topic, action, before, after: profile(next).percentages[topic] },
  }
}
// The player always starts at zero. Replays can extend the best view, never stack it.
export function watch(s: FeedState, id: number, seconds: number): FeedState {
  if (s.path[s.cursor] !== id || !Number.isFinite(seconds)) return s
  const value = Math.min(duration(id), seconds)
  if (value <= (s.watched[id] ?? 0)) return s
  const next = { ...s, watched: { ...s.watched, [id]: value } }
  if (s.signals[id] === 'less') return next
  const f = fraction(next, id),
    previous = s.signals[id]
  const recover = (previous === 'quick' && f >= 0.25) || (previous === 'skip' && f >= 0.5)
  if (recover) {
    next.signals = { ...s.signals }
    if (f < 0.5) next.signals[id] = 'skip'
    else delete next.signals[id]
  }
  if (!recover && bonus(f) === bonus(fraction(s, id))) return next
  return change(s, next, f === 1 ? 'complete' : 'watch')
}
function record(s: FeedState, a: Signal | 'undo'): FeedState {
  const id = s.path[s.cursor]
  if (s.signals[id] === a) return s
  const signals = { ...s.signals }
  if (a === 'undo') delete signals[id]
  else signals[id] = a
  return change(s, { ...s, signals }, a)
}
export type Command = 'like' | 'less' | 'next' | 'back' | 'heart'
export function react(s: FeedState, cmd: Command): FeedState {
  if (cmd === 'back') return { ...s, cursor: Math.max(0, s.cursor - 1) }
  const old = s.signals[s.path[s.cursor]]
  if (cmd === 'heart') return record(s, 'like')
  if (cmd === 'like') return record(s, old === 'like' ? 'undo' : 'like')
  const f = fraction(s, s.path[s.cursor])
  const next =
    cmd === 'less' ? record(s, 'less') : old || f >= 0.5 ? s : record(s, f < 0.25 ? 'quick' : 'skip')
  const cursor = next.cursor + 1
  const path = cursor < next.path.length ? next.path : [...next.path, forecast(next, 1)[0]]
  return { ...next, cursor, path }
}
