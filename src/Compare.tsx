import { useState, useRef, useLayoutEffect } from 'react'
import {
  LockKeyhole,
  SlidersHorizontal,
  ArrowRight,
  ChevronLeft,
  CircleHelp,
  RotateCcw,
  Compass,
  BookOpen,
} from 'lucide-react'
import { Topic, Modal, Strip, reduced, fmt } from './ui'
import { topics } from './catalog'
import { stats, type History } from './learn'
import { rank, type Item } from './rank'
import { diversify } from './replace'
import { metrics, difference } from './metrics'
type Detail = { post: Item; side: number }
type Props = {
  history: History
  sim: boolean
  end: boolean
  go: (s: 'compare' | 'end' | 'reveal' | 'free') => void
  reset: (sim?: boolean) => void
  method: () => void
}
const themeCount = (n: number) => (n === 1 ? '1 tema' : n + ' teme')
export function Summary({ list }: { list: Item[] }) {
  const { total, share, leaders, counts } = metrics(list)
  return (
    <div className="summary">
      <div className="row">
        <strong>{total} od 4 teme</strong>
        <span>
          {leaders.map((i) => topics[i]).join(' i ')} · {String(share * 100).replace('.', ',')}%
          {leaders.length > 1 ? ' po temi' : ''}
        </span>
      </div>
      <div className="squares">
        {list.map((p) => (
          <i key={p.id} className={'t' + p.topic} title={p.theme}>
            {p.theme[0]}
          </i>
        ))}
      </div>
      <div className="legend">
        {counts.map(
          (n, i) =>
            n > 0 && (
              <span key={i} className={'t' + i}>
                {topics[i]} {n}
              </span>
            ),
        )}
      </div>
    </div>
  )
}
export function Compare({ history, sim, end, go, reset, method }: Props) {
  const [n, set] = useState(4),
    [tab, switchTab] = useState(1)
  const [detail, open] = useState<Detail | null>(null),
    [match, highlight] = useState('')
  const { weights, wins, seen } = stats(history)
  const pool = rank(weights),
    left = pool.slice(0, 8),
    { list: right, swaps } = diversify(pool, n)
  const diff = difference(left, right),
    first = metrics(left).total
  const lists = [left, right]
  const prev = useRef(new Map<string, DOMRect>())
  const grid = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const current = new Map<string, DOMRect>()
    grid.current?.querySelectorAll<HTMLElement>('[data-post]').forEach((el) => {
      const id = el.dataset.post!,
        old = prev.current.get(id)
      el.getAnimations().forEach((a) => a.cancel())
      const rect = el.getBoundingClientRect()
      current.set(id, rect)
      if (reduced() || !rect.width) return
      if (old?.width && old.top === rect.top && old.left === rect.left) return
      const from = old?.width
        ? { transform: 'translate(' + (old.left - rect.left) + 'px,' + (old.top - rect.top) + 'px)' }
        : { transform: 'translateY(12px)', opacity: 0 }
      el.animate([from, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'ease-out' })
    })
    prev.current = current
  }, [n, tab])
  const p = detail?.post,
    side = detail?.side ?? 1
  const change = swaps.find((s) => s.incoming.id === p?.id || s.out.id === p?.id)
  const pos = (list: Item[]) => list.findIndex((x) => x.id === p?.id) + 1
  const intro =
    diff === 0
      ? 'Prva lista već ispunjava tvoj uslov.'
      : diff === 1
        ? '1 od 8 objava je drugačija.'
        : diff + ' od 8 objava su drugačije.'
  return (
    <main className="compare">
      <div className="compareHead">
        <div>
          <h1 tabIndex={-1}>Dve liste, ista osoba.</h1>
          <p aria-live="polite">{intro}</p>
        </div>
        <Strip history={history} />
        <div className="slider">
          <label htmlFor="min">Koliko različitih tema želiš?</label>
          <div>
            <input
              type="range"
              id="min"
              value={n}
              min="1"
              max="4"
              onChange={(e) => set(+e.target.value)}
            />
            <output>{n}</output>
          </div>
          <small>
            {n === 1 ? 'Bez dodatnog uslova' : 'Najmanje ' + themeCount(n) + ' u 8 preporuka'}
            {n > 1 && n < 4 ? ' · može i više' : ''}
          </small>
        </div>
      </div>
      <div className="tabs">
        {['Pre', 'Posle'].map((s, i) => (
          <button key={s} aria-pressed={i === tab} onClick={() => switchTab(i)}>
            {s} · {themeCount(metrics(lists[i]).total)}
          </button>
        ))}
      </div>
      <div className="columns" ref={grid}>
        {lists.map((list, i) => (
          <section key={i} className={tab === i ? 'show' : ''}>
            <h2>
              {i ? <SlidersHorizontal /> : <LockKeyhole />}
              {i ? 'Po mom pravilu' : 'Prema dosadašnjim izborima'}
            </h2>
            <div className="grid">
              {list.map((post, j) => {
                const different = !lists[1 - i].some((q) => q.id === post.id)
                return (
                  <button
                    key={post.id}
                    data-post={i + post.id}
                    className={
                      'post t' +
                      post.topic +
                      (different ? (i ? ' new' : ' out') : '') +
                      (match === post.id ? ' match' : '')
                    }
                    onClick={() => open({ post, side: i })}
                    onMouseEnter={() => highlight(post.id)}
                    onMouseLeave={() => highlight('')}
                    onFocus={() => highlight(post.id)}
                    onBlur={() => highlight('')}
                    title={post.title + ' · Zašto baš ovo?'}
                  >
                    <img src={post.image} alt={post.alt} />
                    <b>{j + 1}</b>
                    <span>
                      <strong>{post.title}</strong>
                      <small>{post.theme}</small>
                      {different && <em>{i ? 'Ušlo u izbor' : 'Ispalo iz izbora'}</em>}
                    </span>
                  </button>
                )
              })}
            </div>
            <Summary list={list} />
          </section>
        ))}
      </div>
      <div className="row actions">
        <button onClick={() => go('reveal')}>
          <ChevronLeft />
          Procena modela
        </button>
        <button onClick={() => open({ side: 1, post: swaps[0]?.incoming ?? right[0] })}>
          <CircleHelp />
          Zašto baš ovo?
        </button>
        {!diff && <button onClick={() => reset(!sim)}>{sim ? 'Biram sam' : 'Probni primer'}</button>}
        <button className="primary" onClick={() => go('end')}>
          Šta smo saznali? <ArrowRight />
        </button>
      </div>
      {p && (
        <Modal title="Zašto baš ovo?" close={() => open(null)} sim={sim}>
          <img className="photo" src={p.image} alt={p.alt} />
          <Topic id={p.topic} />
          <h3>{p.title}</h3>
          <p>
            {pos(lists[side])}. mesto {side ? 'po tvom pravilu' : 'prema dosadašnjim izborima'}. Ovu temu
            si izabrao {wins[p.topic]} od {seen[p.topic]} puta.
          </p>
          <p>
            Težina teme je {fmt(weights[p.topic])}. Objava je na {p.j + 1}. mestu u uredničkom redosledu
            svoje teme.
          </p>
          <code>
            Skor = {fmt(weights[p.topic])} − 0,20 × {p.j} = {fmt(p.score)}
          </code>
          {change ? (
            <>
              <p>{change.reason}</p>
              <div className="swap">
                {[change.out, change.incoming].map((x, i) => (
                  <div key={x.id}>
                    <img src={x.image} alt={x.alt} />
                    <small>
                      {i ? 'Ušlo' : 'Ispalo'} · {i ? change.inRank : change.outRank}. mesto ·{' '}
                      {fmt(x.score)}
                    </small>
                    <b>{x.title}</b>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>
              {pos(left) === pos(right)
                ? 'Objava ostaje na istom mestu u obe liste.'
                : 'Objava je već bila u izboru. Pomerila se sa mesta ' +
                  pos(left) +
                  ' na mesto ' +
                  pos(right) +
                  '.'}{' '}
              Po skoru je među prvih osam od 32 objave.
            </p>
          )}
        </Modal>
      )}
      {end && (
        <Modal title="Šta smo saznali?" close={() => go('compare')} sim={sim}>
          <p>
            U prvih osam preporuka našlo se <b>{first} od 4 teme</b>.
          </p>
          <p>
            Kada si zatražio najmanje {n === 1 ? 'jednu temu' : themeCount(n)},{' '}
            {diff === 1 ? 'promenila se' : 'promenilo se'} <b>{diff} od 8 objava</b>.
          </p>
          {swaps.length > 0 ? (
            <div className="example">
              <img src={swaps[0].incoming.image} alt={swaps[0].incoming.alt} />
              <span>
                Ušlo u izbor<strong>{swaps[0].incoming.title}</strong>
              </span>
            </div>
          ) : (
            <p>{intro}</p>
          )}
          <p>Promenili smo ponudu. Iz ovog eksperimenta ne znamo da li bi se promenio i tvoj ukus.</p>
          <h3>Da li bih izabrao drugačije da sam uopšte video drugu ponudu?</h3>
          <div className="row wrap">
            <button onClick={() => reset()}>
              <RotateCcw />
              Ponovi
            </button>
            <button onClick={method}>
              <BookOpen />
              Metod i izvori
            </button>
            <button
              className="primary"
              onClick={() => {
                go('compare')
                location.hash = 'feed'
              }}
            >
              Feed uživo
            </button>
            <button onClick={() => go('free')}>
              <Compass />
              Slobodno istraživanje
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
