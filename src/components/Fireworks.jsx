import { useEffect, useRef } from 'react'
import { calm } from '../useScroll.js'

// Burning salts: gold and silver most of the time, a coloured shell now and then.
const GOLD = [255, 196, 104], SILVER = [255, 240, 218], RED = [255, 98, 72], GREEN = [104, 240, 164], BLUE = [122, 178, 255]
const KINDS = [
  { colour: GOLD, count: 150, life: 3.4, drag: 1.5, fall: 74, tail: .34, name: 'willow' },
  { colour: SILVER, count: 130, life: 2, drag: 2.1, fall: 46, tail: .1, crackle: true },
  { colour: GOLD, count: 140, life: 2.1, drag: 2, fall: 50, tail: .13, crackle: true },
  { colour: GREEN, core: SILVER, count: 130, life: 1.9, drag: 2.2, fall: 44, tail: .1 },
  { colour: RED, core: GOLD, count: 130, life: 1.9, drag: 2.2, fall: 44, tail: .1 },
  { colour: BLUE, core: SILVER, count: 120, life: 1.8, drag: 2.2, fall: 44, tail: .09 },
]
const WRITING = { colour: GOLD, life: 3.1, drag: 3.6, fall: 13, tail: .05, crackle: true }
const LEVELS = 5
const between = (a, b) => a + Math.random() * (b - a)

// Where a year's digits are made of light, as points around the middle.
function digits(text, width) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d', { willReadFrequently: true })
  c.width = 400; c.height = 170
  ctx.font = '800 168px "Onest Variable", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(text, 200, 90, 390)
  const { data } = ctx.getImageData(0, 0, 400, 170), out = [], count = width < 420 ? 420 : 760
  // Scattered, not in rows: sparks never line up.
  for (let tries = 0; out.length < count && tries < 20000; tries++) {
    const x = Math.random() * 400, y = Math.random() * 170
    if (data[((y | 0) * 400 + (x | 0)) * 4 + 3] > 128) out.push([(x - 200) / 400 * width, (y - 85) / 400 * width])
  }
  return out
}

