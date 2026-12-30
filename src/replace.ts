import { compare, type Item } from './rank'
import { metrics } from './metrics'
export function diversify(pool: Item[], minimum: number) {
  const list = pool.slice(0, 8),
    limit = metrics(pool).total
  const swaps: { out: Item; incoming: Item; outRank: number; inRank: number; reason: string }[] = []
  while (metrics(list).total < Math.min(minimum, limit)) {
    const { counts } = metrics(list)
    const incoming = pool.find((p) => !counts[p.topic])!
    const out = list
      .slice()
      .reverse()
      .find((p) => counts[p.topic] > 1)!
    const outRank = list.indexOf(out) + 1
    list.splice(outRank - 1, 1, incoming)
    list.sort(compare)
    swaps.push({
      out,
      incoming,
      outRank,
      inRank: list.indexOf(incoming) + 1,
      reason:
        'Minimum je ' +
        minimum +
        '. Tema „' +
        incoming.theme +
        '“ je nedostajala. Njena najbolje rangirana objava zamenila je poslednju objavu čija je tema već zastupljena više puta.',
    })
  }
  for (const swap of swaps) {
    swap.inRank = list.indexOf(swap.incoming) + 1
    swap.outRank = pool.indexOf(swap.out) + 1
  }
  return { list, swaps, limit }
}
