import { readFileSync as read, writeFileSync as write } from 'node:fs'
const src = read('AlgorithmLab.html', 'utf8')
write(
  'Provera.html',
  '<!doctype html><meta charset="utf-8"><title>Provera · Algorithm Lab</title><style>body{font:16px sans-serif;background:#111722;color:#eee}iframe{border:0;transform:scale(.68);transform-origin:top left}a{color:aquamarine}</style><pre>Testovi · lokalni build</pre><iframe width="1366" height="768"></iframe><script>const source=' +
    JSON.stringify(src).replaceAll('<', '\\u003c') +
    ';\n' +
    read('tests/qa.js', 'utf8') +
    '</script>',
)