// Fireworks behind whatever they are placed in. `year` is written in the sky first; `salvo` going up sets off a big finish.
export default function Fireworks({ year, salvo = 0, pace = 1 }) {
  const ref = useRef(null), show = useRef(null)

  useEffect(() => {
    if (calm()) return
    const canvas = ref.current, ctx = canvas.getContext('2d'), host = canvas.parentElement
    let w = 0, h = 0, id = 0, last = 0, wait = year ? 3.3 : .4, rockets = [], shells = [], seen = false, slow = 0, weak = false
    const later = [] // [seconds from now, what to do]

    const glow = document.createElement('canvas'); glow.width = glow.height = 64
    const g = glow.getContext('2d'), soft = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    soft.addColorStop(0, 'rgba(255,238,205,1)'); soft.addColorStop(.16, 'rgba(255,214,150,.5)'); soft.addColorStop(.45, 'rgba(255,190,120,.12)'); soft.addColorStop(1, 'rgba(255,180,110,0)')
    g.fillStyle = soft; g.fillRect(0, 0, 64, 64)
    const spot = (x, y, r, a) => { ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glow, x - r, y - r, r * 2, r * 2) }

    const size = () => {
      const d = weak ? 1 : Math.min(devicePixelRatio || 1, 1.5)
      w = host.clientWidth; h = host.clientHeight
      canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    const burst = (x, y, kind, reach) => {
      const stars = Array.from({ length: Math.round(kind.count * (w < 700 ? .7 : 1)) }, () => {
        // Even over a ball, seen from the side, so the rim is bright like a real shell.
        const up = between(-1, 1), a = between(0, 6.283), flat = Math.sqrt(1 - up * up), v = reach * kind.drag * between(.86, 1.05)
        return { vx: Math.cos(a) * flat * v, vy: up * v, life: kind.life * between(.7, 1), bright: between(.55, 1), beat: between(0, 6.28) }
      })
      if (kind.core) for (let i = 0; i < 34; i++) { const a = between(0, 6.283), v = reach * kind.drag * between(.1, .42); stars.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: kind.life * .75, bright: 1, beat: a, core: true }) }
      shells.push({ x, y, t: 0, kind, stars, reach })
    }
    const write = (text, x, y, width) => {
      const stars = digits(text, width).map(([dx, dy]) => ({ vx: (dx + between(-1.5, 1.5)) * WRITING.drag, vy: (dy + between(-1.5, 1.5)) * WRITING.drag, life: WRITING.life * between(.72, 1), bright: between(.7, 1), beat: between(0, 6.28) }))
      shells.push({ x, y, t: 0, kind: WRITING, stars, reach: width * .4 })
    }
    // A shell climbs, slows down, and opens at the top.
    const launch = (x, y, then) => rockets.push({ x, y, from: Math.min(h + 10, y + Math.max(260, h * .55)), lean: between(-26, 26), t: 0, time: between(.95, 1.25), then })
    const random = () => {
      const kind = KINDS[Math.random() < .3 ? 0 : Math.floor(between(1, KINDS.length))]
      const x = between(w * .06, w * .96), y = between(.12, .46) * Math.min(h, innerHeight)
      launch(x, y, (a, b) => burst(a, b, kind, between(.13, .21) * Math.min(Math.max(w, 560), 1100)))
    }
    const finish = () => { for (let i = 0; i < 11; i++) later.push([i * .34 + between(0, .2), random]) }

    const where = (s, q, t) => {
      const k = s.kind.drag, e = (1 - Math.exp(-k * t)) / k
      return [s.x + q.vx * e, s.y + q.vy * e + s.kind.fall * (t - e) / k * 1.6]
    }
    const draw = (now) => {
      id = requestAnimationFrame(draw)
      const dt = Math.min(.05, (now - last) / 1000); last = now
      // Half a second of missed frames: go easier on this device from here on.
      if (!weak && (slow = Math.max(0, slow + (dt > .03 ? dt : -dt / 2))) > .5) { weak = true; size() }
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'

      if ((wait -= dt) < 0) { random(); if (Math.random() < .3) later.push([.25, random]); wait = between(.9, 2.1) / pace }
      for (let i = later.length - 1; i >= 0; i--) if ((later[i][0] -= dt) < 0) later.splice(i, 1)[0][1]()

      rockets = rockets.filter((r) => {
        r.t += dt / r.time
        const spotAt = (t) => { const e = 1 - (1 - t) ** 2; return [r.x - r.lean * (1 - e), r.from + (r.y - r.from) * e] }
        if (r.t >= 1) { r.then(r.x, r.y); return false }
        for (let i = 0; i < 9; i++) {
          const t = r.t - i * .014; if (t < 0) break
          const [x, y] = spotAt(t); spot(x + between(-.7, .7), y, 5 - i * .4, (.55 - i * .055) * (1.1 - r.t * .6))
        }
        return true
      })

      shells = shells.filter((s) => {
        s.t += dt
        const { kind, t } = s
        if (t > kind.life) return false
        // The flash lights up the smoke and the sky around it for a moment.
        spot(s.x, s.y, s.reach * 2.3, .7 * Math.exp(-t * 6) + .24 * Math.exp(-t * 1.5))
        // White hot at first, then its own colour, then a dull ember.
        const hot = Math.max(0, 1 - t * 3.2), ember = Math.max(0, t / kind.life - .5) * 1.1
        const tint = (base) => `rgb(${base.map((v, n) => Math.round((v + (255 - v) * hot) * (1 - ember * [.12, .5, .7][n])))})`
        // Sparks of about the same brightness are drawn in one go, which keeps slow phones smooth.
        for (const core of kind.core ? [false, true] : [false]) {
          const heads = Array.from({ length: LEVELS }, () => new Path2D()), tails = heads.map(() => new Path2D())
          s.stars.forEach((q, n) => {
            const age = t / q.life
            if (!!q.core !== core || age >= 1 || (weak && n % 2 && kind !== WRITING)) return
            let light = q.bright * (1 - age ** 2.4)
            if (kind.crackle && age > .5) light *= .35 + .9 * Math.abs(Math.sin(now / 38 + q.beat * 9)) ** 3 // glitter as it dies
            const level = Math.min(LEVELS - 1, Math.floor(light * LEVELS))
            const [x, y] = where(s, q, t), [mx, my] = where(s, q, Math.max(0, t - kind.tail * .4)), [bx, by] = where(s, q, Math.max(0, t - kind.tail))
            heads[level].moveTo(mx, my); heads[level].lineTo(x, y); tails[level].moveTo(bx, by); tails[level].lineTo(mx, my)
          })
          ctx.strokeStyle = tint(core ? kind.core : kind.colour)
          for (let n = 0; n < LEVELS; n++) {
            const light = (n + .6) / LEVELS
            ctx.globalAlpha = light * .42; ctx.lineWidth = 1.5; ctx.stroke(tails[n])
            if (!weak) { ctx.globalAlpha = light * .16; ctx.lineWidth = 7; ctx.stroke(heads[n]) } // the glow around each spark
            ctx.globalAlpha = Math.min(1, light * 1.15); ctx.lineWidth = 2.3; ctx.stroke(heads[n])
          }
        }
        return true
      })
    }

    const click = (e) => {
      if (e.target.closest('a, button, input, label, form')) return
      const r = canvas.getBoundingClientRect()
      launch(e.clientX - r.left, e.clientY - r.top, (a, b) => burst(a, b, KINDS[Math.floor(between(0, KINDS.length))], between(.14, .2) * Math.min(Math.max(w, 560), 1100)))
    }
    show.current = finish
    size()
    if (year) document.fonts.load('800 168px "Onest Variable"').catch(() => {}).then(() => {
      if (!show.current) return
      const wide = w > 820, x = wide ? w * .29 : w * .5, y = Math.min(h, innerHeight) * (wide ? .43 : .36)
      launch(x, y, (a, b) => write(year, a, b, wide ? Math.min(620, w * .46) : w * .84))
    })
    const resize = new ResizeObserver(size); resize.observe(host)
    // Only burns while it is on screen.
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === seen) return
      seen = e.isIntersecting; cancelAnimationFrame(id)
      if (seen) { last = performance.now(); id = requestAnimationFrame(draw) }
    })
    watch.observe(host); host.addEventListener('click', click)
    return () => { show.current = null; cancelAnimationFrame(id); resize.disconnect(); watch.disconnect(); host.removeEventListener('click', click) }
  }, [])

  useEffect(() => { if (salvo) show.current?.() }, [salvo])
  return <canvas className="fireworks" ref={ref} aria-hidden="true" />
}
