import { execFileSync } from 'node:child_process'
const run = (args, input) =>
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { input, maxBuffer: 100e6 })
const w = 760,
  h = 504
for (let sheet = 1; sheet <= 5; sheet++) {
  const n = sheet <= 3 ? 2 : 4
  for (let j = 0; j < n * n; j++) {
    let i = (sheet - 1) * 4 + j
    let prefix = 'public/media/' + (n === 2 ? 'pair-' + i : 'post-' + ((sheet - 4) * 16 + j))
    run([
      '-i',
      'art/' + sheet + '.png',
      '-vf',
      `scale=1536:1024,crop=${1536 / n - 8}:${1024 / n - 8}:${((j % n) * 1536) / n + 4}:${(Math.floor(j / n) * 1024) / n + 4}`,
      '-q:v',
      '2',
      prefix + '.jpg',
    ])
    if (n !== 2) continue
    const img = run(['-i', prefix + '.jpg', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    const frames = Buffer.alloc(img.length * 120)
    const tau = Math.PI * 2
    for (let f = 0; f < 120; f++) {
      const u = f / 120,
        t = u * tau,
        pixels = frames.subarray(f * img.length, (f + 1) * img.length)
      img.copy(pixels)
      function glow(x, y, rx, ry, power, r = 255, g = 200, b = 120) {
        for (let py = Math.max(0, Math.floor(y - ry)); py < Math.min(h, y + ry); py++) {
          for (let px = Math.max(0, Math.floor(x - rx)); px < Math.min(w, x + rx); px++) {
            let v = 1 - ((px - x) / rx) ** 2 - ((py - y) / ry) ** 2
            if (v <= 0) continue
            v = v * v * power
            let a = (py * w + px) * 3
            pixels[a] = Math.min(255, pixels[a] + v * r)
            pixels[a + 1] = Math.min(255, pixels[a + 1] + v * g)
            pixels[a + 2] = Math.min(255, pixels[a + 2] + v * b)
          }
        }
      }
      if (i === 0) {
        for (let k = 1; k <= 55; k++) {
          const s = (u * (3 + (k % 6)) + k * 0.389) % 1
          glow(
            575 + s * 230,
            351 - s * ((k * 39) % 95) + 45 * s * s,
            3 + (k % 6),
            1.5,
            Math.sin(s * Math.PI),
            255,
            140,
            32,
          )
          if (k < 14)
            glow(
              571 + s * 255,
              280 - s * 170 + 40 * Math.sin(k),
              97,
              101,
              0.045 * Math.sin(s * Math.PI),
              231,
              232,
              245,
            )
        }
        glow(310, 279, 108, 20, 0.25 + 0.09 * Math.sin(6 * t), 180, 210, 255)
      }
      if (i === 1) {
        for (let k = 0; k < 15; k++) {
          let s = (5 * u + 0.167 * k) % 1
          glow(
            387 - 235 * s + 32 * Math.sin(k * 15),
            293 + 230 * s,
            61 + s * 30,
            69 + s * 30,
            (0.14 + 0.08 * Math.cos(16 * t + k)) * Math.sin(Math.PI * s),
            255,
            120,
            15,
          )
        }
      }
      if (i === 6)
        glow(365, 190, 520, 390, 0.43 * Math.pow(Math.max(0, Math.cos(2 * t)), 30), 176, 188, 255)
      if (i === 7) glow(291, 65, 270, 185, 0.18 + 0.09 * Math.cos(t))
      if (i === 8) glow(70 + 620 * u, 119 + 51 * u, 90, 17, 0.38 * Math.sin(Math.PI * u))
      if (i === 11)
        for (let k = 0; k < 15; k++) {
          let p = Math.pow(Math.max(0, Math.sin(2 * t + k * 18)), 10)
          let x = 100 + ((k * 109) % 590),
            y = 44 + ((k * 151) % 320)
          glow(x, y, 25, 2, p, 160, 210, 255)
          glow(x, y, 2, 25, p, 160, 210, 255)
          glow(x, y, 51, 51, 0.23 * p, 150, 180, 255)
        }
      if ([2, 3, 4, 5, 9, 10].includes(i))
        for (let k = 0; k < 80; k++) {
          let s = (u * (1 + (k % 2)) + k * 0.2562) % 1,
            x = (k * 193 + s * 44) % 760
          if (i === 2)
            glow(x, s * h, 2 + (k % 3), 3 + (k % 3), 0.44 * Math.sin(s * Math.PI), 210, 231, 255)
          if (i === 3 && x > 448)
            glow(x, (k * 41) % 275, 22, 17, 0.5 * Math.pow(Math.max(0, Math.sin(t + k * 2)), 30))
          if (i === 4 || i === 5) glow(x, 380 - 290 * s, 1.7, 1.7, 0.36 * Math.sin(s * Math.PI))
          if (i === 9) glow(x, 322 + ((k * 71) % 140), 14, 2, 0.5 * Math.sin(s * Math.PI) ** 6)
          if (i === 10)
            glow(x, 500 - 134 * Math.sin(Math.PI * s), 2, 4, 0.64 * Math.sin(s * Math.PI), 190, 222, 250)
        }
    }
    run(
      [
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        '-s',
        w + 'x' + h,
        '-r',
        '24',
        '-i',
        '-',
        '-vf',
        `scale=3040:2016,zoompan=z='1.001+0.033*(1-cos(on*PI/60))':x='iw/2-iw/zoom/2':y='(ih-ih/zoom)*${i === 1 || i === 4 ? 0.15 : 0.5}':d=1:s=760x504:fps=24,format=yuv420p`,
        '-preset',
        'fast',
        '-crf',
        '19',
        '-vcodec',
        'libx264',
        '-movflags',
        '+faststart',
        prefix + '.mp4',
      ],
      frames,
    )
    console.log(prefix)
  }
}
