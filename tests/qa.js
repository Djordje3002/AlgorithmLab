const iframe = document.querySelector('iframe'),
  report = document.querySelector('pre')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const msg = (t) => (report.textContent += t + '\n')
const check = (v, t) => {
  if (!v) throw Error(t)
}
async function run() {
  let pane = iframe.contentWindow,
    d = pane.document
  const $ = (s) => d.querySelector(s),
    all = (s) => Array.from(d.querySelectorAll(s))
  const press = (key) => pane.dispatchEvent(new pane.KeyboardEvent('keydown', { key, bubbles: true }))
  const hit = (t) => {
    const b = all('button').find((b) => b.textContent.includes(t) || b.getAttribute('aria-label') === t)
    check(b, 'Nema dugmeta ' + t)
    b.click()
  }
  const has = (t) => d.body.innerText.includes(t)
  const wait = async (t) => {
    for (let i = 0; i < 100; i++) {
      if ($(t)) return
      await sleep(100)
    }
    throw Error('Nema ' + t)
  }
  const path = async (s) => {
    for (let k of s) {
      press(k)
      await sleep(310)
    }
    await wait('.done')
  }
  const slider = async (n) => {
    Object.getOwnPropertyDescriptor(pane.HTMLInputElement.prototype, 'value').set.call(
      $('input'),
      String(n),
    )
    $('input').dispatchEvent(new pane.Event('input', { bubbles: true }))
    await sleep(100)
  }
  const reset = async () => {
    hit('Počni ponovo')
    await sleep(300)
  }
  const compare = async () => {
    hit('Pogledaj moje')
    await sleep(380)
    hit('Uporedi dve')
    await sleep(450)
  }
  const bounds = () => {
    check(
      d.documentElement.scrollWidth <= pane.innerWidth + 1,
      'Širina ' + d.documentElement.scrollWidth,
    )
    for (const pic of all('img')) check(pic.naturalWidth > 0, pic.alt)
  }
  const visible = (s) => {
    let bottom = $(s).getBoundingClientRect().bottom
    check(bottom <= pane.innerHeight + 1, s + ' izlazi ' + bottom)
  }
  const sheet = document.createElement('canvas')
  sheet.width = 1366
  sheet.height = 768 * 3
  async function capture(i) {
    try {
      const clone = $('#root').cloneNode(true)
      for (let v of clone.querySelectorAll('video')) {
        let img = d.createElement('img')
        img.src = v.poster
        v.replaceWith(img)
      }
      for (let e of clone.querySelectorAll('[hidden]')) e.remove()
      const markup = new XMLSerializer().serializeToString(clone)
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" width="1366" height="768"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml"><style>' +
        d.querySelector('style').textContent.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
        '*{animation:none!important;transition:none!important}#root{background:#0b1018}</style>' +
        markup +
        '</div></foreignObject></svg>'
      let img = new Image()
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
      await img.decode()
      await sleep(180)
      sheet.getContext('2d').drawImage(img, 0, i * 768)
      if (i === 2) {
        const l = document.createElement('a')
        l.download = 'AlgorithmLab-ekrani.png'
        l.href = sheet.toDataURL()
        l.textContent = 'Sačuvaj prikaze'
        document.body.prepend(l)
      }
    } catch (e) {
      msg('Izvoz ' + e.message)
    }
  }
  await wait('.choose')
  await d.fonts.ready
  await sleep(450)
  msg('Početak · ' + navigator.userAgent.match(/Chrome\/[^ ]+|Version\/[^ ]+/)?.[0])
  for (let [w, h] of [
    [1366, 768],
    [1440, 900],
    [390, 844],
    [360, 800],
  ]) {
    iframe.width = w
    iframe.height = h
    await reset()
    bounds()
    visible('.history')
    if (w === 1366) await capture(0)
    await path('112112')
    check(all('.strip img').length === 6, 'Istorija')
    hit('Pogledaj moje')
    await sleep(400)
    bounds()
    if (w === 1366) await capture(1)
    all('.strip button')[0].click()
    await sleep(80)
    check(has('0,300'), 'Korak 1')
    hit('Svi izbori')
    await sleep(90)
    hit('Uporedi dve')
    await sleep(490)
    bounds()
    if (w === 1366) await capture(2)
    check(all('.post').length === 16 && all('.post.new').length === 2, 'Poređenje')
    if (w > 900) visible('.actions')
    else {
      hit('Pre ·')
      await sleep(80)
      check($('.columns section').offsetWidth > 0, 'Mobilni pre')
      hit('Posle ·')
      await sleep(100)
    }
    await slider(1)
    check(!$('.new'), 'Klizač 1')
    await slider(4)
    check(all('.new').length === 2, 'Klizač 4')
    hit('Zašto baš ovo')
    await sleep(110)
    check($('.swap'), 'Zamena')
    hit('Zatvori')
    await sleep(100)
    hit('Šta smo saznali')
    await sleep(100)
    check($('dialog') && has('ukus'), 'Kraj')
    hit('Ponovi')
    await sleep(150)
    msg('✓ ' + w + ' × ' + h + ' · šest odluka, istorija, obe liste, klizač, zamena i kraj')
  }
  $('.choose').click()
  press('2')
  await sleep(350)
  check(all('.strip img').length === 1, 'Dupli unos')
  hit('Vrati izbor')
  await sleep(90)
  check(!$('.strip img'), 'Vrati')
  press('2')
  await sleep(65)
  await reset()
  check(!$('.strip img'), 'Reset')
  await path('111111')
  await compare()
  check($('.post'), 'Levo')
  await reset()
  await path('211211')
  await compare()
  check(!$('.new') && has('već ispunjava'), 'Bez promene')
  msg('✓ Dupli unos, vraćanje, reset tokom animacije, sve levo i bez promene')
  await reset()
  hit('Probni primer')
  await wait('.done')
  hit('Biram sam')
  await sleep(100)
  check(!has('Simulirani izbori') && !$('.strip img'), 'Probni režim')
  $('video').dispatchEvent(new pane.Event('error'))
  await sleep(80)
  check($('.card>img'), 'Rezervna slika')
  const play = pane.HTMLMediaElement.prototype.play
  pane.HTMLMediaElement.prototype.play = () => Promise.reject(new Error('autoplay'))
  await reset()
  check($('[aria-label="Pokreni snimak 1"]'), 'Blokiran autoplay')
  pane.HTMLMediaElement.prototype.play = play
  const mm = pane.matchMedia.bind(pane)
  pane.matchMedia = (q) => (q.includes('reduced-motion') ? { matches: true } : mm(q))
  await reset()
  check($('[aria-label="Pokreni snimak 1"]'), 'Smanjeno kretanje')
  pane.matchMedia = mm
  msg('✓ Probni → ručni, nedostupan video, blokiran autoplay, smanjeno kretanje (simulirano)')
  await path('112112')
  await compare()
  hit('Šta smo saznali')
  await sleep(80)
  hit('Slobodno istraživanje')
  await sleep(330)
  hit('Preskoči oba')
  await sleep(80)
  check(has('Par 2'), 'Preskok')
  hit('3D prikaz')
  await sleep(80)
  check(all('.scene button').length === 8, '3D')
  $('.scene button').click()
  await sleep(80)
  hit('Sakrij ovu temu')
  await sleep(100)
  check(has('smanjen'), 'Skrivanje')
  hit('Dve realnosti')
  await sleep(90)
  hit('51')
  await sleep(80)
  check(has('51 od 51'), 'Korak 51')
  hit('Vreme gledanja')
  await sleep(100)
  hit('Ne dopada mi se')
  await sleep(90)
  check(has('Ne sviđa mi se'), 'Vreme')
  await reset()
  msg('✓ Slobodni režim, 3D, skrivanje, dve realnosti i vreme gledanja\nPROŠLO')
}
iframe.onload = () => run().catch((e) => msg('GREŠKA ' + e.message + ' ' + e.stack?.slice(0, 190)))
iframe.srcdoc = source
