import { learn, zeros } from './learn'
import { rank } from './rank'
import { difference } from './metrics'
import { posts, pairs } from './catalog'

export function newPair(index: number, hidden: number[]) {
  const available = pairs.filter((pair) => pair.every((p) => !hidden.includes(p.topic)))
  const plan = available[index % available.length]
  return plan.map(
    (p, k) =>
      posts[
        8 * p.topic + ((Math.floor(index / available.length) + (index % available.length) + 3 * k) % 8)
      ],
  )
}

export function realities(seed = 2027) {
  let a = zeros(),
    b = zeros()
  function step(w: number[], u: number) {
    const [x, y] = Array.from(new Set(rank(w).map((p) => p.topic)))
      .slice(0, 2)
      .sort()
    return learn(w, u < 0.5 ? x : y, u < 0.5 ? y : x).after
  }
  return Array.from({ length: 51 }, (_, i) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const u = seed / 4294967296
    a = step(a, i ? u : 0)
    b = step(b, i ? u : 1)
    const left = rank(a).slice(0, 8),
      right = rank(b).slice(0, 8)
    return { left, right, shared: 8 - difference(left, right), u }
  })
}
