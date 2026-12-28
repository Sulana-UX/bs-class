import { useEffect } from 'react'

// Runs fn at most once per frame while the page scrolls or resizes.
export function useScroll(fn) {
  useEffect(() => {
    let id = 0
    const run = () => { id = 0; fn() }
    const ask = () => { if (!id) id = requestAnimationFrame(run) }
    fn()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(id)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [])
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
