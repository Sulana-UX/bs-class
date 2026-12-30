import { img } from '../data.js'
import { useLang } from '../i18n.jsx'

const SHOTS = ['hero', 'reading', 'smile', 'notes', 'suit']

export default function Gallery() {
  const { t } = useLang()
  return (
    <section className="gallery wrap">
      <h2>{t.gallery}</h2>
      <div className="album">{SHOTS.map((n) => <figure key={n} className={`shot-${n}`}><img src={img(n)} alt={t.alt[n]} width="1536" height="2048" loading="lazy" /></figure>)}</div>
    </section>
  )
}
