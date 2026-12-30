import { type RefObject, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  Heart,
  CircleMinus,
  SkipForward,
  RotateCcw,
  Pause,
  Play,
  ChartNoAxesCombined,
  CircleHelp,
  ArrowUpRight,
  Radio,
  Timer,
  CircleCheck,
} from 'lucide-react'
import {
  watch,
  duration,
  fraction,
  forecast,
  profile,
  react,
  reels,
  start,
  type Command,
  type FeedState,
} from './feed'
import { feedTopics as topics } from './catalog'
import { Modal, Topic, reduced } from './ui'

const names = ['@pun.gas', '@mikrosvet', '@van.mape', '@u.pokretu', '@matematika']
const labels = {
  quick: 'Brz preskok',
  watch: 'Gledanje',
  complete: 'Do kraja',
  like: 'Lajk',
  skip: 'Preskok',
  less: 'Ne zanima me',
  undo: 'Uklonjen lajk',
}
const pad = (n: number) => String(n).padStart(2, '0')
function Totals({ state }: { state: FeedState }) {
  const { counts } = profile(state)
  return (
    <div className="feedTotals">
      <span>
        <Heart />
        {counts.like} <small>Lajkovi</small>
      </span>
      <span>
        <SkipForward />
        {counts.skip} <small>Preskoci</small>
      </span>
      <span>
        <CircleMinus />
        {counts.less} <small>Ne zanima me</small>
      </span>
    </div>
  )
}
function Queue({ state }: { state: FeedState }) {
  const next = forecast(state)
  return (
    <div className="upcoming">
      <div className="feedRow">
        <strong>Sledećih 5</strong>
        <span>Prema trenutnoj proceni</span>
      </div>
      <div>
        {next.map((id, i) => {
          const p = reels[id]
          return (
            <div key={i} className={'t' + p.topic} title={p.title}>
              <img key={id} src={p.image} alt={p.title} />
              <span>{topics[p.topic]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
function WatchMeter({ state }: { state: FeedState }) {
  const id = state.path[state.cursor],
    f = fraction(state, id),
    percent = Math.floor(f * 100)
  const seconds = (Math.floor((state.watched[id] ?? 0) * 10) / 10).toFixed(1).replace('.', ',')
  return (
    <div className={'watchMeter t' + reels[id].topic}>
      <div>
        {f === 1 ? <CircleCheck /> : <Timer />}
        <strong>{f === 1 ? 'Odgledano' : 'Vreme gledanja'}</strong>
        <span>
          {seconds} / {duration(id)} s
        </span>
        <b>{percent}%</b>
      </div>
      <div className="watchTrack" role="progressbar" aria-label="Odgledano" aria-valuenow={percent}>
        <i style={{ width: f * 100 + '%' }} />
      </div>
    </div>
  )
}
function Live({ state, details, seed }: { state: FeedState; details: () => void; seed: string }) {
  const { percentages } = profile(state),
    last = state.last
  return (
    <aside className="livePanel" aria-label="Podaci o preporukama">
      <div className="feedRow">
        <h1>
          <ChartNoAxesCombined />
          Algoritam uživo
        </h1>
        <button onClick={details}>
          Detalji <ArrowUpRight />
        </button>
      </div>
      <WatchMeter state={state} />
      <div className="signals">
        {topics.map((name, t) => (
          <div
            key={name}
            className={
              'signal t' + t + (reels[state.path[state.cursor]].topic === t ? ' activeTopic' : '')
            }
          >
            <Topic id={t} />
            <div
              role="meter"
              aria-label={name}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentages[t]}
            >
              <i style={{ width: percentages[t] + '%' }} />
            </div>
            <b>{percentages[t]}%</b>
          </div>
        ))}
      </div>
      <div className={'lastSignal ' + (last ? 't' + last.topic : '')} role="status">
        {last ? (
          <>
            <strong>{labels[last.action]}</strong>
            <span>·</span>
            {topics[last.topic]}
            <b>
              {last.before}% <ArrowRight /> {last.after}%
            </b>
          </>
        ) : (
          seed
        )}
      </div>
      <Totals state={state} />
      <Queue state={state} />
    </aside>
  )
}
function playback(v: HTMLVideoElement | null) {
  if (!v || v.seeking || !v.played.length) return 0
  return Math.min(v.currentTime, v.played.end(0))
}
function Player({
  id,
  suspended,
  heart,
  report,
  video,
}: {
  video: RefObject<HTMLVideoElement | null>
  id: number
  suspended: boolean
  heart: () => void
  report: (seconds: number) => void
}) {
  const p = reels[id],
    progress = useRef<HTMLDivElement>(null)
  const [paused, pause] = useState(reduced),
    [failed, fail] = useState(false)
  const tap = useRef(0)
  useEffect(() => () => clearTimeout(tap.current), [])
  useEffect(() => {
    const v = video.current
    if (!v || paused || suspended || failed) return
    let active = true
    function toggleVisibility() {
      if (document.hidden) v!.pause()
      else
        v!.play().catch(() => {
          if (active && !document.hidden) pause(true)
        })
    }
    document.addEventListener('visibilitychange', toggleVisibility)
    toggleVisibility()
    return () => {
      document.removeEventListener('visibilitychange', toggleVisibility)
      active = false
      v.pause()
    }
  }, [paused, suspended, failed])
  function tapClip() {
    if (tap.current) {
      clearTimeout(tap.current)
      tap.current = 0
      heart()
    } else
      tap.current = window.setTimeout(() => {
        pause((p) => !p)
        tap.current = 0
      }, 250)
  }
  const toggle = paused ? 'Pokreni' : 'Pauziraj'
  return (
    <>
      <div className="clipVisual" onClick={tapClip}>
        {failed ? (
          <img src={p.image} alt={p.title} />
        ) : (
          <video
            ref={video}
            muted
            playsInline
            disablePictureInPicture
            onEnded={(e) => {
              if (!document.hidden && !suspended) report(duration(id))
              const v = e.currentTarget
              v.currentTime = 0
              if (!paused && !suspended && !document.hidden) v.play().catch(() => pause(true))
            }}
            poster={p.image}
            src={p.video}
            aria-label={p.title}
            onError={() => fail(true)}
            onTimeUpdate={(e) => {
              const v = e.currentTarget
              if (!document.hidden && !suspended) {
                report(playback(v))
              }
              if (progress.current && v.duration)
                progress.current.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'
            }}
          />
        )}
      </div>
      {!failed && (
        <>
          <button className="clipPause" aria-label={toggle + ' snimak'} onClick={() => pause(!paused)}>
            {paused ? <Play /> : <Pause />}
          </button>
          {paused && <Play className="pausedIcon" fill="currentColor" />}
          <div className="playLine">
            <div ref={progress} />
          </div>
        </>
      )}
    </>
  )
}
export function Feed({
  base,
  sim,
  openingTopic,
}: {
  base?: number[]
  sim: boolean
  openingTopic?: number
}) {
  const [state, setState] = useState(() => start(base, openingTopic))
  const [epoch, restart] = useState(0)
  const player = useRef<HTMLVideoElement>(null)
  const [dialog, setDialog] = useState(false)
  const [direction, setDir] = useState(1)
  const [burst, pop] = useState(0)
  const startY = useRef<number | null>(null),
    dragged = useRef(false)
  const wheel = useRef({ last: 0, amount: 0, locked: false })
  const id = state.path[state.cursor],
    p = reels[id],
    liked = state.signals[id] === 'like'
  const seed = base
    ? sim
      ? 'Početak iz simuliranih izbora'
      : 'Početak iz tvojih šest izbora'
    : 'Udeo raste posle pola snimka'
  function dispatch(cmd: Command) {
    if (cmd === 'heart' || cmd === 'like') {
      if (cmd === 'heart' || !liked) pop((n) => n + 1)
    } else {
      setDir(cmd === 'back' ? -1 : 1)
      pop(0)
    }
    const seconds = playback(player.current)
    setState((prev) => react(watch(prev, id, seconds), cmd))
  }
  useEffect(() => {
    if (dialog) return
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
      const commands: Record<string, Command> = {
        ArrowUp: 'back',
        ArrowDown: 'next',
        l: 'like',
        n: 'less',
      }
      const cmd = commands[e.key.length === 1 ? e.key.toLowerCase() : e.key]
      if (cmd) {
        e.preventDefault()
        dispatch(cmd)
      }
      if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        document.querySelector<HTMLButtonElement>('.clipPause')?.click()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <div className="feedPage">
      <div className="feedTop">
        <div className="brand">
          <img src="./logo.svg" alt="" />
          Algorithm <span>Lab</span>
        </div>
        <div className="feedModes">
          <button onClick={() => (location.hash = 'izbor')}>
            <ArrowLeft /> Šest izbora
          </button>
          <span>
            <Radio /> Feed uživo
          </span>
        </div>
        <div>
          <button aria-label="Kako radi feed?" onClick={() => setDialog(true)}>
            <CircleHelp />
          </button>
          <button
            className="border"
            aria-label="Resetuj feed"
            onClick={() => {
              restart((n) => n + 1)
              setState(start(base, openingTopic))
              setDir(1)
              pop(0)
            }}
          >
            <RotateCcw />
            <span>Resetuj feed</span>
          </button>
        </div>
      </div>
      <div
        className="feedBody"
        onWheel={(e) => {
          if (e.ctrlKey || dialog || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
          const w = wheel.current,
            now = performance.now()
          if (now - w.last > 170) {
            w.amount = 0
            w.locked = false
          }
          w.last = now
          w.amount += e.deltaY * (e.deltaMode ? 40 : 1)
          if (!w.locked && Math.abs(w.amount) >= 32) {
            w.locked = true
            dispatch(w.amount > 0 ? 'next' : 'back')
          }
        }}
        onPointerDown={(e) => {
          if (e.isPrimary && !(e.target as Element).closest('button')) {
            startY.current = e.clientY
            dragged.current = false
          }
        }}
        onPointerCancel={() => (startY.current = null)}
        onPointerUp={(e) => {
          if (startY.current === null || !e.isPrimary) return
          const dy = e.clientY - startY.current
          startY.current = null
          if (Math.abs(dy) > 38) {
            dragged.current = true
            dispatch(dy < 0 ? 'next' : 'back')
          }
        }}
        onClickCapture={(e) => {
          if (dragged.current) {
            dragged.current = false
            if (!(e.target as Element).closest('button')) e.stopPropagation()
          }
        }}
      >
        <div className={'feedStage t' + p.topic}>
          <section className="reelWindow" aria-label="Za tebe">
            <div key={epoch + '-' + id} className={direction === 1 ? 'reel forward' : 'reel reverse'}>
              <Player
                id={id}
                suspended={dialog}
                video={player}
                report={(seconds) => {
                  if (seconds <= (state.watched[id] ?? 0)) return
                  setState((prev) => watch(prev, id, seconds))
                }}
                heart={() => dispatch('heart')}
              />
              <div className="clipMeta">
                <Topic id={p.topic} />
                <span>{pad(state.cursor + 1)}</span>
              </div>
              <div className="postText">
                <span>{names[p.topic]}</span>
                <h2>{p.title}</h2>
                <p>{p.caption}</p>
                <strong>#{p.tag}</strong>
              </div>
            </div>
            {burst > 0 && <Heart key={burst} className="heartBurst" fill="currentColor" />}
            <div className="rail">
              <button
                className={liked ? 'liked' : ''}
                onClick={() => dispatch('like')}
                aria-pressed={liked}
                aria-label="Lajk"
              >
                <Heart fill={liked ? 'currentColor' : 'none'} />
                {liked ? 'Lajkovano' : 'Lajk'}
              </button>
              <button onClick={() => dispatch('less')}>
                <CircleMinus />
                Ne zanima me
              </button>
              <button onClick={() => dispatch('next')}>
                <SkipForward />
                {liked || fraction(state, id) >= 0.5 ? 'Dalje' : 'Preskoči'}
              </button>
            </div>
          </section>
          <div className="verticalKeys">
            <button
              aria-label="Prethodna objava"
              onClick={() => dispatch('back')}
              disabled={!state.cursor}
            >
              <ChevronUp />
            </button>
            <button aria-label="Sledeća objava" onClick={() => dispatch('next')}>
              <ChevronDown />
            </button>
          </div>
        </div>
        <Live state={state} details={() => setDialog(true)} seed={seed} />
      </div>
      <div className="feedHint">
        <kbd>↑</kbd>
        <kbd>↓</kbd> ili skrol za promenu objave <i /> <kbd>L</kbd> lajk <i /> <kbd>N</kbd> ne zanima me
      </div>
      {dialog && (
        <Modal title="Kako radi feed?" close={() => setDialog(false)}>
          <div className="feedDetails">
            <Totals state={state} />
            <Queue state={state} />
          </div>
          <h3>{reels.length} objava · 10 po temi</h3>
          <p>
            {seed}. Svaki procenat je ciljani udeo teme u preporukama. Matematika uvek kreće sa
            neutralnom težinom jer nije u uvodnim parovima. Pet sličica pokazuje trenutni plan koji se
            menja sa svakom novom reakcijom.
          </p>
          <h3>Koliko si odgledao?</h3>
          <p>
            Skrol pre 25% snimka znači brz preskok (−0,90), a od 25% do polovine običan preskok (−0,35).
            Na polovini je uticaj neutralan. Dalje raste do +0,70, a ceo snimak donosi ukupno +1,00.
          </p>
          <p>
            Računamo najduži odgledani deo svake objave. Pauza, otvoreni detalji, skrivena kartica i
            automatsko ponavljanje ne dodaju vreme. Ako se vratiš i pogledaš više, prethodni preskok se
            ublažava ili briše.
          </p>
          <h3>Šta menja sledeću objavu?</h3>
          <p>
            Dvaput dodirni snimak ili pritisni srce za lajk (+1,25). Ponovni pritisak na srce uklanja
            lajk. Lajk se sabira sa gledanjem i sprečava kaznu za preskok. „Ne zanima me” (−2,20)
            poništava bonus za gledanje i sklanja temu na četiri objave. Ako su sve sklonjene, prva se
            vraća najranije sklonjena.
          </p>
          <p>
            Povuci nadole za prethodnu objavu. Svaka ima samo jednu važeću reakciju. Nova reakcija
            zamenjuje prethodnu. Podaci se brišu pri izlasku iz feeda ili osvežavanju stranice.
          </p>
          <h3>Kako nastaju procenti?</h3>
          <p>
            Za svaku temu sabiramo početnu težinu i reakcije. Pozitivnom zbiru dodajemo 1, a za negativan
            zbir koristimo 1 / (1 + |zbir|). Rezultate delimo njihovim zbirom.
          </p>
          <p>
            Prednost imaju neviđene objave i teme koje su u poslednjih sedam objava bile ispod cilja.
            Lajk ili gledanje do kraja daju dodatnu prednost odmah, a posle dve iste teme tražimo
            promenu. Nakon {reels.length} različitih objava počinje ponavljanje.
          </p>
          <p>
            Ovo je obrazovni model sa izmišljenim profilima. Matematičke animacije su nacrtane iz
            jednačina, a ostale objave koriste animirane AI kadrove. Pravila su napravljena za ovaj
            eksperiment.
          </p>
        </Modal>
      )}
    </div>
  )
}
