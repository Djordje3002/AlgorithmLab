import { pairs, type Post } from './catalog'
export const zeros = () => [0, 0, 0, 0]
export function learn(before: number[], a: number, b: number) {
  const p = 1 / (1 + Math.exp(before[b] - before[a]))
  const delta = 0.6 * (1 - p)
  const after = [...before]
  after[a] += delta
  after[b] -= delta
  return { before, after, p, delta }
}
export function replay(choices: number[], schedule: Post[][] = pairs) {
  let weights = zeros()
  return choices.map((choice, i) => {
    const pair = schedule[i],
      selected = pair[choice]
    const step = selected
      ? learn(weights, selected.topic, pair[1 - choice].topic)
      : { before: weights, after: weights, p: null, delta: 0 }
    weights = step.after
    return { ...step, pair, selected }
  })
}
export type History = ReturnType<typeof replay>
export function stats(history: History) {
  const seen = zeros(),
    wins = zeros(),
    weights = history.at(-1)?.after ?? zeros()
  for (const { pair, selected } of history) {
    pair.forEach((p) => seen[p.topic]++)
    if (selected) wins[selected.topic]++
  }
  const order = [0, 1, 2, 3].sort((a, b) => weights[b] - weights[a])
  return { seen, wins, weights, order, close: weights[order[0]] - weights[order[1]] < 0.1 }
}
