import { img } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function Opening() {
  const { t } = useLang()
  return (
    <section className="opening" id="top">
      <img src={img('tea-hills')} alt={t.alt.tea} width="2560" height="1441" fetchPriority="high" />
      <div className="title">
        <p>{t.lead}</p>
        <h1>{t.subject}</h1>
        <p className="who">{t.level}, {t.name}</p>
        <div className="row"><a className="btn" href="#join">{t.joinBtn}</a><a className="btn ghost" href="#classes">{t.seeTimes}</a></div>
      </div>
    </section>
  )
}
