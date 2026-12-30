import { img } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function Teacher() {
  const { t } = useLang()
  return (
    <section className="sir wrap" id="sir">
      <h2>{t.name}</h2>
      <div className="tiles">
        <img className="photo" src={img('explain')} alt={t.alt.explain} width="1536" height="2048" loading="lazy" />
        <div className="about">
          <p>{t.about[0]}</p><p>{t.about[1]}</p>
          <dl>{t.quals.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
        {t.ways.map(([a, b]) => <div className="way" key={a}><h3>{a}</h3><p>{b}</p></div>)}
      </div>
    </section>
  )
}
