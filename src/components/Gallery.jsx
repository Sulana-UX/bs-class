import { useRef } from 'react'
import { img } from '../data.js'
import { useLang } from '../i18n.jsx'
import { calm, useScroll } from '../useScroll.js'

const SHOTS = ['smile', 'reading', 'notes', 'hero', 'plains', 'lounge', 'suit']

// A strip of film: scrolling down pulls it sideways.
export default function Gallery() {
  const { t } = useLang()
  const box = useRef(null), strip = useRef(null)
  useScroll(() => {
    if (calm()) return
    const r = box.current.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))
    // Each photo drifts a little inside its frame as it passes.
    for (const el of strip.current.querySelectorAll('img')) { const b = el.parentElement.getBoundingClientRect(); el.style.transform = `translateX(${((b.left + b.width / 2) / innerWidth - .5) * -9}%) scale(1.18)` }
    strip.current.style.transform = `translate3d(${-p * (strip.current.scrollWidth - box.current.clientWidth)}px,0,0)`
  })
  return (
    <section className="gallery" ref={box}>
      <div className="stage">
        <div className="strip" ref={strip}>
          <h2>{t.gallery}</h2>
          {SHOTS.map((n) => <figure key={n}><img src={img(n)} alt={t.alt[n]} width="1536" height="2048" loading="lazy" /></figure>)}
        </div>
      </div>
    </section>
  )
}
