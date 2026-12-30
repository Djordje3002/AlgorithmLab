import type { Item } from './rank'
import { zeros } from './learn'
export function metrics(list: Item[]) {
  const counts = zeros()
  for (const p of list) counts[p.topic]++
  const max = Math.max(...counts)
  const leaders = counts.flatMap((n, i) => (n === max ? [i] : []))
  return { counts, leaders, share: max / list.length, total: counts.filter(Boolean).length }
}
export const difference = (left: Item[], right: Item[]) =>
  left.filter((a) => !right.some((b) => b.id === a.id)).length
