// What snow looks like: one grainy surface, lit softly from the upper left, used for the drifts, the lumps and the ball.
const N = 256
let seed = 7
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const smooth = (t) => t * t * (3 - 2 * t)

// Heights that repeat every N pixels: soft swells first, then finer and finer grain.
const H = new Float32Array(N * N)
for (const [cells, strength] of [[5, .5], [11, .6], [26, .55], [64, .42], [128, .3]]) {
  const grid = Float32Array.from({ length: cells * cells }, rnd)
  for (let y = 0; y < N; y++) {
    const v = y * cells / N, j = Math.floor(v), fy = smooth(v - j), a = j % cells * cells, b = (j + 1) % cells * cells
    for (let x = 0; x < N; x++) {
      const u = x * cells / N, i = Math.floor(u), fx = smooth(u - i), p = i % cells, q = (i + 1) % cells
      H[y * N + x] += strength * ((grid[a + p] * (1 - fx) + grid[a + q] * fx) * (1 - fy) + (grid[b + p] * (1 - fx) + grid[b + q] * fx) * fy)
    }
  }
}
const at = (x, y) => H[(y & 255) * N + (x & 255)]

// Snow in the shade is blue-grey, snow in the light is just off white.
const DARK = [138, 160, 182], LIT = [255, 255, 255]
const paint = (data, k, light, alpha) => {
  const l = Math.min(1, Math.max(0, light))
  for (let c = 0; c < 3; c++) data[k + c] = DARK[c] + (LIT[c] - DARK[c]) * l
  data[k + 3] = alpha * 255
}
const sheet = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

// A tile of the surface seen from the front, for filling the drifts.
export function snowTile() {
  const c = sheet(N), ctx = c.getContext('2d'), im = ctx.createImageData(N, N)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    paint(im.data, (y * N + x) * 4, .95 + (at(x + 1, y + 1) - at(x - 1, y - 1)) * .46, 1)
  }
  ctx.putImageData(im, 0, 0)
  return c
}

// A lump of packed snow of any size. Turning it moves the grain and the uneven outline, while the light stays put.
export class Lump {
  constructor(size, rough = .05, from = 0) {
    this.el = sheet(size); this.ctx = this.el.getContext('2d'); this.im = this.ctx.createImageData(size, size)
    this.from = from
    this.edge = Float32Array.from({ length: 360 }, (_, i) => {
      const a = i * Math.PI / 180
      return 1 - rough * (1.1 + .5 * Math.sin(a * 2 + from) + .42 * Math.sin(a * 3 + 1 + from * 2) + .3 * Math.sin(a * 7 + 2) + .22 * Math.sin(a * 13 + from) + .16 * Math.sin(a * 29))
    })
    this.turn(0)
  }
  turn(degrees) {
    const { im, edge, from } = this, size = im.width, half = size / 2, a = degrees * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a)
    const grain = Math.min(74, 22 + size * .36), shift = 90 + from * 37
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const k = (y * size + x) * 4, dx = (x + .5 - half) / half, dy = (y + .5 - half) / half, d = Math.hypot(dx, dy)
      if (d > 1) { im.data[k + 3] = 0; continue }
      const u = dx * cos + dy * sin, v = dy * cos - dx * sin
      const rim = edge[(Math.atan2(v, u) * 57.2958 + 360 | 0) % 360], q = d / rim
      if (q >= 1) { im.data[k + 3] = 0; continue }
      const z = Math.sqrt(1 - q * q), px = u * grain + shift | 0, py = v * grain + shift | 0
      const gu = at(px + 1, py) - at(px - 1, py), gv = at(px, py + 1) - at(px, py - 1)
      const nx = dx / rim - (gu * cos - gv * sin) * .85, ny = dy / rim - (gu * sin + gv * cos) * .85
      const sun = -.5 * nx - .62 * ny + .6 * z // light from the upper left
      const bounce = Math.max(0, ny) * .2 // and a little back up from the snow below
      paint(im.data, k, .4 + sun * .62 + bounce, Math.min(1, (1 - q) * half * .8))
    }
    this.ctx.putImageData(im, 0, 0)
  }
}

// Falling flakes: loose clumps, never perfect circles. Each has a lit side and a shaded side, so it shows
// on white as well as on dark. `blur` is for the ones close to the eye.
export function flakes() {
  const blob = (ctx, x, y, r, soft, colour, alpha) => {
    const g = ctx.createRadialGradient(x, y, r * soft, x, y, r)
    g.addColorStop(0, `rgba(${colour},${alpha})`); g.addColorStop(1, `rgba(${colour},0)`)
    ctx.fillStyle = g; ctx.fillRect(0, 0, 48, 48)
  }
  const clump = () => {
    const c = sheet(48), ctx = c.getContext('2d')
    const parts = Array.from({ length: 6 }, () => { const a = rnd() * 6.28, far = rnd() * 10; return [24 + Math.cos(a) * far, 24 + Math.sin(a) * far, 12 * (.55 + rnd() * .5)] })
    for (const [x, y, r] of parts) blob(ctx, x + 1, y + 1.5, r, .3, '176,198,216', .95)
    for (const [x, y, r] of parts) blob(ctx, x - 2, y - 2.5, r * .8, .2, '255,255,255', .9)
    return c
  }
  const haze = () => {
    const c = sheet(48), ctx = c.getContext('2d')
    for (let i = 0; i < 3; i++) blob(ctx, 24 + (rnd() - .5) * 8, 24 + (rnd() - .5) * 8, 19, 0, '205,220,232', .6)
    return c
  }
  return { small: [0, 1, 2, 3, 4].map(clump), blur: [0, 1, 2].map(haze) }
}

// A soft uneven line from -1 to 1, for how the snow lies.
export const lie = (x) => (Math.sin(x / 97) + .7 * Math.sin(x / 41 + 2) + .4 * Math.sin(x / 173 + 4) + .22 * Math.sin(x / 19 + 1)) / 2.32
