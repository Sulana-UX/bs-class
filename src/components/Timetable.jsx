import { useEffect, useState } from 'react'
import { BATCHES, CLASSES, VENUES, nextClass, tel } from '../data.js'
import { useLang } from '../i18n.jsx'
import Icon from './Icon.jsx'

export default function Timetable() {
  const { t } = useLang()
  const [next, setNext] = useState(() => nextClass(Date.now()))
  useEffect(() => {
    const id = setInterval(() => setNext(nextClass(Date.now())), 30000)
    return () => clearInterval(id)
  }, [])
  return (
    <section className="classes wrap" id="classes">
      <h2>{t.timesHead}</h2>
      <div className="batches">
        {BATCHES.map((batch) => (
          <article className="batch" key={batch}>
            <h3>{batch}</h3><p>{t.batch[batch]}</p>
            <ul>
              {CLASSES.filter((c) => c.batch === batch).map((c) => (
                <li key={c.venue}>
                  <div>
                    {c.batch === next.batch && c.venue === next.venue && <em>{next.wait > 0 ? t.next : t.now}</em>}
                    <b>{c.day === undefined ? t.ask : t.days[c.day]}</b>
                    {c.day !== undefined && <span>{t.time(c.start, c.end)}</span>}
                    <span className="at"><Icon name="pin" />{t.venue[c.venue]}</span>
                  </div>
                  <a className="ring" href={tel(VENUES[c.venue].phone)}><Icon name="call" /><span>{VENUES[c.venue].phone}</span></a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
