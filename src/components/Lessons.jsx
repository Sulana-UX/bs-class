import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import Icon from './Icon.jsx'
import { FACES, ROUND } from '../questions.js'
import { calm } from '../useScroll.js'

// Which cells of a 3 x 3 grid hold a dot, for faces 1 to 6.
const PIPS = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]]
const TIME = 1500
const other = (n) => (n + 1 + Math.floor(Math.random() * 5)) % 6

export default function Lessons() {
  const { t, lang } = useLang()
  const [face, setFace] = useState(4)
  const [landed, setLanded] = useState(false)
  const [rolling, setRolling] = useState(false)
  const [pick, setPick] = useState(null)
  const [card, setCard] = useState(null) // the question on show
  const [marks, setMarks] = useState([]) // true or false for each answer in this round
  const [done, setDone] = useState(false)
  const used = useRef(new Set())
  const track = useRef(null), die = useRef(null), shade = useRef(null), timers = useRef([])
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => stop, [])

  const answer = (i) => { setPick(i); setMarks([...marks, i === card.ok]) }
  const roll = () => {
    if (rolling || (landed && pick === null && !done)) return
    if (!done && marks.length === ROUND) { setDone(true); return }
    if (done) { setDone(false); setMarks([]); used.current.clear() }
    // A question never comes twice in a round, so skip a face whose questions are finished.
    const left = (f) => FACES[f].items.filter((x) => !used.current.has(x))
    let end = other(face)
    while (!left(end).length) end = other(face)
    const next = left(end)[Math.floor(Math.random() * left(end).length)]
    used.current.add(next)
    setPick(null); setCard(next)
    if (calm()) { setFace(end); setLanded(true); return }
    setLanded(false); setRolling(true); stop()
    // The die comes in from the left edge, bounces three times and settles in the middle.
    const from = -(track.current.clientWidth / 2 + 80)
    const step = (offset, x, y, turn, easing) => ({ offset, easing, transform: `translate(${from * x}px, ${y}px) rotate(${turn}deg)` })
    die.current.animate([
      step(0, 1, -70, -900, 'ease-in'), step(.22, .62, 0, -560, 'ease-out'), step(.36, .42, -52, -400, 'ease-in'),
      step(.5, .25, 0, -270, 'ease-out'), step(.6, .15, -22, -180, 'ease-in'), step(.7, .07, 0, -90, 'ease-out'), step(1, 0, 0, 0),
    ], { duration: TIME })
    shade.current.animate([
      { offset: 0, transform: `translateX(${from}px) scale(.5)`, opacity: .2 }, { offset: .22, transform: `translateX(${from * .62}px)`, opacity: 1 },
      { offset: .36, transform: `translateX(${from * .42}px) scale(.6)`, opacity: .4 }, { offset: .5, transform: `translateX(${from * .25}px)`, opacity: 1 },
      { offset: .6, transform: `translateX(${from * .15}px) scale(.8)`, opacity: .7 }, { offset: .7, transform: `translateX(${from * .07}px)`, opacity: 1 }, { offset: 1, transform: 'none', opacity: 1 },
    ], { duration: TIME })
    // Faces change quickly at first, then slow down until the last one stays.
    const at = [90, 180, 280, 390, 520, 670, 840]
    let now = face
    at.forEach((ms, i) => {
      now = i === at.length - 1 ? end : other(now)
      const n = now
      timers.current.push(setTimeout(() => setFace(n), ms))
    })
    timers.current.push(setTimeout(() => { setRolling(false); setLanded(true) }, TIME))
  }

  const q = landed && !done ? card : null
  const [ask, ...options] = q ? q[lang] : []
  const topic = q ? FACES[face].topic : null
  const score = marks.filter(Boolean).length
  const site = location.origin + location.pathname
  const share = `https://wa.me/?text=${encodeURIComponent(`${t.quiz.message(score, ROUND)}\n${site}?lang=${lang}#syllabus`)}`
  return (
    <section className="lessons" id="syllabus">
      <div className="wrap">
      <h2>{t.topicsHead}</h2>
      <p>{t.topicsText}</p>
      <div className="bento">
        <div className="game">
          <h3>{q ? t.topics[topic] : done ? `${t.quiz.score} ${score}/${ROUND}` : t.quiz.head}</h3>
          <div className="marks" aria-hidden="true">{Array.from({ length: ROUND }, (_, i) => <i key={i} className={i < marks.length ? marks[i] ? 'yes' : 'miss' : ''} />)}</div>
          {!done && marks.length > 0 && <p className="tally">{t.quiz.question} {Math.min(ROUND, marks.length + (pick === null ? 1 : 0))}/{ROUND}, {t.quiz.score} {score}</p>}
          <div className="track" ref={track}>
            <i className="shade" ref={shade} />
            <button className="die" ref={die} onClick={roll} aria-label={t.quiz.roll}>
              {PIPS[face].map((c) => <b key={c} style={{ gridArea: `${Math.ceil(c / 3)} / ${(c - 1) % 3 + 1}` }} />)}
            </button>
          </div>
          <div className="ask-one" aria-live="polite">
            {q ? (
              <>
                <p>{ask}</p>
                <div className="answers">
                  {options.map((a, i) => (
                    <button key={i} disabled={pick !== null} onClick={() => answer(i)} className={pick === null ? '' : i === q.ok ? 'ok' : i === pick ? 'no' : 'dim'}>{a}</button>
                  ))}
                </div>
                <p className="verdict"><b>{pick === null ? '' : pick === q.ok ? t.quiz.right : `${t.quiz.wrong} ${options[q.ok]}`}</b></p>
              </>
            ) : done ? (
              <>
                <p>{t.quiz.end[score >= 8 ? 2 : score >= 5 ? 1 : 0]}</p>
                <a className="btn share" href={share} target="_blank" rel="noreferrer">{t.quiz.share}</a>
              </>
            ) : <p>{t.quiz.text}</p>}
          </div>
          <button className="btn" onClick={roll} disabled={rolling || (q && pick === null)}>{done ? t.quiz.restart : marks.length === ROUND ? t.quiz.result : landed ? t.quiz.again : t.quiz.roll}</button>
        </div>
        <ul className={q ? 'topics picked' : 'topics'}>{t.topics.map((x, i) => <li key={i} className={topic === i ? 'hit' : ''}><Icon name={i} />{x}</li>)}</ul>
      </div>
      </div>
    </section>
  )
}
