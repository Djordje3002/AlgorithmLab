import { readFileSync as read, writeFileSync as write } from 'node:fs'
const src = read('AlgorithmLab.html', 'utf8')
write(
  'Proba.html',
  '<!doctype html><html lang="sr-Latn"><meta charset="utf-8"><title>Proba · Algorithm Lab</title><style>body{font:17px sans-serif;background:#0b1018;color:#eee}button{padding:12px}iframe{border:0;transform-origin:top left;transform:scale(.80)}</style><button id="start">Pokreni nemu probu sa merenjem vremena</button> <span id="status"></span><p id="cue"></p><iframe width="1366" height="768"></iframe><script>const source=' +
    JSON.stringify(src).replaceAll('<', '\\u003c') +
    ';const lines=' +
    JSON.stringify(read('docs/Govor.txt', 'utf8').trim().split('\n')) +
    ';\n' +
    read('tests/rehearse.js', 'utf8') +
    '</script></html>',
)
