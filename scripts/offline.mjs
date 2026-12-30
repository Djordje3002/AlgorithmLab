import { readFileSync as read, writeFileSync as write } from 'node:fs'
const file = 'dist/index.html'
let html = read(file, 'utf8')
  .replace(/type="module" crossorigin/g, 'defer')
  .replace('rel="stylesheet" crossorigin', 'rel="stylesheet"')
write(file, html)
