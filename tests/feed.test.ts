import { it, expect } from 'vitest'
import { start, react, forecast, profile, reels, watch, duration } from '../src/feed'
it('has 10 distinct clips per topic', () => {
  expect(new Set(reels.map((p) => p.video)).size).toBe(50)
  for (let i = 0; i < 5; i++) expect(reels.filter((p) => p.topic === i)).toHaveLength(10)
})
it('updates the queue immediately and toggles a like exactly once', () => {
  const s = start(),
    liked = react(s, 'like')
  expect(profile(s).percentages).toEqual([20, 20, 20, 20, 20])
  expect(profile(liked).percentages[0]).toBeGreaterThan(20)
  expect(forecast(liked, 10).filter((i) => reels[i].topic === 0).length).toBeGreaterThan(
    forecast(s, 10).filter((i) => reels[i].topic === 0).length,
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
  expect(profile(skip).percentages[0]).toBeLessThan(20)
  expect(profile(less).percentages[0]).toBeLessThan(profile(skip).percentages[0])
  expect(react(react(skip, 'back'), 'next')).toEqual(skip)
  expect(profile(react(react(skip, 'back'), 'like')).counts).toEqual({ like: 1, skip: 0, less: 0 })
  let x = less
  for (let n = 0; n < 4; n++) {
    expect(reels[x.path[x.cursor]].topic).not.toEqual(0)
    x = react(x, 'next')
  }
})
it('uses all 50 clips on a neutral scroll and remains usable afterwards', () => {
  let s = start()
  for (let i = 1; i < 50; i++) s = react(s, 'next')
  expect(new Set(s.path).size).toBe(50)
  for (let i = 0; i < 100; i++) {
    s = react(s, 'less')
    expect(s.path.at(-1)).not.toBe(s.path.at(-2))
    expect(profile(s).percentages.reduce((a, b) => a + b)).toBe(100)
  }
})
it('seeds the feed with the leading topic of the introductory experiment', () => {
  expect(reels[start([0, 0, 0.6, -0.6]).path[0]].topic).toBe(2)
})
it('rewards sustained attention live and changes the next recommendation on completion', () => {
  const s = start(),
    half = watch(s, 0, 3),
    partial = watch(half, 0, 4.5),
    full = watch(partial, 0, 6)
  expect(profile(half)).toEqual(profile(s))
  expect(profile(partial).percentages[0]).toBeGreaterThan(20)
  expect(profile(full).percentages[0]).toBeGreaterThan(profile(partial).percentages[0])
  expect(full.last).toMatchObject({ before: 20, after: 33, action: 'complete' })
  expect(reels[forecast(full)[0]].topic).toBe(0)
  expect(forecast(full, 10).filter((id) => reels[id].topic === 0).length).toBeGreaterThan(
    forecast(s, 10).filter((id) => reels[id].topic === 0).length,
  )
  expect(profile(react(full, 'next'))).toEqual(profile(full))
})
it('uses quarter and half boundaries and corrects a skip if the viewer comes back', () => {
  const forward = (n: number) => react(watch(start(), 0, n), 'next')
  const fast = forward(1.49),
    medium = forward(1.5),
    half = forward(3)
  expect(fast.last?.action).toBe('quick')
  expect(medium.last?.action).toBe('skip')
  expect(profile(fast).percentages[0]).toBeLessThan(profile(medium).percentages[0])
  expect(profile(half).counts.skip).toBe(0)
  const longer = watch(react(fast, 'back'), 0, 2)
  expect(profile(longer)).toEqual(profile(medium))
  expect(profile(watch(longer, 0, 6))).toEqual(profile(watch(start(), 0, 6)))
})
it('caps a clip at one complete viewing, filters stale events and handles both durations', () => {
  expect(new Set(reels.map((_, i) => duration(i)))).toEqual(new Set([5, 6]))
  const s = start(),
    full = watch(s, 0, 8)
  expect(full.watched[0]).toBe(6)
  expect(watch(full, 0, 2)).toBe(full)
  expect(watch(full, 0, 6)).toBe(full)
  expect(watch(full, 0, NaN)).toBe(full)
  const moved = react(full, 'next')
  expect(watch(moved, 0, 6)).toBe(moved)
  const old = { ...s, path: [9] }
  expect(watch(old, 9, 5).last?.action).toBe('complete')
})
it('combines a positive view with a like but respects explicit negative feedback', () => {
  const s = start(),
    full = watch(s, 0, 6),
    liked = react(full, 'like')
  expect(profile(liked).percentages[0]).toBeGreaterThan(profile(full).percentages[0])
  expect(profile(react(liked, 'like'))).toEqual(profile(full))
  expect(profile(react(liked, 'less'))).toEqual(profile(react(s, 'less')))
  expect(profile(react(react(watch(s, 0, 0.2), 'like'), 'next')).counts.skip).toBe(0)
})

it('keeps math neutral after six choices and reachable in a regular feed', () => {
  const seed = [0.5, 0.25, -0.25, -0.5]
  expect(start(seed).base).toEqual([...seed, 0])
  expect(start(seed).blocked).toHaveLength(5)
  expect(forecast(start()).map((i) => reels[i].topic)).toContain(4)
})
it('applies all signals and the four-post cooldown to mathematics', () => {
  const s = start([], 4),
    id = s.path[0]
  expect(reels[id].topic).toBe(4)
  const full = watch(s, id, duration(id))
  expect(profile(full).percentages[4]).toBeGreaterThan(20)
  expect(reels[forecast(full)[0]].topic).toBe(4)
  expect(profile(react(s, 'like')).percentages[4]).toBeGreaterThan(20)
  const skip = react(s, 'next'),
    less = react(s, 'less')
  expect(profile(skip).percentages[4]).toBeLessThan(20)
  expect(profile(less).percentages[4]).toBeLessThan(profile(skip).percentages[4])
  expect([less.path[1], ...forecast(less, 3)].every((i) => reels[i].topic !== 4)).toBe(true)
})
