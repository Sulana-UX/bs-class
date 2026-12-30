import { useEffect, useRef } from 'react'
import { isSnowSeason } from '../data.js'
import { calm } from '../useScroll.js'

// Soft snow over the page during the Christmas season: full over the opening photo,
// thinner further down so the text stays easy to read.
export default function Snow() {
  const ref = useRef(null)
  const on = isSnowSeason() && !calm()
  useEffect(() => {
    if (!on) return
    const canvas = ref.current, ctx = canvas.getContext('2d')
    // One blurred flake, drawn once. The cool tint keeps it visible on the white sections.
    const flake = document.createElement('canvas')
    flake.width = flake.height = 32
    const f = flake.getContext('2d'), g = f.createRadialGradient(16, 16, 0, 16, 16, 16)
    g.addColorStop(0, '#d9e8f1'); g.addColorStop(.4, '#d9e8f1e6'); g.addColorStop(1, '#d9e8f100')
    f.fillStyle = g; f.fillRect(0, 0, 32, 32)

    let w = 0, h = 0, flakes = [], id = 0, last = 0
    const make = () => {
      const near = Math.random() ** 2 // most flakes are far away: small, slow and faint
      return { x: Math.random() * w, y: Math.random() * h, size: 5 + near * 13, fall: 28 + near * 62, sway: 8 + Math.random() * 22, phase: Math.random() * 6.28, alpha: .5 + near * .45 }
    }
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2), wide = innerWidth
      const changed = wide !== w
      w = wide; h = innerHeight
      canvas.width = w * d; canvas.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      // A phone's address bar changes only the height; keep the same flakes then.
      if (changed) flakes = Array.from({ length: Math.min(110, Math.max(45, Math.round(w * h / 9500))) }, make)
    }
    const draw = (now) => {
      id = requestAnimationFrame(draw)
      const dt = Math.min(.05, (now - last) / 1000); last = now
      ctx.clearRect(0, 0, w, h)
      const share = 1 - .6 * Math.min(1, scrollY / h)
      flakes.forEach((s, i) => {
        s.y += s.fall * dt
        if (s.y > h + 20) { s.y = -20; s.x = Math.random() * w }
        if (i > flakes.length * share) return
        ctx.globalAlpha = s.alpha
        ctx.drawImage(flake, s.x + Math.sin(now / 1600 + s.phase) * s.sway, s.y, s.size, s.size)
      })
    }
    size()
    addEventListener('resize', size)
    id = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(id); removeEventListener('resize', size) }
  }, [on])
  return on ? <canvas className="snow" ref={ref} aria-hidden="true" /> : null
}
