import { useRef } from 'react'
import { img } from '../data.js'
import { useLang } from '../i18n.jsx'
import { calm, useScroll } from '../useScroll.js'

const clamp = (n) => Math.min(1, Math.max(0, n))

// The full class: a rounded photo that opens out to the edges of the screen, then moves down over the students.
export default function Classroom() {
  const { t } = useLang()
  const box = useRef(null), stage = useRef(null), lines = useRef([])
  useScroll(() => {
    if (calm()) return
    const r = box.current.getBoundingClientRect(), vh = innerHeight
    if (r.top > vh || r.bottom < 0) return
    const open = clamp(1 - r.top / vh), p = clamp(-r.top / (r.height - vh))
    stage.current.style.setProperty('--shut', 1 - open * open)
    stage.current.style.setProperty('--p', p)
    lines.current.forEach((el, i) => el?.toggleAttribute('data-on', i === Math.min(2, Math.floor(p * 3))))
  })
  return (
    <section className="room" ref={box}>
      <div className="stage" ref={stage}>
        <img src={img('classroom')} width="2400" height="3200" alt={t.alt.room} loading="lazy" />
        <div className="lines">{t.lines.map((l, i) => <p key={i} ref={(el) => { lines.current[i] = el }}>{l}</p>)}</div>
      </div>
    </section>
  )
}
