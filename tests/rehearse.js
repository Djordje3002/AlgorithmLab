const frame = document.querySelector('iframe')
frame.srcdoc = source
const statusText = document.querySelector('#status')
const voices = () =>
  speechSynthesis
    .getVoices()
    .find((v) => v.localService && /^hr|^sr/.test(v.lang))
speechSynthesis.getVoices()
document.querySelector('#start').onclick = async function () {
  this.disabled = true
  const speech = voices()
  const begin = performance.now()
  const delay = (ms) => new Promise((r) => setTimeout(r, ms))
  const seconds = () => ((performance.now() - begin) / 1000).toFixed(1)
  const d = frame.contentDocument
  function hit(t) {
    ;[...d.querySelectorAll('button')]
      .find(
        (b) => b.textContent.includes(t) || b.getAttribute('aria-label') === t,
      )
      ?.click()
  }
  function slider(n) {
    const e = d.querySelector('input')
    Object.getOwnPropertyDescriptor(
      frame.contentWindow.HTMLInputElement.prototype,
      'value',
    ).set.call(e, String(n))
    e.dispatchEvent(new Event('input', { bubbles: true }))
  }
  let spoken = 0
  const tick = setInterval(
    () => (statusText.textContent = seconds() + ' s'),
    200,
  )
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    document.querySelector('#cue').textContent = line
    if (i < 3) {
      for (let j = 0; j < 2; j++)
        setTimeout(
          () =>
            d.querySelectorAll('.choose')[+'112112'[i * 2 + j] - 1]?.click(),
          [2000, 5100][j],
        )
    }
    if (i === 3) {
      hit('Pogledaj moje')
      setTimeout(() => d.querySelector('.strip button')?.click(), 2300)
      setTimeout(() => hit('Svi izbori'), 5600)
    }
    if (i === 4) hit('Uporedi dve')
    if (i === 5) {
      slider(1)
      setTimeout(() => slider(4), 3900)
    }
    if (i === 6) hit('Zašto baš ovo?')
    if (i === 7) {
      hit('Zatvori')
      setTimeout(() => hit('Šta smo saznali'), 350)
    }
    const t = performance.now()
    if (speech) {
      const prompt = new SpeechSynthesisUtterance(line)
      prompt.lang = speech.lang
      prompt.voice = speech
      prompt.volume = 0
      prompt.rate = 0.93
      await Promise.race([
        delay(17000),
        new Promise((res) => {
          prompt.onend = () => {
            spoken++
            res()
          }
          prompt.onerror = res
          speechSynthesis.speak(prompt)
        }),
      ])
    }
    const required = Math.max(i < 4 ? 7200 : 3000, line.split(' ').length * 420)
    await delay(Math.max(0, required - performance.now() + t) + 850)
  }
  clearInterval(tick)
  statusText.textContent =
    'Trajanje ' +
    seconds() +
    ' s · sintetizovano ' +
    spoken +
    ' od 9 delova · ' +
    (d.querySelector('dialog')?.innerText.includes('ukus')
      ? 'završeno'
      : 'proveri korake')
}
