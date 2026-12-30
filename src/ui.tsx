import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  CarFront,
  Atom,
  Mountain,
  Volleyball,
  Pi,
  X,
  Pause,
  Play,
  Check,
  ArrowUpRight,
} from 'lucide-react'
import { topics, feedTopics, type Post } from './catalog'
import { stats, type History } from './learn'
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const fmt = (n: number) => n.toFixed(3).replace('.', ',').replace('-', '−')
export function Topic({ id }: { id: number }) {
  const Icon = [CarFront, Atom, Mountain, Volleyball, Pi][id]
  return (
    <span className={'topic t' + id}>
      <Icon size={18} />
      {feedTopics[id]}
    </span>
  )
}
export function Card({
  post,
  index,
  choose,
  pick,
  suspended,
}: {
  post: Post
  index: number
  choose: () => void
  pick: number | null
  suspended: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [paused, set] = useState(reduced)
  const [failed, fail] = useState(false)
  useEffect(() => {
    const v = video.current
    if (!v || failed) return
    if (paused || suspended) {
      v.pause()
      return
    }
    let active = true
    v.play().catch(() => {
      if (active) set(true)
    })
    return () => {
      active = false
      v.pause()
    }
  }, [paused, suspended, failed])
  return (
    <div className={'card ' + (pick === index ? 'chosen' : pick !== null ? 'dim' : '')}>
      {post.video && !failed ? (
        <video
          ref={video}
          muted
          playsInline
          loop
          poster={post.image}
          src={post.video}
          onError={() => fail(true)}
          aria-label={post.alt}
        />
      ) : (
        <img src={post.image} alt={post.alt} />
      )}
      <button
        className="choose"
        onClick={(e) => {
          if (e.detail < 2) choose()
        }}
        aria-keyshortcuts={String(index + 1)}
      >
        <Topic id={post.topic} />
        <span className="caption">
          <strong>{post.title}</strong>
          <kbd>{pick === index ? <Check /> : index + 1}</kbd>
        </span>
      </button>
      {post.video && !failed && (
        <button
          className="pause"
          aria-label={(paused ? 'Pokreni' : 'Pauziraj') + ' snimak ' + (index + 1)}
          onClick={() => set(!paused)}
        >
          {paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}
        </button>
      )}
      {failed && <span className="still">Slika</span>}
    </div>
  )
}
export function Strip({
  history,
  at,
  select,
}: {
  history: History
  at?: number
  select?: (i: number) => void
}) {
  return (
    <div className="strip">
      {Array.from({ length: 6 }, (_, i) => {
        const p = history[i]?.selected
        const media = p ? <img alt={p.title} src={p.image} /> : i + 1
        return select && p ? (
          <button
            className={at === i + 1 ? 'current' : at! < i + 1 ? 'later' : ''}
            key={i}
            onClick={() => select(i + 1)}
            aria-label={'Posle izbora ' + (i + 1) + ' · ' + p.title}
          >
            {media}
            <small>{i + 1}</small>
          </button>
        ) : (
          <span key={i}>{media}</span>
        )
      })}
    </div>
  )
}
export function Graph({ history }: { history: History }) {
  const { order, seen, wins, weights, close } = stats(history)
  return (
    <div className="chart">
      <div className="chartTitle">
        <b>Rang tema</b>
        <span>Težina u modelu</span>
      </div>
      {order.map((id, i) => (
        <div className={'bar t' + id} key={id}>
          <b>{i + 1}.</b>
          <Topic id={id} />
          <span className="track">
            <i style={{ width: (100 * wins[id]) / (seen[id] || 1) + '%' }} />
          </span>
          <span>
            {wins[id]} od {seen[id]} <span className="wide">izbora</span>
          </span>
          <strong>
            {weights[id] > 0 ? '+' : ''}
            {fmt(weights[id])}
          </strong>
        </div>
      ))}
      <p aria-live="polite">
        {close
          ? 'Iz ovih izbora nema jasnog favorita.'
          : 'Model trenutno daje prednost temi „' + topics[order[0]] + '“.'}
      </p>
    </div>
  )
}
export function Modal({
  title,
  children,
  close,
  sim = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  sim?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="row">
          <h2 id="modal-title">{title}</h2>
          <button className="icon" aria-label="Zatvori" onClick={close}>
            <X />
          </button>
        </div>
        {sim && <b className="sim">Simulirani izbori</b>}
        {children}
      </div>
    </dialog>
  )
}
export function Method() {
  return (
    <>
      <h3>Šta model uči?</h3>
      <p>
        Svaka tema počinje sa težinom nula. Ako izabereš A umesto B, model parnih poređenja Bradley–Terry
        prvo proceni koliko je taj izbor bio očekivan.
      </p>
      <code>
        p = 1 / (1 + exp(wB − wA))
        <br />Δ = 0,6 × (1 − p)
      </code>
      <p>
        Težini A dodajemo Δ, a od B oduzimamo isti iznos. Neočekivani izbor menja težine više. Redosled
        je važan. Težine ne opisuju procente tvoje ličnosti.
      </p>
      <h3>Pravila ovog eksperimenta</h3>
      <p>
        Četiri teme daju šest različitih parova. Učimo samo iz izbora. Stopu učenja 0,6 i prag od 0,1
        između prve dve težine za poruku o nejasnom favoritu odabrali smo za prikaz.
      </p>
      <p>
        Svaka tema ima osam objava u unapred određenom redosledu. Od težine teme oduzimamo 0,20 × indeks
        objave (0–7). Rezultat zaokružujemo na devet decimala i sortiramo od najvećeg ka najmanjem. Kod
        jednakog skora prednost imaju redom automobili, nauka, putovanja i sport, zatim niži indeks.
      </p>
      <p>
        Prvih osam čini levu listu. Dok nedostaju teme, desno ubacujemo najbolje rangiranu objavu iz
        odsutnih tema umesto poslednje čija se tema ponavlja. Brojimo promenjene objave po identitetu,
        bez pomeranja između mesta.
      </p>
      <h3>Granice zaključka</h3>
      <p>
        Možda te je privukao kadar, a model ga pripisuje jednoj ručno dodeljenoj temi. Više tema ne
        garantuje više stanovišta. Ovo je obrazovni model. Algoritmi TikToka i YouTube-a mogu raditi
        drugačije.
      </p>
      <h3>Izvori i izrada</h3>
      <p>
        <a
          href="https://raf.edu.rs/raf-challenge/raf-challenge-2027-poziv/?pismo=lat"
          target="_blank"
          rel="noreferrer"
        >
          RAF Challenge 2027 · zvanični poziv <ArrowUpRight />
        </a>
        <br />
        <a href="https://doi.org/10.18637/jss.v048.i09" target="_blank" rel="noreferrer">
          Turner i Firth (2012) · parna poređenja <ArrowUpRight />
        </a>
        <br />
        <a href="https://doi.org/10.1145/1060745.1060754" target="_blank" rel="noreferrer">
          Ziegler i saradnici (2005) · raznovrsnost liste <ArrowUpRight />
        </a>
      </p>
      <p>
        Algorithm Lab je izrađen uz Codex za kod, tekst i testove. Kadrovi su generisani alatom OpenAI
        ImageGen. Ukupno 48 animacija koristi te kadrove i lokalne efekte. Još 10 animacija u feedu
        prikazuje matematičke konstrukcije nacrtane iz jednačina. Font Manrope (OFL) i ikone Lucide
        (ISC/MIT) nalaze se u paketu.
      </p>
      <a href="./manifest.json" download>
        Preuzmi spisak medija za eksperiment
      </a>
      <br />
      <a href="./reels.json" download>
        Preuzmi spisak objava za feed
      </a>
    </>
  )
}
