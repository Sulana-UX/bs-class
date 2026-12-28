import { useEffect } from 'react'
import { calm } from '../useScroll.js'

const WHAT = '.sir > *, .ways > *, .passes > *, .flow > *, .lessons > h2, .lessons > p, .game, .bento li, .reviews > h2, .notes figure, .join > img, .call, .join form'

// Each block rises gently into place the first time it is scrolled to.
// Nothing is hidden beforehand, so the page still reads normally if this never runs.
export default function Reveal() {
  useEffect(() => {
    if (calm() || !('IntersectionObserver' in window)) return
    const known = new Set()
    const watch = new IntersectionObserver((entries) => {
      let order = 0
      for (const e of entries) {
        const first = !known.has(e.target)
        known.add(e.target)
        if (!e.isIntersecting) continue
        watch.unobserve(e.target)
        // Already on screen when the page opened, or passed over by a jump: leave it alone.
        if (first || e.boundingClientRect.bottom < innerHeight * .4) continue
        e.target.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700, delay: Math.min(order++, 5) * 80, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })
      }
    })
    document.querySelectorAll(WHAT).forEach((el) => watch.observe(el))
    return () => watch.disconnect()
  }, [])
  return null
}
