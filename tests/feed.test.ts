import { it, expect } from 'vitest'
import { start, react, forecast, profile, reels } from '../src/feed'
it('has 10 distinct clips per topic', () => {
  expect(new Set(reels.map((p) => p.video)).size).toBe(40)
  for (let i = 0; i < 4; i++) expect(reels.filter((p) => p.topic === i)).toHaveLength(10)
})
it('updates the queue immediately and toggles a like exactly once', () => {
  const s = start(),
    liked = react(s, 'like')
  expect(profile(s).percentages).toEqual([25, 25, 25, 25])
  expect(profile(liked).percentages[0]).toBeGreaterThan(25)
  expect(forecast(liked).filter((i) => reels[i].topic === 0).length).toBeGreaterThan(
    forecast(s).filter((i) => reels[i].topic === 0).length,
  )
  expect(react(liked, 'heart')).toEqual(liked)
  expect(profile(react(liked, 'like'))).toEqual(profile(s))
  const moved = react(liked, 'next')
  expect(moved.path[1]).toEqual(forecast(liked)[0])
  expect(reels[moved.path[1]].topic).toEqual(0)
  expect(profile(moved)).toEqual(profile(liked))
})
it('distinguishes skips and explicit rejection and avoids duplicate votes on replay', () => {
  const s = start(),
    skip = react(s, 'next'),
    less = react(s, 'less')
  expect(profile(skip).percentages[0]).toBeLessThan(25)
  expect(profile(less).percentages[0]).toBeLessThan(profile(skip).percentages[0])
  expect(react(react(skip, 'back'), 'next')).toEqual(skip)
  expect(profile(react(react(skip, 'back'), 'like')).counts).toEqual({ like: 1, skip: 0, less: 0 })
  let x = less
  for (let n = 0; n < 4; n++) {
    expect(reels[x.path[x.cursor]].topic).not.toEqual(0)
    x = react(x, 'next')
  }
})
it('uses all 40 clips on a neutral scroll and remains usable afterwards', () => {
  let s = start()
  for (let i = 1; i < 40; i++) s = react(s, 'next')
  expect(new Set(s.path).size).toBe(40)
  for (let i = 0; i < 100; i++) {
    s = react(s, 'less')
    expect(s.path.at(-1)).not.toBe(s.path.at(-2))
    expect(profile(s).percentages.reduce((a, b) => a + b)).toBe(100)
  }
})
it('seeds the feed with the leading topic of the introductory experiment', () => {
  expect(reels[start([0, 0, 0.6, -0.6]).path[0]].topic).toBe(2)
})
