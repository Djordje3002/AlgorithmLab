import reels from '../public/reels.json'
import { zeros } from './learn'
export { reels }
export const points = { like: 1.25, skip: -0.55, less: -2.2 }
export type Signal = keyof typeof points
export type FeedState = {
  base: number[]
  path: number[]
  cursor: number
  signals: Partial<Record<number, Signal>>
  blocked: number[]
  last?: { topic: number; action: Signal | 'undo'; before: number; after: number }
}
export function start(base = zeros()): FeedState {
  const topic = base.indexOf(Math.max(...base))
  return {
    base,
    path: [reels.findIndex((p) => p.topic === topic)],
    cursor: 0,
    signals: {},
    blocked: zeros(),
  }
}
export function profile(s: FeedState) {
  const scores = s.base.slice()
  const counts = { like: 0, skip: 0, less: 0 }
  for (const [id, a] of Object.entries(s.signals)) {
    if (!a) continue
    scores[reels[+id].topic] += points[a]
    counts[a]++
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
    const boost = t === current && s.signals[path.at(-1)!] === 'like' ? 0.8 : 0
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
function record(s: FeedState, a: Signal | 'undo'): FeedState {
  const id = s.path[s.cursor],
    topic = reels[id].topic
  if (s.signals[id] === a) return s
  const signals = { ...s.signals }
  if (a === 'undo') delete signals[id]
  else signals[id] = a
  const path = s.path.slice(0, s.cursor + 1)
  const blocked = zeros()
  path.forEach((item, i) => {
    if (signals[item] === 'less') blocked[reels[item].topic] = i + 5
  })
  const next = { ...s, path, signals, blocked }
  return {
    ...next,
    last: {
      action: a,
      topic,
      before: profile(s).percentages[topic],
      after: profile(next).percentages[topic],
    },
  }
}
export type Command = Signal | 'next' | 'back' | 'heart'
export function react(s: FeedState, cmd: Command): FeedState {
  if (cmd === 'back') return { ...s, cursor: Math.max(0, s.cursor - 1) }
  const old = s.signals[s.path[s.cursor]]
  if (cmd === 'heart') return record(s, 'like')
  if (cmd === 'like') return record(s, old === 'like' ? 'undo' : 'like')
  const next = cmd === 'next' ? (old ? s : record(s, 'skip')) : record(s, cmd)
  const cursor = next.cursor + 1
  const path = cursor < next.path.length ? next.path : [...next.path, forecast(next, 1)[0]]
  return { ...next, cursor, path }
}
