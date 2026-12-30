import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Radio,
  CircleHelp,
  RotateCcw,
  Undo2,
  ArrowRight,
  History as Clock,
  FlaskConical,
  BookOpen,
  Pause,
  Play,
  ChevronLeft,
  Keyboard,
  CheckCircle2,
} from 'lucide-react'
import { pairs, example, mathTopic } from './catalog'
import { replay } from './learn'
import { Card, Strip, Graph, Modal, Method, reduced } from './ui'
import { Compare } from './Compare'
import { Explore } from './Explore'
import { Feed } from './LiveFeed'
import './style.css'
import './feed.css'

type Stage = 'choice' | 'reveal' | 'compare' | 'end' | 'free'
function feedRoute() {
  return ['#feed', '#matematika'].includes(location.hash) ? location.hash : ''
}
function App() {
  const [feed, switchFeed] = useState(feedRoute)
  useEffect(() => {
    const change = () => switchFeed(feedRoute())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const [stage, go] = useState<Stage>('choice')
  const [dialog, show] = useState<'method' | 'help' | null>(null)
  const [history, save] = useState<number[]>([])
  const [pick, mark] = useState<number | null>(null)
  const [sim, simulate] = useState(false)
  const [paused, pause] = useState(false)
  const [at, select] = useState(6)
  const [epoch, bump] = useState(0)
  const busy = useRef(false),
    timer = useRef(0)
  const steps = replay(history),
    n = steps.length,
    done = n === 6
  const choose = (side: number) => {
    if (busy.current || done || stage !== 'choice' || dialog) return
    busy.current = true
    mark(side)
    if (!reduced()) {
      const start = document.querySelectorAll('.card')[side]?.getBoundingClientRect()
      const end = document.querySelectorAll('.strip>span')[n]?.getBoundingClientRect()
      const flyer = document.querySelector<HTMLElement>('.fly')
      if (start && end && flyer) {
        flyer.style.backgroundImage = 'url(' + pairs[n][side].image + ')'
        flyer.animate(
          [start, end].map((r) => ({
            left: r.left + 'px',
            top: r.top + 'px',
            width: r.width + 'px',
            height: r.height + 'px',
            opacity: 1,
          })),
          { duration: 250, easing: 'ease-out' },
        )
      }
    }
    timer.current = window.setTimeout(() => {
      save([...history, side])
      mark(null)
      busy.current = false
    }, 250)
  }
  function reset(demo = false) {
    clearTimeout(timer.current)
    document
      .querySelector('.fly')
      ?.getAnimations()
      .forEach((a) => a.cancel())
    busy.current = false
    mark(null)
    go('choice')
    show(null)
    save([])
    simulate(demo)
    pause(false)
    select(6)
    bump((v) => v + 1)
  }
  function undo() {
    if (!busy.current && !sim) {
      save(history.slice(0, -1))
      select(6)
      go('choice')
    }
  }
  useEffect(() => {
    if (!feed && stage === 'choice' && sim && !done && !paused && !dialog && pick === null) {
      const id = setTimeout(() => choose(example[n]), 540)
      return () => clearTimeout(id)
    }
  })
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (feed || stage !== 'choice' || dialog || sim || e.repeat || e.ctrlKey || e.metaKey || e.altKey)
        return
      if (e.key === '1' || e.key === '2') choose(Number(e.key) - 1)
      if (e.key === 'Backspace') {
        e.preventDefault()
        undo()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  useEffect(() => {
    if (!feed && stage === 'choice' && !done && pairs[n + 1]) {
      const clips = pairs[n + 1].map((p) => {
        const video = document.createElement('video')
        video.preload = 'auto'
        video.muted = true
        video.src = p.video!
        return video
      })
      return () =>
        clips.forEach((v) => {
          v.removeAttribute('src')
          v.load()
        })
    }
  }, [n, stage, feed])
  useEffect(() => {
    if (feed || stage === 'end') return
    window.scrollTo(0, 0)
    if (stage === 'choice' && !done && !sim) {
      const button = document.querySelector<HTMLButtonElement>('.choose')
      if (
        epoch ||
        n ||
        (document.activeElement === document.body && document.querySelector(':focus-visible'))
      )
        button?.focus({ preventScroll: true })
    } else document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [n, stage, epoch, feed])
  if (feed)
    return (
      <Feed
        key={feed}
        openingTopic={feed === '#matematika' ? mathTopic : undefined}
        base={done ? steps[5].after : undefined}
        sim={sim}
      />
    )
  const choice = stage === 'choice',
    free = stage === 'free'
  return (
    <>
      <header>
        <div className="nav">
          <div className="brand">
            <img src="./logo.svg" alt="" />
            Algorithm <span>Lab</span>
          </div>
          <div className="progress" aria-live="polite">
            {sim && !free && <b className="sim">Simulirani izbori</b>}
            {choice ? (
              <>
                <span>
                  {done ? (
                    'Izbori završeni'
                  ) : (
                    <>
                      Izbor <b>{n + 1}</b> od 6
                    </>
                  )}
                </span>
                <div>
                  {pairs.map((_, i) => (
                    <i key={i} className={i <= n ? 'filled' : ''} />
                  ))}
                </div>
              </>
            ) : (
              <span>
                {free
                  ? 'Slobodno istraživanje'
                  : stage === 'reveal'
                    ? 'Procena modela'
                    : 'Poređenje preporuka'}
              </span>
            )}
          </div>
          <nav>
            <button
              className="openFeed"
              disabled={pick !== null}
              onClick={() => (location.hash = 'feed')}
            >
              <Radio />
              Feed uživo
            </button>
            <button onClick={() => show('help')} aria-label="Kako radi?">
              <CircleHelp />
              <span>Kako radi?</span>
            </button>
            <button className="border" onClick={() => reset()} aria-label="Počni ponovo">
              <RotateCcw />
              <span>Počni ponovo</span>
            </button>
          </nav>
        </div>
      </header>
      {choice && (
        <main className="choice">
          <div className="intro">
            <h1 tabIndex={-1}>{done ? 'Šest izbora je tu.' : 'Šta bi pre pogledao?'}</h1>
            <p>
              {done
                ? 'Pogledaj kako je svaki izbor promenio procenu modela.'
                : 'Izaberi po jedan snimak iz svakog para.'}
            </p>
          </div>
          {!done ? (
            <div
              className={'pair ' + (sim ? 'playing' : '')}
              key={epoch + '-' + n}
              inert={sim || undefined}
            >
              {pairs[n].map((p, i) => (
                <Card
                  key={p.id}
                  post={p}
                  index={i}
                  suspended={!!dialog || paused}
                  pick={pick}
                  choose={() => choose(i)}
                />
              ))}
              <span className="or">ili</span>
            </div>
          ) : (
            <div className="done">
              <CheckCircle2 />
              <button className="primary" onClick={() => go('reveal')}>
                Pogledaj moje preporuke <ArrowRight />
              </button>
            </div>
          )}
          <div className="history">
            <b>
              <Clock />
              Tvoji izbori
            </b>
            <Strip history={steps} />
            {sim && !done ? (
              <button onClick={() => pause(!paused)}>
                {paused ? <Play /> : <Pause />}
                {paused ? 'Nastavi' : 'Pauziraj'}
              </button>
            ) : sim ? (
              <button onClick={() => reset()}>Biram sam</button>
            ) : (
              <button disabled={!n || pick !== null} onClick={undo}>
                <Undo2 />
                Vrati izbor
              </button>
            )}
          </div>
          <div className="fly" />
        </main>
      )}
      {stage === 'reveal' && (
        <main className="reveal">
          <h1 tabIndex={-1}>Šta je model naučio?</h1>
          <p>Model zna samo šta si izabrao u ovih šest parova.</p>
          <Strip history={steps} at={at} select={select} />
          <div className="row">
            <span>Posle izbora {at} od 6</span>
            <button onClick={() => select(6)} disabled={at === 6}>
              Svi izbori
            </button>
          </div>
          <Graph history={steps.slice(0, at)} />
          <div className="row">
            {!sim ? (
              <button onClick={undo}>
                <ChevronLeft />
                Vrati izbor
              </button>
            ) : (
              <button onClick={() => reset()}>Biram sam</button>
            )}
            <button className="primary" onClick={() => go('compare')}>
              Uporedi dve liste <ArrowRight />
            </button>
          </div>
        </main>
      )}
      {(stage === 'compare' || stage === 'end') && (
        <Compare
          history={steps}
          sim={sim}
          end={stage === 'end'}
          go={go}
          reset={reset}
          method={() => show('method')}
        />
      )}
      {free && <Explore back={() => go('compare')} />}
      <footer>
        <div>
          <span className="raf">
            <span>RAF</span> Challenge 2027
          </span>
          {choice && !done && (
            <span className="hint">
              <Keyboard /> Klikni na snimak ili pritisni <kbd>1</kbd> ili <kbd>2</kbd>
            </span>
          )}
          <nav>
            {!sim && choice && (
              <button onClick={() => reset(true)}>
                <FlaskConical />
                Probni primer
              </button>
            )}
            <button onClick={() => show('method')}>
              <BookOpen />
              Metod i izvori
            </button>
          </nav>
        </div>
      </footer>
      {dialog && (
        <Modal
          sim={sim && !free}
          title={dialog === 'help' ? 'Kako radi?' : 'Metod i izvori'}
          close={() => show(null)}
        >
          {dialog === 'help' ? (
            <>
              <h3>1. Izaberi šest puta</h3>
              <p>
                U svakom paru klikni na snimak koji bi radije pogledao ili pritisni 1 ili 2. Za korak
                unazad koristi „Vrati izbor“ ili Backspace. Svaki snimak možeš pauzirati.
              </p>
              <h3>2. Proveri procenu</h3>
              <p>
                Izaberi sličicu da vidiš šta je model zaključio do tog trenutka. Uči samo iz odluka, bez
                merenja vremena gledanja.
              </p>
              <h3>3. Promeni jedno pravilo</h3>
              <p>
                Pomeri klizač i uporedi liste. Otvori objavu da vidiš zašto je baš ona na listi.
                Osvežavanje stranice briše celu sesiju.
              </p>
              <button className="primary" onClick={() => show(null)}>
                Nastavi <ArrowRight />
              </button>
            </>
          ) : (
            <Method />
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
