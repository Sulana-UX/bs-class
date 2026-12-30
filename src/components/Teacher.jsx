import { img } from '../data.js'
import { useLang } from '../i18n.jsx'
import Icon from './Icon.jsx'

export default function Teacher() {
  const { t } = useLang()
  return (
    <section className="sir wrap" id="sir">
      <div className="profile">
        <img className="photo" src={img('explain')} alt={t.alt.explain} width="1536" height="2048" loading="lazy" />
        <div className="about">
          <h2>{t.name}</h2>
          <p className="first">{t.about[0]}</p>
          <p>{t.about[1]}</p>
          <ul className="quals">{t.quals.map(([a, b]) => <li key={a}><Icon name="degree" /><p><b>{a}</b>{b}</p></li>)}</ul>
        </div>
      </div>
      <div className="ways">{t.ways.map(([a, b]) => <div className="way" key={a}><h3>{a}</h3><p>{b}</p></div>)}</div>
    </section>
  )
}
