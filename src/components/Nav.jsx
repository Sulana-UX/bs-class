import { useLayoutEffect, useRef, useState } from 'react'
import { PHONE, img, tel } from '../data.js'
import { useLang } from '../i18n.jsx'
import { useScroll } from '../useScroll.js'
import Icon from './Icon.jsx'

export default function Nav() {
  const { t, lang, choose } = useLang()
  const [at, setAt] = useState('')
  const pill = useRef(null), mark = useRef(null)
  const ids = Object.keys(t.nav)
  useScroll(() => {
    const seen = ids.map((id) => [id, document.getElementById(id)?.getBoundingClientRect()]).filter(([, r]) => r && r.top < innerHeight * .45)
      .sort((a, b) => b[1].top - a[1].top)[0]
    setAt(seen ? seen[0] : '')
  })
  // The green pill slides to the section being read.
  useLayoutEffect(() => {
    const place = () => {
      const a = pill.current.querySelector('[aria-current]')
      mark.current.style.opacity = a ? 1 : 0
      if (a) { mark.current.style.width = `${a.offsetWidth}px`; mark.current.style.transform = `translateX(${a.offsetLeft}px)` }
    }
    place(); document.fonts?.ready.then(place); addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [at, lang])
  return (
    <header className="nav">
      <a className="mark glass" href="#top"><img src={img('logo')} alt="Business Studies" width="1273" height="699" /></a>
      <nav className="glass" ref={pill} aria-label={t.menu}>
        <i ref={mark} />
        {ids.map((id) => <a key={id} href={`#${id}`} aria-current={at === id ? 'true' : undefined}>{t.nav[id]}</a>)}
      </nav>
      <div className="ends">
        <div className="lang glass" role="group" aria-label="භාෂාව / Language">
          <button lang="si" aria-label="සිංහල" aria-pressed={lang === 'si'} onClick={() => choose('si')}>සිං</button>
          <button lang="en" aria-label="English" aria-pressed={lang === 'en'} onClick={() => choose('en')}>EN</button>
        </div>
        <a className="ring" href={tel(PHONE)} aria-label={`${t.call} ${PHONE}`}><Icon name="call" /><span>{t.call}</span></a>
      </div>
    </header>
  )
}
