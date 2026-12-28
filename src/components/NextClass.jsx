import { useEffect, useState } from 'react'
import { nextClass } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function NextClass() {
  const { t } = useLang()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const c = nextClass(now)
  const s = Math.max(0, Math.floor(c.wait / 1000))
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
  return (
    <section className="next">
      <h2>{c.wait > 0 ? t.next : t.now}<b>{c.batch} Theory</b></h2>
      <p>{t.days[c.day]} {t.time(c.start, c.end)}<br />{t.venue[c.venue]}</p>
      {c.wait > 0 && (
        <div className="clock" role="timer">
          {parts.map((n, i) => <span key={i}><b>{String(n).padStart(2, '0')}</b>{t.units[i]}</span>)}
        </div>
      )}
    </section>
  )
}
