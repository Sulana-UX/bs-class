import { useEffect, useState } from 'react'
import { clock, img, newYear, nextClass } from '../data.js'
import { useLang } from '../i18n.jsx'
import Fireworks from './Fireworks.jsx'
import Icon from './Icon.jsx'

function useNow() {
  const [now, setNow] = useState(clock)
  useEffect(() => {
    const id = setInterval(() => setNow(clock()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

function NextClass() {
  const { t } = useLang(), now = useNow()
  const next = nextClass(now), s = Math.max(0, Math.floor(next.wait / 1000))
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
  return (
    <a className="next" href="#classes">
      <p>{next.wait > 0 ? t.next : t.now}, <b>{next.batch}</b></p>
      {next.wait > 0 && <div role="timer">{parts.map((n, i) => <span key={i}><b>{String(n).padStart(2, '0')}</b>{t.units[i]}</span>)}</div>}
      <p className="when">{t.days[next.day]} {t.time(next.start, next.end)}<br />{t.venue[next.venue]}</p>
    </a>
  )
}

// Counts down to midnight, then wishes a happy new year.
function Wish({ onMidnight }) {
  const { t } = useLang(), ny = newYear(useNow()), here = !ny?.wait
  const [before] = useState(!here)
  useEffect(() => { if (here && before) onMidnight() }, [here])
  if (!ny) return null
  if (here) return <p className="wish">{t.happyYear(ny.year)}</p>
  const s = Math.ceil(ny.wait / 1000), parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
  if (!parts[0]) parts.shift()
  return <p className="wish">{t.toYear(ny.year)} <b role="timer">{parts.map((n) => String(n).padStart(2, '0')).join(':')}</b></p>
}

// He steps out of his own photograph: the hills stay inside the frame, his head and shoulders rise above it.
export default function Hero() {
  const { t } = useLang()
  const [ny] = useState(() => newYear(clock())), [salvo, setSalvo] = useState(0)
  const [first, ...rest] = t.subject.split(' ')
  return (
    <section className={ny ? 'hero night' : 'hero'} id="top">
      {ny && <Fireworks year={String(ny.year)} salvo={salvo} />}
      <div className="words">
        {ny && <Wish onMidnight={() => setSalvo(1)} />}
        <h1><span>{first}</span> {rest.join(' ')}</h1>
        <p className="motto">{t.motto}</p>
        <p className="who"><b>{t.name}</b>{t.quals.map((q) => q.join(', ')).join(' · ')}</p>
        <div className="row"><a className="btn" href="#join">{t.joinBtn}<Icon name="go" /></a><a className="btn plain" href="#classes">{t.seeTimes}</a></div>
      </div>
      <div className="stand">
        <img className="hill" src={img('hero-hill')} alt="" width="1050" height="1041" />
        <img className="man" src={img('hero-man')} alt={t.alt.tea} width="1050" height="1275" fetchPriority="high" />
        <NextClass />
      </div>
    </section>
  )
}
