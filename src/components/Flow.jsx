import { useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { calm } from '../useScroll.js'

const OUTSIDE = ['state', 'bank', 'insurance', 'trade']
const INSIDE = ['operations', 'marketing', 'finance', 'people']

// How a business works: what comes in from outside on one side, the departments on the other,
// and dots travelling along the lines between them.
export default function Flow() {
  const { t, lang } = useLang()
  const box = useRef(null), hub = useRef(null), nodes = useRef({})
  const [lines, setLines] = useState(null)
  const [on, setOn] = useState(null)

  // The lines are measured from the real boxes, so they fit every screen and both languages.
  useLayoutEffect(() => {
    const measure = () => {
      const b = box.current.getBoundingClientRect()
      const at = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top, x: (r.left + r.right) / 2 - b.left, y: (r.top + r.bottom) / 2 - b.top } }
      const h = at(hub.current), wide = at(nodes.current.state).r < h.l
      const draw = (id, i, coming) => {
        const n = at(nodes.current[id])
        if (wide) {
          const spread = (i - 1.5) * 16
          const [x1, y1, x2, y2] = coming ? [n.r, n.y, h.l, h.y + spread] : [h.r, h.y + spread, n.l, n.y]
          const m = (x1 + x2) / 2
          return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`
        }
        // On a phone every line joins one stem that runs down between the two columns.
        const side = n.x < h.x ? n.r : n.l
        return coming ? `M${side} ${n.y}Q${h.x} ${n.y} ${h.x} ${n.y + 26}L${h.x} ${h.t}` : `M${h.x} ${h.b}L${h.x} ${n.y - 26}Q${h.x} ${n.y} ${side} ${n.y}`
      }
      setLines({ w: b.width, h: b.height, all: [...OUTSIDE.map((id, i) => [id, draw(id, i, true), true]), ...INSIDE.map((id, i) => [id, draw(id, i, false), false])] })
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current)
    document.fonts?.ready.then(() => box.current && measure())
    return () => watch.disconnect()
  }, [lang])

  const node = (id) => (
    <button key={id} ref={(el) => { nodes.current[id] = el }} aria-pressed={on === id}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(id)} onFocus={() => setOn(id)} onClick={() => setOn(id)}>{t.flow.parts[id][0]}</button>
  )
  return (
    <section className="flow wrap">
      <div className="panel">
      <h2>{t.flow.head}</h2>
      <p className="intro">{t.flow.text}</p>
      <div className="map" ref={box} onPointerLeave={(e) => e.pointerType === 'mouse' && setOn(null)}>
        {lines && (
          <svg viewBox={`0 0 ${lines.w} ${lines.h}`} width={lines.w} height={lines.h} aria-hidden="true">
            {lines.all.map(([id, d]) => <path key={id} d={d} className={on === id ? 'on' : ''} />)}
            {!calm() && lines.all.flatMap(([id, d, coming], i) => [0, 1].map((k) => {
              const dur = 3.4 + (i % 4) * .45
              return (
                <circle key={id + k} r={on === id ? 7 : 5} className={coming ? 'in' : 'out'} opacity="0">
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.88;1" dur={`${dur}s`} begin={`${-(i * .7 + k * dur / 2)}s`} repeatCount="indefinite" />
                  <animateMotion path={d} dur={`${dur}s`} begin={`${-(i * .7 + k * dur / 2)}s`} repeatCount="indefinite" />
                </circle>
              )
            }))}
          </svg>
        )}
        <div className="side" role="group" aria-label={t.flow.outside}><h3>{t.flow.outside}</h3>{OUTSIDE.map(node)}</div>
        <div className="hub" ref={hub} aria-live="polite">
          <b>{on ? t.flow.parts[on][0] : t.flow.hub}</b>
          <p>{on ? t.flow.parts[on][1] : t.flow.hint}</p>
        </div>
        <div className="side" role="group" aria-label={t.flow.inside}><h3>{t.flow.inside}</h3>{INSIDE.map(node)}</div>
      </div>
      </div>
    </section>
  )
}
