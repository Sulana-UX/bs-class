import { useLayoutEffect, useRef, useState } from 'react'
import { BATCHES, PHONE, VENUES, img, tel } from '../data.js'
import Ink from './Ink.jsx'
import { useLang } from '../i18n.jsx'

function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {options.map(([v, label]) => (
        <label key={v}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
}

export default function Join() {
  const { t } = useLang()
  const [batch, setBatch] = useState('2028')
  const [venue, setVenue] = useState('siyathra')
  const [name, setName] = useState('')
  // The board ends part of the way down the photo and the form, wherever those fall on this screen.
  const box = useRef(null), call = useRef(null)
  useLayoutEffect(() => {
    const line = () => box.current.style.setProperty('--line', `${call.current.offsetTop + call.current.offsetHeight + 90}px`)
    line()
    const watch = new ResizeObserver(line)
    watch.observe(call.current)
    return () => watch.disconnect()
  }, [])
  const send = (e) => {
    e.preventDefault()
    location.href = `sms:${PHONE.replace(/\s/g, '')}?body=${encodeURIComponent(t.sms(name.trim(), batch, t.venue[venue]))}`
  }
  return (
    <section className="join" id="join" ref={box}>
      <div className="call" ref={call}>
        <h2>{t.joinHead}</h2>
        <p>{t.joinText}</p>
        <a className="number" href={tel(PHONE)}>{PHONE}<Ink kind="ring" /></a>
      </div>
      <img src={img('hills')} alt={t.alt.hills} width="1536" height="2048" loading="lazy" />
      <form onSubmit={send}>
        <Choice legend={t.year} name="batch" value={batch} onChange={setBatch} options={BATCHES.map((b) => [b, b])} />
        <Choice legend={t.place} name="venue" value={venue} onChange={setVenue} options={Object.keys(VENUES).map((v) => [v, t.venue[v]])} />
        <label className="field" htmlFor="name">{t.yourName}
          <input id="name" required pattern=".*\S.*" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} />
        </label>
        <button className="btn">{t.send}</button>
        <p className="hint">{t.hint}</p>
      </form>
      <footer><img src={img('logo-white')} alt="Business Studies" width="1273" height="699" loading="lazy" /><b>{t.name}</b><span>{t.level}, {t.subject}</span><span>{t.city}</span></footer>
    </section>
  )
}
