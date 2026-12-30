// Optional renderer. Run with Node, sharp and FFmpeg (libx264).
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
const sharp = createRequire(import.meta.url)('sharp')
const { PI, sin, cos } = Math,
  tau = 2 * PI
const range = (n) => Array.from({ length: n }, (_, i) => i)
const sample = (n, fn) => range(n + 1).map((i) => fn(i / n))
const polar = (a, r, x = 262, y = 345) => [x + r * cos(a), y - r * sin(a)]
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t)
const colors = ['#ff78ac', '#56e6ff', '#ba91ff', '#ffbd62', '#6dffce']
function draw(k, t) {
  const a = t * tau,
    c = colors[k % 5],
    d = colors[(k + 1) % 5],
    w = '#f7fbff'
  let pieces = ''
  function line(pts, color = c, width = 4, opacity = 1, fill = 'none', extra = '') {
    pieces +=
      '<polyline points="' +
      pts.map((pt) => pt.map((x) => x.toFixed(2)).join(',')).join(' ') +
      '" stroke="' +
      color +
      '" stroke-width="' +
      width +
      '" opacity="' +
      opacity +
      '" fill="' +
      fill +
      '" ' +
      extra +
      '/>'
  }
  function dot([x, y], color = w, r = 7) {
    pieces +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r * 2.6 +
      '" fill="' +
      color +
      '" opacity=".16"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r +
      '" fill="' +
      color +
      '"/>'
  }
  function label(str, x, y, color = w, size = 34) {
    pieces +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" fill="' +
      color +
      '" font-family="Arial, sans-serif" font-size="' +
      size +
      '" font-weight="bold" text-anchor="middle">' +
      str +
      '</text>'
  }
  const title = (str) => label(str, 270, 174, w, 39)
  const circ = (r, col, opacity = 1) =>
    line(
      sample(120, (u) => polar(tau * u, r)),
      col,
      3,
      opacity,
    )
  if (k === 0) {
    title('y = sin(x)')
    const pt = polar(a, 80, 153),
      tip = [248 + 205 * t, pt[1]]
    line(
      [
        [54, 345],
        [480, 345],
      ],
      w,
      2,
      0.5,
    )
    line(
      [
        [153, 228],
        [153, 460],
      ],
      w,
      2,
      0.5,
    )
    line(
      sample(100, (u) => polar(tau * u, 80, 153)),
      d,
    )
    line([[153, 345], pt], w)
    line([pt, tip], c, 2, 0.9, 'none', 'stroke-dasharray="6 7"')
    const wave = (u) => [248 + 205 * u, 345 - 80 * sin(tau * u)]
    line(sample(120, wave), c, 4, 0.3)
    line(
      sample(120, (u) => wave(t * u)),
      c,
      6,
    )
    dot(pt, d)
    dot(tip, c)
    dot([153, 345], w, 4)
  } else if (k === 1) {
    title('3² + 4² = 5²')
    const A = [106, 455],
      B = [406, 455],
      C = [106, 230]
    line([A, B, C, A], w, 2, 0.6, '#182849')
    line(
      [
        [106, 429],
        [132, 429],
        [132, 455],
      ],
      w,
      3,
    )
    ;[
      [A, C, '3', 75, 353],
      [A, B, '4', 252, 495],
      [C, B, '5', 278, 322],
    ].forEach(([from, to, n, x, y], i) => {
      const u = Math.min(1, Math.max(0, t * 4 - i)),
        clr = [d, c, '#ffcf66'][i]
      line([from, mix(from, to, u)], clr, 7)
      label(n, x, y, clr)
      if (u > 0 && u < 1) dot(mix(from, to, u))
    })
  } else if (k === 2) {
    const level = Math.min(5, Math.floor(t * 6))
    title('3 × ' + 3 ** level + ' = ' + 3 ** (level + 1))
    function split(A, B, C, n) {
      if (!n) {
        line([A, B, C, A], d, 1, 0.93, c)
        return
      }
      for (const [p, q, r] of [
        [A, B, C],
        [B, C, A],
        [C, A, B],
      ])
        split(p, mix(p, q, 0.5), mix(p, r, 0.5), n - 1)
    }
    split([262, 211], [96, 499], [428, 499], level + 1)
  } else if (k === 3) {
    title('y = x²')
    const curve = (u) => [262 + 165 * (2 * u - 1), 461 - 239 * (2 * u - 1) ** 2]
    line(
      [
        [63, 461],
        [465, 461],
      ],
      w,
      2,
      0.6,
    )
    line(
      [
        [262, 205],
        [262, 498],
      ],
      w,
      2,
      0.6,
    )
    line(sample(120, curve), c, 6)
    const u = 0.5 - 0.5 * cos(a),
      p = curve(u),
      q = curve(1 - u)
    line([p, q], d, 3, 1, 'none', 'stroke-dasharray="6 6"')
    dot(p, d)
    dot(q, d)
  } else if (k === 4) {
    title('8 − 12 + 6 = 2')
    const vertices = range(8).map((i) => {
      const x = (i & 1 ? 1 : -1) * 87,
        y = (i & 2 ? 1 : -1) * 87,
        z = (i & 4 ? 1 : -1) * 87
      const u = x * cos(a) - z * sin(a),
        v = x * sin(a) + z * cos(a)
      return [259 + u, 350 + y * cos(0.47) + v * sin(0.47)]
    })
    vertices.forEach((p, i) =>
      [1, 2, 4].forEach((bit, j) => {
        if (!(bit & i)) line([p, vertices[i + bit]], [c, d, w][j], 5)
      }),
    )
    vertices.forEach((p) => dot(p, w, 5))
  } else if (k === 5) {
    title('1/2 + 1/4 + 1/8 + …')
    let x = 126,
      y = 210,
      b = 270,
      h = 270
    line(
      [
        [x, y],
        [x + b, y],
        [x + b, y + h],
        [x, y + h],
        [x, y],
      ],
      w,
      3,
    )
    for (let i = 0; i < 12; i++) {
      if (i % 2 === 0) b /= 2
      if (i % 2) h /= 2
      const u = Math.min(1, Math.max(0, t * 15 - i))
      line(
        [
          [x, y],
          [x + b, y],
          [x + b, y + h],
          [x, y + h],
          [x, y],
        ],
        w,
        1,
        u * 0.92,
        colors[i % 5],
      )
      if (i < 3 && u > 0.6) label('1/' + 2 ** (i + 1), x + b / 2, y + h / 2 + 8, '#0c1331', 25)
      if (i % 2) y += h
      else x += b
    }
  } else if (k === 6) {
    title('r = cos(4θ)')
    const rose = (u) => polar(tau * u, 142 * cos(4 * tau * u))
    circ(142, w, 0.25)
    line(sample(400, rose), c, 3, 0.28)
    line(
      sample(400, (u) => rose(t * u)),
      c,
      5,
    )
    line([[262, 345], rose(t)], d, 3)
    dot(rose(t), d)
  } else if (k === 7) {
    const n = 3 * 2 ** Math.floor(t * 6)
    title('n = ' + n)
    circ(131, c, 0.8)
    const pts = sample(n, (u) => polar(tau * u + PI / 2, 131))
    line(pts, d, 4, 1, d + '23')
    pts.slice(1).forEach((p) => dot(p, d, Math.max(2, 6 - n / 8)))
    label('π ≈ ' + (n * sin(PI / n)).toFixed(4).replace('.', ','), 262, 357, w, 37)
  } else if (k === 8) {
    const n = Math.min(8, Math.floor(t * 10))
    title('2' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][n] + ' = ' + 2 ** n)
    const cols = 2 ** Math.ceil(n / 2),
      rows = 2 ** Math.floor(n / 2)
    for (let i = 0; i < 2 ** n; i++) {
      const x = 262 + (((i % cols) - (cols - 1) / 2) * 288) / cols,
        y = 345 + ((Math.floor(i / cols) - (rows - 1) / 2) * 268) / rows
      dot([x, y], i >= 2 ** (n - 1) ? d : c, Math.min(22, 86 / cols))
    }
  } else {
    label('∠ACB = 90°', 270, 149, w, 39)
    const A = [121, 345],
      B = [403, 345],
      C = polar(PI / 2 + cos(a) * 0.98, 141)
    circ(141, c, 0.8)
    line([A, B, C, A], d, 4)
    const from = (P) => mix(C, P, 20 / Math.hypot(P[0] - C[0], P[1] - C[1]))
    const p = from(A),
      q = from(B)
    line([p, [p[0] + q[0] - C[0], p[1] + q[1] - C[1]], q], w, 3)
    for (const [pt, str, dy] of [
      [A, 'A', 39],
      [B, 'B', 39],
      [C, 'C', -14],
    ]) {
      dot(pt)
      label(str, pt[0], pt[1] + dy, w, 26)
    }
  }
  return Buffer.from(`<svg width="540" height="900" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <radialGradient id="bg" cx="45%" cy="40%" r="66%"><stop stop-color="#23315b"/><stop offset="1" stop-color="#080d1d"/></radialGradient>
 <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M0 36V0H36" stroke="${c}" stroke-width="1.3" fill="none" opacity=".18"/></pattern>
 </defs>
 <rect width="540" height="900" fill="url(#bg)"/><rect width="540" height="900" fill="url(#grid)"/>
 <circle cx="260" cy="346" r="215" stroke="${c}" stroke-width="2" opacity=".17" fill="none" stroke-dasharray="1 12"/>
 <circle cx="260" cy="346" r="240" stroke="${d}" stroke-width="2" opacity=".16" fill="none" stroke-dasharray="33 55"/>
 <g stroke-linecap="round" stroke-linejoin="round">${pieces}</g></svg>`)
}
for (let i = Number(process.argv[2] ?? 0); i < 10; i++) {
  const file = 'public/media/reel-4-' + i
  await sharp(draw(i, 0.74))
    .jpeg({ quality: 93 })
    .toFile(file + '.jpg')
  const ff = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-s',
      '540x900',
      '-r',
      '24',
      '-i',
      '-',
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '18',
      '-preset',
      'fast',
      '-movflags',
      '+faststart',
      file + '.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(ff, 'close')
  for (let f = 0; f < 144; f++) {
    const raw = await sharp(draw(i, f / 144))
      .removeAlpha()
      .raw()
      .toBuffer()
    if (!ff.stdin.write(raw)) await once(ff.stdin, 'drain')
  }
  ff.stdin.end()
  if ((await done)[0] !== 0) throw Error(file)
  console.log(file)
}
