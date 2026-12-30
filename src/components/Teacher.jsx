import { img } from '../data.js'
import { useLang } from '../i18n.jsx'
import Ink from './Ink.jsx'

const MARKS = ['ring', 'under', 'dot']

// The classroom wall in the photo carries on across the page: he stands at the end of it, the words are on the board.
export default function Teacher() {
  const { t } = useLang()
  return (
    <section className="sir" id="sir">
      <picture>
        <source media="(max-width: 900px)" srcSet={img('explain')} />
        <img className="wall" src={img('wall')} alt={t.alt.explain} width="3072" height="1990" loading="lazy" />
      </picture>
      <div className="board">
        <h2>{t.name}</h2>
        <ul className="ways">{t.ways.map(([a, b], i) => <li key={a}><b><span>{a}<Ink key={a} kind={MARKS[i]} /></span></b>{b}</li>)}</ul>
      </div>
      <div className="lower">
        <div className="about">{t.about.map((p) => <p key={p}>{p}</p>)}</div>
        <dl>{t.quals.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </div>
    </section>
  )
}
