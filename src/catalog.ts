import data from '../public/manifest.json'
export type Post = (typeof data)[number]
export const topics = ['Automobili', 'Nauka', 'Putovanja', 'Sport']
export const mathTopic = topics.length
export const feedTopics = [...topics, 'Matematika']
export const samples = data.filter((p) => p.video)
export const posts = data.filter((p) => !p.video)
export const pairs = Array.from({ length: 6 }, (_, i) => samples.slice(2 * i, 2 * i + 2))
export const example = [0, 0, 1, 0, 0, 1]
