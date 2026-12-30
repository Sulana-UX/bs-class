import { useEffect, useRef } from 'react'
import { isSnowSeason } from '../data.js'
import { calm } from '../useScroll.js'

// What the snow settles on: parts of the page, and the menu that stays on screen.
const PARTS = '.title .btn, .sir > img, .passes > *, .side button, .hub, .game, .notes figure, .join > img, .join form'
const MENU = '.nav > *'
const STEP = 4 // width of one column of settled snow, in pixels
const G = 1500 // gravity on a thrown snowball

// A strip of settled snow along the top edge of one thing.
class Drift {
  constructor(box, layer, max) {
    Object.assign(this, box, { max, dirty: true })
    this.cols = Math.max(2, Math.ceil(box.w / STEP) + 1)
    this.top = max + 8
    // Follow round corners: `drop` is how far the edge has curved down, `room` how much snow fits there.
    this.drop = []; this.room = []; this.snow = []
    for (let i = 0; i < this.cols; i++) {
      const x = Math.min(box.w, i * STEP), edge = Math.min(x, box.w - x), r = box.r
      this.drop[i] = edge < r ? r - Math.sqrt(Math.max(0, r * r - (r - edge) ** 2)) : 0
      const start = r * .3
      this.room[i] = Math.min(1, Math.max(0, (edge - start) / 26)) ** .6 * (.78 + .22 * Math.sin(x / 31 + box.x) * Math.sin(x / 13))
      this.snow[i] = this.room[i] * max * .2
    }
    const tall = this.top + Math.min(box.r, 30) + 2, d = Math.min(devicePixelRatio || 1, 2)
    this.el = document.createElement('canvas')
    this.el.width = box.w * d; this.el.height = tall * d
    this.el.style.cssText = `position:absolute;left:${box.x}px;top:${box.y - this.top}px;width:${box.w}px;height:${tall}px`
    this.ctx = this.el.getContext('2d'); this.ctx.scale(d, d)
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
  draw() {
    if (!this.dirty) return
    this.dirty = false
    const { ctx, w } = this, y = (i) => this.top + this.drop[i] - this.snow[i]
    ctx.clearRect(0, 0, w, 200)
    ctx.beginPath(); ctx.moveTo(0, y(0))
    for (let i = 1; i < this.cols; i++) ctx.quadraticCurveTo((i - 1) * STEP, y(i - 1), (i - .5) * STEP, (y(i - 1) + y(i)) / 2)
    ctx.strokeStyle = '#b4cbd8'; ctx.lineWidth = 1.5
    for (let i = this.cols - 1; i >= 0; i--) ctx.lineTo(i * STEP, this.top + this.drop[i] + Math.min(2, this.snow[i]))
    ctx.closePath()
    const g = ctx.createLinearGradient(0, this.top - this.max, 0, this.top + 4)
    g.addColorStop(0, '#fbfdfe'); g.addColorStop(1, '#d5e4ed')
    ctx.fillStyle = g; ctx.globalAlpha = .45; ctx.stroke(); ctx.globalAlpha = 1; ctx.fill()
  }
}

// Soft snow during the Christmas season. It settles on the page and along the bottom of the screen.
// The snow lying there gathers into a snowball, which grows as it is rolled and can be thrown.
export default function Snow() {
  const sky = useRef(null), onPage = useRef(null), onMenu = useRef(null), ground = useRef(null), hand = useRef(null)
  const on = isSnowSeason() && !calm()

  useEffect(() => {
    if (!on) return
    const canvas = sky.current, ctx = canvas.getContext('2d'), el = hand.current
    const flake = document.createElement('canvas')
    flake.width = flake.height = 32
    const f = flake.getContext('2d'), g = f.createRadialGradient(16, 16, 0, 16, 16, 16)
    g.addColorStop(0, '#d9e8f1'); g.addColorStop(.4, '#d9e8f1e6'); g.addColorStop(1, '#d9e8f100')
    f.fillStyle = g; f.fillRect(0, 0, 32, 32)

    let w = 0, h = 0, flakes = [], bits = [], grains = [], drifts = [], floor = null, id = 0, last = 0, grown = 0, waiting = 0, gathered = 0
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
      const d = Math.min(devicePixelRatio || 1, 2)
      canvas.width = w * d; canvas.height = h * d; canvas.style.width = `${w}px`
      ctx.setTransform(d, 0, 0, d, 0, 0)
      if (changed) flakes = Array.from({ length: Math.min(110, Math.max(45, Math.round(w * h / 9500))) }, make)
      const place = (e, fixed) => {
        let x = 0, y = 0
        if (fixed) ({ left: x, top: y } = e.getBoundingClientRect())
        else for (let n = e; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop } // ignores running animations
        const was = old.get(e), next = { x, y, w: e.offsetWidth, r: radius(e), of: e, fixed }
        if (was && Math.abs(was.x - x) < 1 && Math.abs(was.y - y) < 1 && was.w === next.w) { old.delete(e); return was }
        const drift = new Drift(next, fixed ? onMenu.current : onPage.current, fixed ? 8 : next.w < 320 ? 10 : 17)
        if (was && was.cols === drift.cols) drift.snow = was.snow
        return drift
      }
      drifts = [...[...document.querySelectorAll(PARTS)].filter((e) => e.offsetWidth).map((e) => place(e, false)),
        ...[...document.querySelectorAll(`${MENU}`)].map((e) => place(e, true))]
      old.forEach((x) => x.el.remove())
      if (!floor || floor.w !== w) {
        floor?.el.remove()
        floor = new Drift({ x: 0, y: 34, w, r: 0 }, ground.current, w <= 600 ? 34 : 42)
        floor.room = floor.room.map((_, i) => .72 + .28 * Math.sin(i / 23) * Math.sin(i / 9 + 1))
        floor.snow = floor.room.map((v) => v * floor.max * .55)
      }
    }
    const later = () => { if (!waiting) waiting = requestAnimationFrame(measure) }

    const make = () => {
      const near = Math.random() ** 2 // most flakes are far away: small, slow and faint
      return { x: Math.random() * w, y: Math.random() * h, size: 5 + near * 13, fall: 28 + near * 62, sway: 8 + Math.random() * 22, phase: Math.random() * 6.28, alpha: .5 + near * .45, lands: Math.random() < .5 }
    }
    // The drift a falling thing passes between two heights on screen, if any.
    const hit = (x, y0, y1) => drifts.find((d) => {
      const top = d.y - (d.fixed ? 0 : scrollY)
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
      grains.push({ x: from, size: 7 + Math.random() * 6, hop: Math.random() * 6.28 })
    }
    const splat = (x, y, drift) => {
      const size = Math.sqrt(ball.mass)
      for (let i = 0; i < 8 + size * 10; i++) {
        const a = Math.random() * Math.PI, v = 60 + Math.random() * 210
        bits.push({ x, y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, size: 4 + Math.random() * 7 * size, life: 1 })
      }
      if (drift) drift.add(x - drift.x, 50 + 40 * size, 11 * size) // its snow goes back where it lands
      Object.assign(ball, { state: 'rest', mass: 0, x: home(), vx: 0, vy: 0 })
    }
    const down = (e) => {
      if (e.button || ball.state !== 'rest' || e.target.closest('a, button, input, label')) return
      const { clientX: x, clientY: y } = e
      const onBall = ball.mass > .1 && Math.hypot(x - ball.x, y - ball.y) < R() + 12
      const onSnow = x < w && (y > h - Math.max(14, floor.depth(x)) || ground.current.contains(e.target))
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
      const lying = ball.y + R() > h - floor.depth(ball.x) - 6 && ball.vy > -250
      ball.state = lying ? 'rest' : 'fly'
    }
    const moveBall = (dt, now) => {
      if (ball.state === 'rest') {
        if (!ball.x || ball.x > w - ball.r) ball.x = home()
        gather(now)
        ball.y = h - floor.depth(ball.x) - R() + 6
      }
      if (ball.state === 'held') {
        const from = ball.x, r = R(), low = h - r - 3
        ball.x = Math.max(0, Math.min(w, ball.aim.x)); ball.y = Math.min(ball.aim.y, low)
        const path = Math.abs(ball.x - from)
        ball.turn += (ball.x - from) / Math.max(8, r) * 57
        // Rolled through the snow, it picks up what it passes over and leaves a bare track.
        if (path > .5 && ball.y + r > h - floor.depth(ball.x) - 8) {
          for (let d = 0; d <= path; d += 10) {
            const x = from + Math.sign(ball.x - from) * d
            const take = ball.mass < BIGGEST ? -Math.max(0, floor.depth(x) - 4) * .55 : 0
            ball.mass = Math.min(BIGGEST, ball.mass - floor.add(x, Math.max(26, r * 1.5), take) / full() * .55)
          }
          if (Math.random() < .5) bits.push({ x: ball.x, y: h - floor.depth(ball.x) - 4, vx: (from - ball.x) * 6, vy: -60 - Math.random() * 90, size: 4 + Math.random() * 5, life: .7 })
        }
      }
      if (ball.state === 'fly') {
        const r = R(), y0 = ball.y + r
        ball.vy += G * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.turn += ball.vx * dt * 2
        const drift = ball.vy > 0 && hit(ball.x, y0, ball.y + r)
        if (drift) splat(ball.x, ball.y + r, drift)
        else if (ball.x < 0 || ball.x > w) splat(Math.max(4, Math.min(w - 4, ball.x)), ball.y)
        else if (ball.y + r > h - floor.depth(ball.x)) splat(ball.x, h - floor.depth(ball.x) - 4, floor)
      }
      el.style.zIndex = ball.state === 'rest' ? 6 : 12 // lying in the snow, or in front of everything
      el.style.transform = `translate(${ball.x - 32}px, ${ball.y - 32}px) scale(${R() / 23})`
      el.style.setProperty('--turn', `${ball.turn}deg`)
    }

    // ---- every frame ----
    const draw = (now) => {
      id = requestAnimationFrame(draw)
      const dt = Math.min(.05, (now - last) / 1000); last = now
      ctx.clearRect(0, 0, w, h)
      const share = 1 - .6 * Math.min(1, scrollY / h) // thinner below the opening photo, so text stays easy to read
      flakes.forEach((s, i) => {
        const y0 = s.y + s.size / 2, x = s.x + Math.sin(now / 1600 + s.phase) * s.sway
        s.y += s.fall * dt
        const seen = i <= flakes.length * share, y1 = s.y + s.size / 2
        const drift = seen && s.lands && hit(x + s.size / 2, y0, y1)
        // Snow that falls on the ball sticks to it.
        if (seen && ball.state === 'rest' && ball.mass > .1 && Math.abs(x - ball.x) < R() && y0 <= ball.y && y1 > ball.y - R() * .8) {
          ball.mass = Math.min(1.5, ball.mass + .03); s.y = -20; s.x = Math.random() * w; return
        }
        if (drift) drift.add(x + s.size / 2 - drift.x, 30, 2.4)
        else if (y1 > h - 12 && seen) floor.add(x, 46, 1.6)
        if (drift || y1 > h - 12) { s.y = -20; s.x = Math.random() * w; return }
        if (!seen) return
        ctx.globalAlpha = s.alpha
        ctx.drawImage(flake, x, s.y, s.size, s.size)
      })
      bits = bits.filter((b) => (b.life -= dt * 1.5) > 0)
      bits.forEach((b) => {
        b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt
        ctx.globalAlpha = Math.min(1, b.life * 2)
        ctx.drawImage(flake, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size)
      })
      // Lumps of fallen snow on their way to the ball.
      grains = grains.filter((b) => {
        const gap = ball.x - b.x, step = Math.min(Math.abs(gap), (70 + Math.abs(gap) * .9) * dt)
        b.x += Math.sign(gap) * step
        if (Math.abs(ball.x - b.x) < Math.max(3, R() * .7)) { ball.mass = Math.min(1.5, ball.mass + .022); return false }
        ctx.globalAlpha = 1
        ctx.drawImage(flake, b.x - b.size / 2, h - floor.depth(b.x) - b.size * .8 - Math.abs(Math.sin(now / 130 + b.hop)) * 5, b.size, b.size)
        return true
      })
      // Besides the flakes that are seen to land, everything on screen fills up slowly.
      if (now - grown > 250) {
        grown = now
        for (const d of drifts) d.add(Math.random() * d.w, 60, .9)
        for (let i = 0; i < 3; i++) floor.add(Math.random() * w, 90, .8)
      }
      for (const d of drifts) { const y = d.y - (d.fixed ? 0 : scrollY); if (y > -60 && y < h + 60) d.draw() }
      floor.draw()
      moveBall(dt, now)
    }

    document.documentElement.classList.add('snowy') // makes room for the snow at the bottom
    measure()
    const watch = new ResizeObserver(later)
    watch.observe(document.getElementById('root'))
    document.querySelectorAll(MENU).forEach((e) => watch.observe(e))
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
      ;[...drifts, floor].forEach((d) => d?.el.remove())
    }
  }, [on])

  if (!on) return null
  return (
    <div aria-hidden="true">
      <div className="settled" ref={onPage} />
      <canvas className="snow" ref={sky} />
      <div className="ground" ref={ground} />
      <div className="settled menu" ref={onMenu} />
      <div className="ball" ref={hand} />
    </div>
  )
}
