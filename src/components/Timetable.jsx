import { useEffect, useState } from 'react'
import { CLASSES, VENUES, nextClass, tel } from '../data.js'
import { useLang } from '../i18n.jsx'
import Ink from './Ink.jsx'

const FROM = 10, TO = 17 // the part of the day that is drawn
const hours = Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i)
const at = (minutes) => (minutes / 60 - FROM) / (TO - FROM)
const DAYS = [6, 0]
const Phone = ({ venue }) => <a href={tel(VENUES[venue].phone)}>{VENUES[venue].phone}</a>

// The weekend drawn to scale, with the red marker around whichever class comes next.
export default function Timetable() {
  const { t } = useLang()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const next = nextClass(now), s = Math.max(0, Math.floor(next.wait / 1000))
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
  const isNext = (c) => c.batch === next.batch && c.venue === next.venue
  return (
    <section className="classes" id="classes">
      <header>
        <h2>{t.timesHead}</h2>
        <div className="count">
          <p>{next.wait > 0 ? t.next : t.now}, <b>{next.batch}</b></p>
          {next.wait > 0 && <div role="timer">{parts.map((n, i) => <span key={i}><b>{String(n).padStart(2, '0')}</b>{t.units[i]}</span>)}</div>}
        </div>
      </header>
      <div className="week">
        <div className="scale" aria-hidden="true">{hours.map((h) => <i key={h} style={{ '--a': at(h * 60) }}>{(h + 11) % 12 + 1}</i>)}</div>
        {DAYS.map((day) => (
          <div className="day" key={day}>
            <h3>{t.days[day]}</h3>
            <div className="track-day">
              {hours.map((h) => <i key={h} style={{ '--a': at(h * 60) }} />)}
              {CLASSES.filter((c) => c.day === day).map((c) => (
                <article key={c.batch + c.venue} className={`slot y${c.batch}`} style={{ '--a': at(c.start), '--b': (c.end - c.start) / 60 / (TO - FROM) }}>
                  <b>{c.batch}</b>
                  <p>{t.time(c.start, c.end)}</p>
                  <p>{t.venue[c.venue]}<Phone venue={c.venue} /></p>
                  {isNext(c) && <Ink kind="ring" />}
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
      {CLASSES.filter((c) => c.day === undefined).map((c) => (
        <p className="unset" key={c.batch + c.venue}><b>{c.batch}</b> {t.venue[c.venue]}. {t.ask} <Phone venue={c.venue} /></p>
      ))}
    </section>
  )
}
