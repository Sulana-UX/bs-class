import { useRef } from 'react'
import { img } from '../data.js'
import { useLang } from '../i18n.jsx'
import { useScroll, calm } from '../useScroll.js'

const mix = (a, b, t) => a + (b - a) * t
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

// One long camera move: starts close on the teacher, tilts down over the full class.
export default function Classroom() {
  const { t: text } = useLang()
  const box = useRef(null), photo = useRef(null), lines = useRef([])
  useScroll(() => {
    if (calm()) return
    const r = box.current.getBoundingClientRect()
    const vw = box.current.clientWidth, vh = innerHeight
    if (r.top > vh || r.bottom < 0) return
    const p = clamp(-r.top / (r.height - vh), 0, 1)
    const t = p * p * (3 - 2 * p)
    const base = Math.max(vw, vh * 0.75)
    const w = base * mix(vw > vh ? 1.06 : 1.7, 1, t), h = w * 4 / 3
    const x = clamp(vw / 2 - w * 0.49, vw - w, 0)
    const y = clamp(vh * 0.45 - h * mix(0.17, 0.75, t), vh - h, 0)
    photo.current.style.transform = `translate3d(${x}px,${y}px,0) scale(${w / 2400})`
    const at = Math.min(2, Math.floor(p * 3))
    lines.current.forEach((el, i) => el?.toggleAttribute('data-on', i === at))
  })
  return (
    <section className="room" ref={box}>
      <div className="stage">
        <img ref={photo} src={img('classroom')} width="2400" height="3200" alt={text.alt.room} />
        <div className="lines">
          {text.lines.map((l, i) => <p key={i} ref={(el) => { lines.current[i] = el }}><span>{l}</span></p>)}
        </div>
      </div>
    </section>
  )
}
