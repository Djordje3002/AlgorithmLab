import { expect, test } from 'vitest'
import { pairs, example, posts } from '../src/catalog'
import { replay, stats } from '../src/learn'
import { rank } from '../src/rank'
import { metrics, difference } from '../src/metrics'
import { diversify } from '../src/replace'
test('kontrolni primer', () => {
  const steps = replay(example)
  expect(steps[0].after).toEqual([0.3, -0.3, 0, 0])
  const { weights, seen } = stats(steps)
  expect(seen).toEqual([3, 3, 3, 3])
  expect(weights.map((n) => +n.toFixed(6))).toEqual([0.725212, 0.3, -0.3, -0.725212])
  const pool = rank(weights)
  expect(metrics(pool.slice(0, 8)).counts).toEqual([5, 3, 0, 0])
  expect(metrics(diversify(pool, 4).list).counts).toEqual([4, 2, 1, 1])
  expect(
    new Set(
      pairs.map((p) =>
        p
          .map((a) => a.topic)
          .sort()
          .join(),
      ),
    ).size,
  ).toBe(6)
  expect(new Set(posts.map((p) => p.id)).size).toBe(32)
})
test('64 istorije × 4 minimuma', () => {
  const distribution = [0, 0, 0, 0, 0]
  for (let i = 0; i < 64; i++) {
    const steps = replay(pairs.map((_, k) => (i >> k) & 1))
    const pool = rank(stats(steps).weights),
      original = structuredClone(pool),
      left = pool.slice(0, 8)
    const initial = metrics(left).total
    distribution[initial]++
    for (const n of [1, 2, 3, 4]) {
      const { list, swaps } = diversify(pool, n)
      expect(new Set(list.map((p) => p.id)).size).toBe(8)
      expect(metrics(list).total).toBe(Math.max(n, initial))
      expect(difference(left, list)).toBe(swaps.length)
      expect(swaps.length).toBe(Math.max(0, n - initial))
      expect(pool).toEqual(original)
      expect(list.every((p) => original.some((q) => p.id === q.id && p.score === q.score))).toBe(true)
      expect(diversify(pool, 1).list).toEqual(left)
    }
  }
  expect(distribution.slice(2)).toEqual([24, 34, 6])
})
import { realities, newPair } from '../src/simulation'
test('konačni rang svake zamene i primer bez promene', () => {
  const pool = rank(stats(replay(example)).weights)
  const { swaps, list } = diversify(pool, 4)
  for (const s of swaps) {
    expect(pool[s.outRank - 1]).toBe(s.out)
    expect(list[s.inRank - 1]).toBe(s.incoming)
  }
  expect(diversify(rank(stats(replay([1, 0, 0, 1, 0, 0])).weights), 4).swaps).toHaveLength(0)
})
test('preskok, filteri i simulacije su odvojeni', () => {
  const pair = newPair(10, [0, 2])
  expect(pair[0].topic).not.toEqual(pair[1].topic)
  expect(stats(replay([-1], [pair])).weights).toEqual([0, 0, 0, 0])
  expect(diversify(rank([0, 0, 0, 0], [0, 2]), 4).limit).toBe(2)
  const s = realities()
  expect(s).toHaveLength(51)
  expect(s[0].left[0].topic).toBe(0)
  expect(s[0].right[0].topic).toBe(1)
  expect(realities()).toEqual(s)
})
