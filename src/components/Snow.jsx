import { useEffect, useRef } from 'react'
import { isSnowSeason } from '../data.js'
import { calm } from '../useScroll.js'
import { Lump, flakes as cutFlakes, lie, snowTile } from '../snowLook.js'

// What the snow settles on, besides the bottom of the screen.
const PARTS = '.next, .batch, .game, .notes figure, .join form'
const STEP = 4 // width of one column of settled snow, in pixels
const G = 1500 // gravity on a thrown snowball

// A strip of settled snow along the top edge of one thing.
class Drift {
  constructor(box, layer, max, tile) {
    Object.assign(this, box, { max, dirty: true })
    this.cols = Math.max(2, Math.ceil(box.w / STEP) + 1)
    this.top = max + 8
    // Follow round corners: `drop` is how far the edge has curved down, `room` how much snow fits there.
    this.drop = []; this.room = []; this.snow = []
    for (let i = 0; i < this.cols; i++) {
      const x = Math.min(box.w, i * STEP), edge = Math.min(x, box.w - x), r = box.r
      this.drop[i] = edge < r ? r - Math.sqrt(Math.max(0, r * r - (r - edge) ** 2)) : 0
      const start = r * .3
      this.room[i] = Math.min(1, Math.max(0, (edge - start) / 26)) ** .6 * (.76 + .24 * lie(x * 1.3 + box.x + box.y))
      this.snow[i] = this.room[i] * max * .2
    }
    const tall = this.top + Math.min(box.r, 30) + 2, d = Math.min(devicePixelRatio || 1, 2)
    this.el = document.createElement('canvas')
    this.el.width = box.w * d; this.el.height = tall * d
    this.el.style.cssText = `position:absolute;left:${box.x}px;top:${box.y - this.top}px;width:${box.w}px;height:${tall}px`
    this.ctx = this.el.getContext('2d'); this.ctx.scale(d, d)
    this.fill = this.ctx.createPattern(tile, 'repeat'); this.fill.setTransform?.(new DOMMatrix().scale(.5))
    this.grain = Array.from({ length: this.cols }, () => (Math.random() - .5) * 1.1) // the edge is never quite smooth
    layer.append(this.el)
  }
  // Adds snow around x, or takes it away when height is negative. Returns how much really changed.
  add(x, width, height) {
    let change = 0
    const from = Math.max(0, Math.floor((x - width / 2) / STEP)), to = Math.min(this.cols - 1, Math.ceil((x + width / 2) / STEP))
    for (let i = from; i <= to; i++) {
      const bump = Math.cos(Math.min(1, Math.abs(i * STEP - x) / (width / 2)) * Math.PI / 2)
      const was = this.snow[i]
      this.snow[i] = Math.max(0, Math.min(this.room[i] * this.max, was + bump * height))
      change += (this.snow[i] - was) * STEP
    }
    this.dirty = true
    return change
  }
  depth(x) { return this.snow[Math.max(0, Math.min(this.cols - 1, Math.round(x / STEP)))] }
  // Loose snow slides: sharp bumps and holes slowly level out.
  settle() {
    const { snow } = this
    for (let i = 1; i < this.cols - 1; i++) snow[i] += ((snow[i - 1] + snow[i + 1]) / 2 - snow[i]) * .12
    this.dirty = true
  }
  draw() {
    if (!this.dirty) return
    this.dirty = false
    const { ctx, w, snow, cols } = this, foot = (i) => this.top + this.drop[i]
    const y = (i) => foot(i) - snow[i] + this.grain[i] * Math.min(1, snow[i] / 4)
    ctx.clearRect(0, 0, w, 200)
    ctx.beginPath(); ctx.moveTo(0, y(0))
    for (let i = 1; i < cols; i++) ctx.quadraticCurveTo((i - 1) * STEP, y(i - 1), (i - .5) * STEP, (y(i - 1) + y(i)) / 2)
    ctx.lineTo(w, y(cols - 1))
    // The lower edge is uneven too, where the snow hangs over a little.
    for (let i = cols - 1; i >= 0; i--) ctx.lineTo(i * STEP, foot(i) + Math.min(3.5, snow[i] * .35) * (.55 + .45 * lie(i * 23)))
    ctx.closePath()
    ctx.save()
    ctx.shadowColor = 'rgba(52,80,104,.5)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 1
    ctx.fillStyle = this.fill; ctx.fill()
    ctx.restore()
    ctx.save(); ctx.clip()
    // Slopes facing away from the light are darker.
    const across = ctx.createLinearGradient(0, 0, w, 0), every = Math.max(3, Math.ceil(cols / 160))
    for (let i = 0; i < cols; i += every) {
      const lean = (snow[Math.max(0, i - 3)] - snow[Math.min(cols - 1, i + 3)]) / (6 * STEP)
      across.addColorStop(Math.min(1, i * STEP / w), `rgba(86,116,144,${Math.min(.4, Math.max(0, .01 + lean * 1.1)).toFixed(3)})`)
    }
    ctx.fillStyle = across; ctx.fillRect(0, 0, w, 200)
    // And so is the snow deeper down.
    const down = ctx.createLinearGradient(0, this.top - this.max * .8, 0, this.top + 5)
    down.addColorStop(0, 'rgba(98,128,156,0)'); down.addColorStop(1, 'rgba(98,128,156,.2)')
    ctx.fillStyle = down; ctx.fillRect(0, 0, w, 200)
    ctx.restore()
  }
}

