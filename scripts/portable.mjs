import { readFileSync as read, writeFileSync as write, readdirSync } from 'node:fs'
const file = (f) => read('dist/' + f, 'utf8')
const uri = (f) =>
  'data:' +
  {
    svg: 'image/svg+xml',
    woff2: 'font/woff2',
    jpg: 'image/jpeg',
    mp4: 'video/mp4',
    json: 'application/json',
  }[f.split('.').pop()] +
  ';base64,' +
  read('dist/' + f).toString('base64')
let css = file('assets/' + readdirSync('dist/assets').find((f) => f.endsWith('.css'))).replaceAll(
  /\.\.\/(fonts\/[\w.-]+)/g,
  (_, f) => uri(f),
)
const js = file('assets/' + readdirSync('dist/assets').find((f) => f.endsWith('.js')))
  .replaceAll(/\.\/(media\/[\w.-]+|reels.json|manifest.json|logo.svg)/g, (_, f) => uri(f))
  .replaceAll('</script', '<\\/script')
const html = file('index.html')
  .replace('./logo.svg', uri('logo.svg'))
  .replace(/<script defer.*?<\/script>/, '')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<script>' + js + '</script></body>')
const notices = ['fonts/OFL-manrope.txt', ...readdirSync('dist/licenses').map((f) => 'licenses/' + f)]
  .map(file)
  .join('\n')
  .replaceAll('--', '—')
write('AlgorithmLab.html', html + '<!--' + notices + '-->')
