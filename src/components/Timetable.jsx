import { BATCHES, CLASSES, VENUES, tel } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function Timetable() {
  const { t } = useLang()
  return (
    <section className="classes" id="classes">
      <h2>{t.timesHead}</h2>
      <div className="passes">
        {BATCHES.map((batch) => (
          <article key={batch}>
            <header><h3>{batch}</h3><p>{t.batch[batch]}</p></header>
            <ul>
              {CLASSES.filter((c) => c.batch === batch).map((c) => (
                <li key={c.venue}>
                  <p className="when">{c.day === undefined ? t.ask : <><b>{t.days[c.day]}</b>{t.time(c.start, c.end)}</>}</p>
                  <p>{t.venue[c.venue]}<a href={tel(VENUES[c.venue].phone)}>{VENUES[c.venue].phone}</a></p>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
