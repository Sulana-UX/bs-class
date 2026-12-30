import { useRef } from 'react'
import { img } from '../data.js'
import { useLang } from '../i18n.jsx'
import { calm, useScroll } from '../useScroll.js'

// The same photo twice: whole at the back, and him alone at the front. The title lives between them,
// and slides past behind him as the page is scrolled.
const Layer = ({ name, alt }) => (
  <picture>
    <source media="(max-aspect-ratio: 4/5)" srcSet={img(`${name}-tall`)} />
    <img src={img(name)} alt={alt} width="2560" height="1441" fetchPriority="high" />
  </picture>
)

export default function Opening() {
  const { t } = useLang()
  const box = useRef(null), stage = useRef(null)
  useScroll(() => {
    if (calm()) return
    const p = Math.min(1, Math.max(0, scrollY / (box.current.offsetHeight - innerHeight || 1)))
    stage.current.style.setProperty('--p', p.toFixed(4))
  })
  return (
    <section className="hero" id="top" ref={box}>
      <div className="stage" ref={stage}>
        <div className="scene">
          <Layer name="tea-hills" alt={t.alt.tea} />
          <h1>{t.subject.split(' ').map((w) => <span key={w}><i>{w}</i> </span>)}</h1>
          <Layer name="person" alt="" />
        </div>
        <div className="foot">
          <p><b>{t.name}</b>{t.level}</p>
          <div className="row"><a className="btn" href="#join">{t.joinBtn}</a><a className="btn plain" href="#classes">{t.seeTimes}</a></div>
        </div>
      </div>
    </section>
  )
}