// Soft snow during the Christmas season. It settles on the page and along the bottom of the screen.
// The snow lying there gathers into a snowball, which grows as it is rolled and can be thrown.
export default function Snow() {
  const sky = useRef(null), onPage = useRef(null), ground = useRef(null), hand = useRef(null)
  const on = isSnowSeason() && !calm()

  useEffect(() => {
    if (!on) return
    const canvas = sky.current, ctx = canvas.getContext('2d'), el = hand.current
    const tile = snowTile(), cut = cutFlakes()
    const lumps = [1, 2, 3, 4].map((n) => new Lump(28, .13, n).el)
    const snowball = new Lump(150)
    el.append(snowball.el)
    const pick = (list) => list[Math.floor(Math.random() * list.length)]

    let w = 0, h = 0, bed = 0, flakes = [], bits = [], grains = [], drifts = [], floor = null, id = 0, last = 0, drawn = 0, grown = 0, waiting = 0, gathered = 0
    // `mass` is the snow in the ball: 0 is nothing yet, 1 is as big as it gets by itself.
    const ball = { state: 'rest', x: 0, y: 0, vx: 0, vy: 0, r: 23, mass: 0, turn: 0, path: [] }
    const R = () => ball.r * Math.sqrt(ball.mass)
    const full = () => Math.PI * ball.r ** 2
    const BIGGEST = innerWidth <= 600 ? 2 : 4

    // ---- where things are ----
    const radius = (e) => Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, e.offsetHeight / 2)
    const measure = () => {
      waiting = 0
      const old = new Map(drifts.map((d) => [d.of, d]))
      const wide = document.documentElement.clientWidth, changed = wide !== w
      w = wide; h = innerHeight
      ball.r = w <= 600 ? 17 : 23
      const bar = document.querySelector('.nav nav')
      bed = getComputedStyle(bar).position === 'fixed' ? h - bar.offsetHeight : h // on phones the snow lies on the tab bar
      ground.current.style.bottom = `${h - bed}px`
      const d = Math.min(devicePixelRatio || 1, 2)
      canvas.width = w * d; canvas.height = h * d; canvas.style.width = `${w}px`
      ctx.setTransform(d, 0, 0, d, 0, 0)
      if (changed) flakes = Array.from({ length: Math.min(190, Math.max(70, Math.round(w * h / 5800))) }, make)
      const place = (e) => {
        let x = 0, y = 0
        for (let n = e; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop } // ignores running animations
        const was = old.get(e), next = { x, y, w: e.offsetWidth, r: radius(e), of: e }
        if (was && Math.abs(was.x - x) < 1 && Math.abs(was.y - y) < 1 && was.w === next.w) { old.delete(e); return was }
        const drift = new Drift(next, onPage.current, next.w < 320 ? 10 : 17, tile)
        if (was && was.cols === drift.cols) drift.snow = was.snow
        return drift
      }
      drifts = [...document.querySelectorAll(PARTS)].filter((e) => e.offsetWidth).map((e) => place(e))
      old.forEach((x) => x.el.remove())
      if (!floor || floor.w !== w) {
        floor?.el.remove()
        floor = new Drift({ x: 0, y: 34, w, r: 0 }, ground.current, w <= 600 ? 34 : 42, tile)
        floor.room = floor.room.map((_, i) => .7 + .3 * lie(i * STEP + 60))
        floor.snow = floor.room.map((v) => v * floor.max * .55)
      }
    }
    const later = () => { if (!waiting) waiting = requestAnimationFrame(measure) }

    const make = () => {
      // Most flakes are far away: tiny and slow. A few pass close to the eye, large and out of focus.
      const near = Math.random() ** 2.6, close = near > .8
      return { x: Math.random() * w, y: Math.random() * h, img: pick(close ? cut.blur : cut.small), size: close ? 15 + near * 13 : 3.5 + near * 11,
        fall: 34 + near * 105, near, sway: 5 + Math.random() * 16, pace: 1100 + Math.random() * 1500, phase: Math.random() * 6.28, alpha: close ? .5 : .72 + Math.random() * .28, lands: !close && Math.random() < .5 }
    }
    // The drift a falling thing passes between two heights on screen, if any.
    const hit = (x, y0, y1) => drifts.find((d) => {
      const top = d.y - scrollY
      return top > 0 && x > d.x + d.r * .4 && x < d.x + d.w - d.r * .4 && y0 <= top && y1 > top
    })

    // ---- the snowball ----
    // It forms at the right, out of the snow lying around that spot.
    const home = () => w - (w <= 600 ? 48 : 90)
    const gather = (now) => {
      if (ball.mass + grains.length * .022 >= 1 || now - gathered < 90) return
      gathered = now
      // Look for a place with plenty of snow near the ball, and let a little of it roll over.
      let from = null
      for (let i = 0; i < 4; i++) {
        const x = ball.x + (Math.random() - .5) * 2 * Math.min(260, w * .6)
        if (x > 0 && x < w && Math.abs(x - ball.x) > R() && (from === null || floor.depth(x) > floor.depth(from))) from = x
      }
      if (from === null || floor.depth(from) < 3) return
      floor.add(from, 36, -1.6)
      grains.push({ x: from, img: pick(lumps), size: 6 + Math.random() * 6, hop: Math.random() * 6.28 })
    }
    const splat = (x, y, drift) => {
      const size = Math.sqrt(ball.mass)
      // It bursts into lumps, crumbs and a puff of powder.
      for (let i = 0; i < 10 + size * 12; i++) {
        const a = Math.random() * Math.PI, v = 50 + Math.random() ** 2 * 330, big = Math.random() < .35
        bits.push({ x, y, vx: Math.cos(a) * v + ball.vx * .12, vy: -Math.sin(a) * v, img: big ? pick(lumps) : pick(cut.small), size: big ? 5 + Math.random() * 9 * size : 3 + Math.random() * 5, life: 1 })
      }
      for (let i = 0; i < 6; i++) bits.push({ x, y, vx: (Math.random() - .5) * 130 + ball.vx * .05, vy: -20 - Math.random() * 60, img: pick(cut.blur), size: 24 * size, life: .75, powder: true })
      if (drift) drift.add(x - drift.x, 50 + 40 * size, 11 * size) // its snow goes back where it lands
      Object.assign(ball, { state: 'rest', mass: 0, x: home(), vx: 0, vy: 0 })
    }
    const down = (e) => {
      if (e.button || ball.state !== 'rest' || e.target.closest('a, button, input, label')) return
      const { clientX: x, clientY: y } = e
      const onBall = ball.mass > .1 && Math.hypot(x - ball.x, y - ball.y) < R() + 12
      const onSnow = x < w && (y > bed - Math.max(14, floor.depth(x)) || ground.current.contains(e.target))
      if (!onBall && !onSnow) return
      e.preventDefault()
      // Started somewhere else in the snow: the old ball falls apart and a new one begins here.
      if (!onBall) { floor.add(ball.x, 60, 10 * ball.mass); ball.mass = .05; ball.x = x }
      grains = []
      Object.assign(ball, { state: 'held', id: e.pointerId, aim: { x, y }, path: [{ x, y, t: performance.now() }] })
    }
    const move = (e) => {
      if (ball.state !== 'held' || e.pointerId !== ball.id) return
      ball.aim = { x: e.clientX, y: e.clientY }
      ball.path = [...ball.path, { ...ball.aim, t: performance.now() }].slice(-8)
    }
    const up = (e) => {
      if (ball.state !== 'held' || e.pointerId !== ball.id) return
      const now = performance.now(), recent = ball.path.filter((p) => now - p.t < 110), a = recent[0], b = recent.at(-1)
      const t = a && b && b.t > a.t ? Math.max(16, b.t - a.t) / 1000 : 0, limit = (v) => Math.max(-2200, Math.min(2200, v))
      ball.vx = t ? limit((b.x - a.x) / t) : 0; ball.vy = t ? limit((b.y - a.y) / t) : 0
      if (ball.path.length < 3 && ball.mass > .3) { // only tapped: toss it across the screen
        ball.vx = (ball.x > w / 2 ? -1 : 1) * w * (.3 + Math.random() * .3); ball.vy = -Math.sqrt(2 * G * h * .6)
      }
      // Let go while still in the snow: it stays there and goes on gathering.
      const lying = ball.y + R() > bed - floor.depth(ball.x) - 6 && ball.vy > -250
      ball.state = lying ? 'rest' : 'fly'
    }
    const moveBall = (dt, now) => {
      if (ball.state === 'rest') {
        if (!ball.x || ball.x > w - ball.r) ball.x = home()
        gather(now)
        ball.y = bed - floor.depth(ball.x) - R() + Math.max(5, R() * .36) // it sinks in a little
      }
      if (ball.state === 'held') {
        const from = ball.x, r = R(), low = bed - r - 3
        ball.x = Math.max(0, Math.min(w, ball.aim.x)); ball.y = Math.min(ball.aim.y, low)
        const path = Math.abs(ball.x - from)
        ball.turn += (ball.x - from) / Math.max(8, r) * 57
        // Rolled through the snow, it picks up what it passes over and leaves a bare track.
        if (path > .5 && ball.y + r > bed - floor.depth(ball.x) - 8) {
          for (let d = 0; d <= path; d += 10) {
            const x = from + Math.sign(ball.x - from) * d
            const take = ball.mass < BIGGEST ? -Math.max(0, floor.depth(x) - 4) * .55 : 0
            ball.mass = Math.min(BIGGEST, ball.mass - floor.add(x, Math.max(26, r * 1.5), take) / full() * .55)
          }
          if (Math.random() < .5) bits.push({ x: ball.x, y: bed - floor.depth(ball.x) - 4, vx: (from - ball.x) * 6, vy: -60 - Math.random() * 90, img: pick(Math.random() < .4 ? lumps : cut.small), size: 4 + Math.random() * 5, life: .7 })
        }
      }
      if (ball.state === 'fly') {
        const r = R(), y0 = ball.y + r
        ball.vy += G * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.turn += ball.vx * dt * 2
        const drift = ball.vy > 0 && hit(ball.x, y0, ball.y + r)
        if (drift) splat(ball.x, ball.y + r, drift)
        else if (ball.x < 0 || ball.x > w) splat(Math.max(4, Math.min(w - 4, ball.x)), ball.y)
        else if (ball.y + r > bed - floor.depth(ball.x)) splat(ball.x, bed - floor.depth(ball.x) - 4, floor)
      }
      el.style.zIndex = ball.state === 'rest' ? 6 : 12 // lying in the snow, or in front of everything
      el.style.transform = `translate(${ball.x - 32}px, ${ball.y - 32}px) scale(${R() / 23})`
      if (Math.abs(ball.turn - drawn) > 2) { drawn = ball.turn; snowball.turn(drawn) }
    }

    // ---- every frame ----
    const draw = (now) => {
      id = requestAnimationFrame(draw)
      const dt = Math.min(.05, (now - last) / 1000); last = now
      ctx.clearRect(0, 0, w, h)
      const share = 1 - .6 * Math.min(1, scrollY / h) // thinner below the opening photo, so text stays easy to read
      const wind = 9 + 16 * Math.sin(now / 7300) + 9 * Math.sin(now / 2900) // it comes and goes
      flakes.forEach((s, i) => {
        s.x += wind * (.35 + s.near) * dt
        if (s.x > w + 30) s.x = -30; else if (s.x < -30) s.x = w + 30
        const y0 = s.y + s.size / 2, x = s.x + Math.sin(now / s.pace + s.phase) * s.sway
        s.y += s.fall * dt
        const seen = i <= flakes.length * share, y1 = s.y + s.size / 2
        const drift = seen && s.lands && hit(x + s.size / 2, y0, y1)
        // Snow that falls on the ball sticks to it.
        if (seen && ball.state === 'rest' && ball.mass > .1 && Math.abs(x - ball.x) < R() && y0 <= ball.y && y1 > ball.y - R() * .8) {
          ball.mass = Math.min(1.5, ball.mass + .03); s.y = -20; s.x = Math.random() * w; return
        }
        if (drift) drift.add(x + s.size / 2 - drift.x, 30, 2.4)
        else if (y1 > bed - 12 && seen) floor.add(x, 46, 1.6)
        if (drift || y1 > bed - 12) { s.y = -20; s.x = Math.random() * w; return }
        if (!seen) return
        ctx.globalAlpha = s.alpha
        ctx.drawImage(s.img, x, s.y, s.size, s.size)
      })
      bits = bits.filter((b) => (b.life -= dt * 1.5) > 0)
      bits.forEach((b) => {
        if (b.powder) { b.vx *= .96; b.vy *= .95; b.size += 70 * dt } else b.vy += 900 * dt
        b.x += b.vx * dt; b.y += b.vy * dt
        ctx.globalAlpha = b.powder ? b.life * .6 : Math.min(1, b.life * 2.4)
        ctx.drawImage(b.img, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size)
      })
      // Lumps of fallen snow on their way to the ball.
      grains = grains.filter((b) => {
        const gap = ball.x - b.x, step = Math.min(Math.abs(gap), (70 + Math.abs(gap) * .9) * dt)
        b.x += Math.sign(gap) * step
        if (Math.abs(ball.x - b.x) < Math.max(3, R() * .7)) { ball.mass = Math.min(1.5, ball.mass + .022); return false }
        ctx.globalAlpha = 1
        ctx.drawImage(b.img, b.x - b.size / 2, bed - floor.depth(b.x) - b.size * .8 - Math.abs(Math.sin(now / 130 + b.hop)) * 5, b.size, b.size)
        return true
      })
      // Besides the flakes that are seen to land, everything on screen fills up slowly.
      if (now - grown > 250) {
        grown = now
        for (const d of drifts) d.add(Math.random() * d.w, 60, .9)
        for (let i = 0; i < 3; i++) floor.add(Math.random() * w, 90, .8)
        floor.settle()
      }
      for (const d of drifts) { const y = d.y - scrollY; if (y > -60 && y < h + 60) d.draw() }
      floor.draw()
      moveBall(dt, now)
    }

    document.documentElement.classList.add('snowy') // makes room for the snow at the bottom
    measure()
    const watch = new ResizeObserver(later)
    watch.observe(document.getElementById('root'))
    document.fonts?.ready.then(() => id && later())
    addEventListener('resize', later)
    addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    id = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(id); cancelAnimationFrame(waiting); id = 0
      document.documentElement.classList.remove('snowy')
      watch.disconnect()
      removeEventListener('resize', later)
      removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      ;[...drifts, floor].forEach((d) => d?.el.remove()); snowball.el.remove()
    }
  }, [on])

  if (!on) return null
  return (
    <div aria-hidden="true">
      <div className="settled" ref={onPage} />
      <canvas className="snow" ref={sky} />
      <div className="ground" ref={ground} />
      <div className="ball" ref={hand} />
    </div>
  )
}
