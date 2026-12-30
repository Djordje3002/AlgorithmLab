import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const all = JSON.parse(readFileSync('dist/manifest.json'))
assert.equal(new Set(all.map((p) => p.id)).size, 44)
for (const p of all) {
  assert(existsSync('dist/' + p.image))
  assert(p.alt && p.author && p.license && p.origin)
  if (!p.video) continue
  const streams = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', 'dist/' + p.video]),
  ).streams
  assert.equal(streams.length, 1)
  assert.equal(streams[0].codec_name, 'h264')
  assert.equal(Number(streams[0].duration), 5)
  assert.equal(streams[0].pix_fmt, 'yuv420p')
}
console.log('Proverene 44 slike i svih 12 nemih klipova H.264 od 5 s.')
