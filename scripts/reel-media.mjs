import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
// Source frames in public/media are also the posters. Re-render one topic or all four.
const ff = (args, input) =>
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { input, maxBuffer: 64e6 })
const fx = [
  'rain dust rain spark dust glow rain glow dust',
  'stars snow spark glow water eclipse snow water stars',
  'petal mist dust rain glow dust glow mist glow',
  'mist mist dust snow mist dust dust mist mist',
].map((line) => line.split(' '))
const W = 330,
  H = 498,
  fps = 24,
  count = fps * 6
for (let t = 0; t < 4; t++) {
  if (process.argv[2] !== undefined && Number(process.argv[2]) !== t) continue
  for (let k = 0; k < 9; k++) {
    const base = 'public/media/reel-' + t + '-' + k,
      mode = fx[t][k]
    const source = process.argv[3]
    if (source)
      ff([
        '-i',
        source,
        '-vf',
        'scale=1026:1536,crop=330:498:' + ((k % 3) * 342 + 6) + ':' + (Math.floor(k / 3) * 512 + 7),
        '-q:v',
        '1',
        base + '.jpg',
      ])
    if (!existsSync(base + '.jpg')) throw Error(base)
    const raw = ff(['-i', base + '.jpg', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    const frames = Buffer.alloc(raw.length * count)
    for (let f = 0; f < count; f++) {
      const u = f / count,
        a = u * Math.PI * 2,
        b = frames.subarray(f * raw.length, (f + 1) * raw.length)
      raw.copy(b)
      function light(x, y, rx, ry, strength, r = 215, g = 237, blue = 255) {
        for (let j = Math.max(0, Math.floor(y - ry)); j <= Math.min(H - 1, y + ry); j++) {
          const dy = ((j - y) / ry) ** 2
          for (let i = Math.max(0, Math.floor(x - rx)); i <= Math.min(W - 1, x + rx); i++) {
            const q = 1 - dy - ((i - x) / rx) ** 2
            if (q <= 0) continue
            const v = q * q * strength,
              l = (j * W + i) * 3
            b[l] = Math.min(255, b[l] + r * v)
            b[l + 1] = Math.min(255, b[l + 1] + g * v)
            b[l + 2] = Math.min(255, b[l + 2] + blue * v)
          }
        }
      }
      for (let i = 1; i < 100; i++) {
        let p = (i * 0.618033 + u * (1 + (i % 2))) % 1,
          x = (i * 97) % W,
          y = (i * 197) % H,
          z = ((i % 9) + 2) / 10
        const strength = Math.sin(p * Math.PI)
        if (mode === 'rain') {
          const v = (u * (6 + (i % 7)) + i * 0.5123) % 1
          light(x - 8 * v, v * H, 0.8 + z, 4 + 11 * z, 0.32 * z)
        }
        if (mode === 'stars') {
          light(x, y, 2 * z, 2 * z, Math.sin(p * Math.PI) ** 8)
          if (i % 10 === 0) light(x, y, 11, 1, 0.5 * strength ** 16)
        }
        if (mode === 'spark')
          light(x + 18 * Math.sin(i + p * 3), H * (1 - p), 1 + z, 3 * z, 0.84 * strength, 255, 119, 24)
        if (mode === 'snow' || mode === 'petal')
          light(
            x + 15 * Math.cos(i + p * 8),
            p * H,
            mode === 'snow' ? 3 * z : 5 * z,
            2 * z,
            0.6 * strength,
            255,
            mode === 'snow' ? 255 : 146,
            210,
          )
        if (mode === 'mist' || mode === 'water') {
          light(x + 15 * p, y - 48 * p, 2.4 * z, 2.4 * z, 0.55 * strength)
          if (i < 6) light(x + 65 * Math.cos(a + i), y + 15 * Math.sin(a + i), 86, 96, 0.07 * strength)
        }
        if (mode === 'dust') light(x + 41 * p, y - 23 * p, z * 2, z * 2, strength * 0.52, 255, 201, 115)
      }
      if (t === 0 && k === 0)
        for (const x of [78, 235]) light(x, 204, 55, 9, 0.35 + 0.2 * Math.cos(a * 2))
      if (mode === 'glow' || mode === 'eclipse' || mode === 'dust') {
        const x = mode === 'eclipse' ? 154 + 60 * Math.cos(a) : W * (0.5 + 0.55 * Math.sin(a))
        light(x, 185 + 45 * Math.cos(a), 115, 134, 0.16 + 0.08 * Math.cos(a), 255, 198, 118)
        light(x, 185 + 45 * Math.cos(a), 135, 3, 0.14, 255, 203, 148)
      }
    }
    ff(
      [
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        '-s',
        W + 'x' + H,
        '-r',
        '24',
        '-i',
        '-',
        '-vf',
        "scale=1320:1992,zoompan=z='1.045+0.044*cos(on*PI/72)':x='(iw-iw/zoom)*(0.50+0.35*sin(on*PI/72))':y='(ih-ih/zoom)/2':d=1:s=396x598:fps=24,format=yuv420p",
        '-c:v',
        'libx264',
        '-crf',
        '21',
        '-preset',
        'fast',
        '-movflags',
        '+faststart',
        '-an',
        base + '.mp4',
      ],
      frames,
    )
    console.log(base)
  }
}
