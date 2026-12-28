import { img } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function Teacher() {
  const { t } = useLang()
  return (
    <section className="sir" id="sir">
      <img src={img('explain')} alt={t.alt.explain} width="1536" height="2048" loading="lazy" />
      <div>
        <h2>{t.name.split(' ').map((w) => <span key={w}>{w} </span>)}</h2>
        <p className="motto">{t.motto}</p>
        <div className="about">{t.about.map((p) => <p key={p}>{p}</p>)}</div>
        <ul className="ways">{t.ways.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}</ul>
        <dl>{t.quals.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </div>
    </section>
  )
}
