import { reviews } from '../data.js'
import { useLang } from '../i18n.jsx'

export default function Reviews() {
  const { t, lang } = useLang()
  if (!reviews.length) return null
  return (
    <section className="reviews wrap">
      <h2>{t.reviews.head}</h2>
      <div className="notes">
        {reviews.map((r, i) => (
          <figure key={i}>
            {r.sample && <span className="sample">{t.reviews.sample}</span>}
            <blockquote>{r.text[lang]}</blockquote>
            <figcaption><b>{r.name[lang]}</b>{r.batch} Theory, {t.venue[r.venue]}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
