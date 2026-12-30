import { posts } from './catalog'
export function rank(weights: number[], hidden: number[] = []) {
  return posts
    .filter((p) => !hidden.includes(p.topic))
    .map((p) => ({ ...p, j: p.j!, score: Number((weights[p.topic] - 0.2 * p.j!).toFixed(9)) }))
    .sort(compare)
}
export type Item = ReturnType<typeof rank>[number]
export function compare(a: { score: number; topic: number; j: number }, b: typeof a) {
  return b.score - a.score || a.topic - b.topic || a.j - b.j
}
