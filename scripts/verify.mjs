import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const all = JSON.parse(readFileSync('dist/manifest.json'))
assert.equal(new Set(all.map((p) => p.id)).size, 44)
const reels = JSON.parse(readFileSync('dist/reels.json'))
assert.equal(reels.length, 50)
assert.equal(new Set(reels.map((r) => r.video)).size, reels.length)
for (const p of reels) {
  assert(existsSync('dist/' + p.video))
  assert(existsSync('dist/' + p.image))
}
for (const p of [...all, ...reels.filter((r) => r.id.startsWith('reel-'))]) {
  assert(existsSync('dist/' + p.image))
  if (p.id.startsWith('reel-')) assert(p.title && p.caption && p.tag)
  else assert(p.alt && p.author && p.license && p.origin)
  if (!p.video) continue
  const streams = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', 'dist/' + p.video]),
  ).streams
  assert.equal(streams.length, 1)
  assert.equal(streams[0].codec_name, 'h264')
  assert.equal(Number(streams[0].duration), p.id.startsWith('reel-') ? 6 : 5)
  assert.equal(streams[0].pix_fmt, 'yuv420p')
}
console.log('Proverene slike i nemi H.264 klipovi za eksperiment i feed.')
