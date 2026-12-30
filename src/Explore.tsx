import { useEffect, useState, useRef } from 'react'
import { ArrowLeft, EyeOff } from 'lucide-react'
import { type Post, topics, samples } from './catalog'
import { stats, replay } from './learn'
import { rank, type Item } from './rank'
import { diversify } from './replace'
import { Topic, Card, Graph, Modal, fmt } from './ui'
import { newPair, realities } from './simulation'
import { Summary } from './Compare'

const series = realities
function Two() {
  const [frames] = useState(() => series()),
    [i, set] = useState(0),
    [play, toggle] = useState(false)
  useEffect(() => {
    if (!play) return
    if (i === 50) {
      toggle(false)
      return
    }
    const timer = setTimeout(() => set(i + 1), 500)
    return () => clearTimeout(timer)
  }, [play, i])
  const frame = frames[i]
  return (
    <section className="labPanel">
      <h2>Jedan drugačiji početak</h2>
      <p>
        Simulirani korisnik A bira automobil, a B raketu. Zatim oboje za svaki korak koriste isti
        slučajni broj. Biraju između prve dve različite teme po skoru, poređane po indeksu. Broj ispod
        0,5 bira prvu. Njihove liste mogu ponovo da se približe.
      </p>
      <div className="row wrap">
        <b>Korak {i + 1} od 51</b>
        {[1, 10, 25, 51].map((k) => (
          <button
            className="border"
            key={k}
            onClick={() => {
              toggle(false)
              set(k - 1)
            }}
          >
            {k}
          </button>
        ))}
        <button
          className="primary"
          onClick={() => {
            if (i === 50) set(0)
            toggle(!play)
          }}
        >
          {play ? 'Pauza' : i === 50 ? 'Ponovi' : 'Pokreni'}
        </button>
      </div>
      <div className="duo">
        {[frame.left, frame.right].map((list, j) => (
          <div key={j}>
            <h3>Simulirani korisnik {j ? 'B' : 'A'}</h3>
            <Summary list={list} />
            {list.map((p) => (
              <div key={p.id} className="line">
                <img src={p.image} alt={p.alt} />
                {p.title}
              </div>
            ))}
          </div>
        ))}
      </div>
      <h3>Zajedničke objave · {frame.shared} od 8</h3>
      <p>
        Ovo ilustruje uticaj ranijih izbora pod zadatim pravilima. Stvarni ljudi mogu birati drugačije.
      </p>
    </section>
  )
}
function Watch() {
  const [i, set] = useState(0),
    [elapsed, time] = useState(0),
    [results, save] = useState<{ p: Post; seconds: number; liked: boolean }[]>([])
  const v = useRef<HTMLVideoElement>(null),
    clock = useRef(0)
  const p = samples[i % samples.length]
  useEffect(() => {
    const video = v.current!
    let last = performance.now(),
      visible = false
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.intersectionRatio >= 0.5
      },
      { threshold: 0.5 },
    )
    observer.observe(video)
    const timer = setInterval(() => {
      const now = performance.now()
      if (
        visible &&
        !document.hidden &&
        !video.paused &&
        !video.seeking &&
        video.readyState >= 3 &&
        now - last < 400
      ) {
        clock.current += (now - last) / 1000
        time(clock.current)
      }
      last = now
    }, 100)
    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [i])
  return (
    <section className="labPanel watch">
      <h2>Da li dugo gledanje znači da ti se dopada?</h2>
      <p>
        Pokreni snimak. Merimo samo vreme reprodukcije dok je bar polovina kadra vidljiva. Ovo ne menja
        preporuke.
      </p>
      <video
        key={p.id}
        muted
        controls
        playsInline
        loop
        ref={v}
        src={p.video!}
        poster={p.image}
        aria-label={p.alt}
      />
      <div className="row wrap">
        <b>{elapsed.toFixed(1).replace('.', ',')} s</b>
        {[true, false].map((liked) => (
          <button
            className="border"
            key={+liked}
            onClick={() => {
              save([{ p, seconds: elapsed, liked }, ...results])
              clock.current = 0
              time(0)
              set(i + 1)
            }}
          >
            {liked ? 'Dopada mi se' : 'Ne dopada mi se'}
          </button>
        ))}
      </div>
      {results.map((r, j) => (
        <p key={j}>
          {r.p.title} · {r.seconds.toFixed(1).replace('.', ',')} s ·{' '}
          {r.liked ? 'Sviđa mi se' : 'Ne sviđa mi se'}
        </p>
      ))}
      <p>
        Možeš pogledati snimak do kraja iz radoznalosti ili zato što se ne slažeš sa porukom. Samo
        trajanje ne otkriva razlog.
      </p>
    </section>
  )
}
function Cloud({ list, open }: { list: Item[]; open: (p: Item) => void }) {
  const [angle, rotate] = useState(0)
  return (
    <>
      <div className="scene">
        <div style={{ transform: 'rotateY(' + angle + 'deg)' }}>
          {list.map((p, j) => {
            const t = (p.topic * Math.PI) / 2,
              k = list.slice(0, j).filter((q) => q.topic === p.topic).length
            const x = Math.cos(t) * 95 + ((k % 3) - 1) * 51,
              y = ((k % 4) - 1.5) * 54 + Math.sin(t) * 31,
              z = Math.sin(t) * 118 + Math.floor(k / 4) * 72
            return (
              <button
                className={'t' + p.topic}
                key={p.id}
                onClick={() => open(p)}
                style={{
                  transform:
                    'translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + -angle + 'deg)',
                }}
                aria-label={p.title}
                title={p.title}
              >
                {j + 1}
              </button>
            )
          })}
        </div>
      </div>
      <label>
        Okreni prikaz
        <input
          type="range"
          min="-180"
          max="180"
          value={angle}
          onChange={(e) => rotate(+e.target.value)}
        />
      </label>
    </>
  )
}
function Live() {
  const [records, log] = useState<{ pair: Post[]; side: number }[]>([])
  const [hidden, hide] = useState<number[]>([]),
    [n, set] = useState(4),
    [detail, open] = useState<Item | null>(null),
    [three, space] = useState(false)
  const steps = replay(
      records.map((r) => r.side),
      records.map((r) => r.pair),
    ),
    pair = newPair(steps.length, hidden)
  const statsNow = stats(steps),
    limit = 4 - hidden.length
  const { list } = diversify(rank(statsNow.weights, hidden), Math.min(limit, n))
  const next = (side: number) => log([...records, { pair, side }])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!e.repeat && ['1', '2'].includes(e.key) && !document.querySelector('dialog[open]'))
        next(+e.key - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <>
      <div className="duo">
        <div>
          <div className="pair" key={records.length}>
            {pair.map((p, i) => (
              <Card key={p.id} post={p} index={i} choose={() => next(i)} pick={null} suspended={false} />
            ))}
          </div>
          <div className="row">
            <button onClick={() => next(-1)}>Preskoči oba</button>
            <span>Par {steps.length + 1}</span>
          </div>
          <p>Ova istorija počinje od nule. Preskakanje beleži ponudu i ostavlja težine nepromenjene.</p>
        </div>
        <Graph history={steps} />
      </div>
      <section className="labPanel">
        <div className="row wrap">
          <h2>Preporuke uživo</h2>
          <button className="border" onClick={() => space(!three)}>
            {three ? 'Ravni prikaz' : '3D prikaz'}
          </button>
        </div>
        <label>
          Minimum tema · {Math.min(limit, n)}
          <input
            type="range"
            min={1}
            max={limit}
            value={Math.min(limit, n)}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        {hidden.length > 0 && (
          <div className="row wrap">
            <p>
              {n > limit
                ? 'Minimum je smanjen na ' + limit + ' zbog skrivenih tema.'
                : 'Preostalo tema · ' + limit}
            </p>
            {hidden.map((t) => (
              <button key={t} onClick={() => hide(hidden.filter((x) => x !== t))}>
                Vrati · {topics[t]}
              </button>
            ))}
          </div>
        )}
        {three ? (
          <Cloud list={list} open={open} />
        ) : (
          <div className="grid">
            {list.map((p, i) => (
              <button key={p.id} className={'post t' + p.topic} onClick={() => open(p)}>
                <img src={p.image} alt={p.alt} />
                <b>{i + 1}</b>
                <span>
                  <strong>{p.title}</strong>
                  <small>{p.theme}</small>
                </span>
              </button>
            ))}
          </div>
        )}
        <Summary list={list} />
      </section>
      {detail && (
        <Modal title={detail.title} close={() => open(null)}>
          <img className="photo" src={detail.image} alt={detail.alt} />
          <Topic id={detail.topic} />
          <p>
            Rang {list.findIndex((x) => x.id === detail.id) + 1} · skor {fmt(detail.score)}
          </p>
          {limit > 2 ? (
            <button
              className="border"
              onClick={() => {
                hide([...hidden, detail.topic])
                open(null)
              }}
            >
              <EyeOff />
              Sakrij ovu temu
            </button>
          ) : (
            <p>
              Za nove parove potrebne su bar dve teme. Vrati neku od skrivenih tema pre sledećeg
              skrivanja.
            </p>
          )}
        </Modal>
      )}
    </>
  )
}
export function Explore({ back }: { back: () => void }) {
  const [mode, change] = useState(0)
  return (
    <main className="explore">
      <div className="row wrap">
        <h1 tabIndex={-1}>Slobodno istraživanje</h1>
        <button onClick={back}>
          <ArrowLeft />
          Nazad na poređenje
        </button>
      </div>
      <div className="modes">
        {['Novi parovi', 'Dve realnosti', 'Vreme gledanja'].map((label, i) => (
          <button key={i} aria-pressed={i === mode} onClick={() => change(i)}>
            {label}
          </button>
        ))}
      </div>
      <div hidden={mode !== 0}>{mode === 0 && <Live />}</div>
      {mode === 1 && <Two />}
      {mode === 2 && <Watch />}
    </main>
  )
}
