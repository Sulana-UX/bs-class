import { useEffect, useRef, useState } from 'react'
import { calm } from '../useScroll.js'

// Strokes of the red marker he holds in the photo. Each is drawn to the size of the thing it marks.
const STROKES = {
  under: (w, h) => `M${w * .01} ${h * 1}C${w * .3} ${h * .93} ${w * .68} ${h * .95} ${w * .99} ${h * .97}C${w * .75} ${h * 1.0} ${w * .5} ${h * 1.03} ${w * .3} ${h * 1.09}`,
  ring: (w, h) => `M${w * .62} ${-h * .1}C${w * .2} ${-h * .22} ${-w * .07} ${h * .12} ${-w * .045} ${h * .55}C${-w * .02} ${h * 1.12} ${w * .4} ${h * 1.2} ${w * .72} ${h * 1.12}C${w * 1.1} ${h * 1.02} ${w * 1.12} ${h * .2} ${w * .84} ${h * .0}C${w * .66} ${-h * .13} ${w * .45} ${-h * .12} ${w * .3} ${-h * .03}`,
  dot: (w, h) => `M${w + h * .24} ${h * .76}q${h * .07} ${-h * .05} ${h * .06} ${h * .04}q${-h * .07} ${h * .05} ${-h * .05} ${-h * .02}`,
}

export default function Ink({ kind = 'under', now }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const box = ref.current.parentElement
    const measure = () => setSize([box.offsetWidth, box.offsetHeight])
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(box)
    if (calm() || now) { setOn(true); return () => sizes.disconnect() }
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); seen.disconnect() } }, { rootMargin: '0px 0px -22% 0px' })
    seen.observe(box)
    return () => { sizes.disconnect(); seen.disconnect() }
  }, [])
  return (
    <svg ref={ref} className={`ink ${kind}${on ? ' on' : ''}`} aria-hidden="true">
      {size && <path pathLength="1" d={STROKES[kind](...size)} />}
    </svg>
  )
}
