// පන්ති විස්තර මෙතනින් වෙනස් කරන්න. Class details live here; wording lives in i18n.js.
export const PHONE = '076 977 3577'
export const tel = (n) => `tel:${n.replace(/\s/g, '')}`

export const VENUES = {
  siyathra: { phone: '070 347 3300' },
  opera: { phone: PHONE },
}

// day: 0 = Sunday ... 6 = Saturday. Times are Sri Lanka time, in minutes from midnight.
// A class without a day shows "call for the time" and stays out of the countdown.
export const CLASSES = [
  { batch: '2027', venue: 'opera', day: 6, start: 10 * 60 + 30, end: 12 * 60 + 30 },
  { batch: '2027', venue: 'siyathra', day: 0, start: 12 * 60 + 30, end: 14 * 60 + 30 },
  { batch: '2028', venue: 'siyathra', day: 0, start: 14 * 60 + 30, end: 16 * 60 + 30 },
  { batch: '2028', venue: 'opera' },
]
export const BATCHES = [...new Set(CLASSES.map((c) => c.batch))]

export const img = (name) => `${import.meta.env.BASE_URL}images/${name}.webp`

const MIN = 60000, DAY = 1440 * MIN, WEEK = 7 * DAY, COLOMBO = 330 * MIN

// The class that is on now, or the next one to start, on Sri Lanka time.
export function nextClass(now) {
  const local = now + COLOMBO
  const midnight = Math.floor(local / DAY) * DAY
  const weekStart = midnight - new Date(midnight).getUTCDay() * DAY
  return CLASSES.filter((c) => c.day !== undefined).map((c) => {
    let start = weekStart + c.day * DAY + c.start * MIN
    if (start + (c.end - c.start) * MIN <= local) start += WEEK
    return { ...c, wait: start - local }
  }).sort((a, b) => a.wait - b.wait)[0]
}

// What students say. Add real words here, with the student's permission, like this:
// { batch: '2027', venue: 'siyathra', name: { si: '...', en: '...' }, text: { si: '...', en: '...' } },
const REVIEWS = []

// Written for the design only: no student said these. They show while developing, always labelled,
// and are left out of the built site. The section appears there once REVIEWS has a real entry.
const SAMPLES = import.meta.env.DEV ? [
  { sample: true, batch: '2027', venue: 'siyathra', name: { si: '2027 සිසුවෙක්', en: 'A 2027 student' },
    text: { si: 'මම හිතුවේ BS කියන්නේ කටපාඩම් කරන විෂයක් කියලා. සර් උදාහරණත් එක්ක කියලා දෙනකොට තමයි තේරුණේ, මේ අපි හැමදාම කඩේදී, බැංකුවේදී දකින දේවල් කියලා.', en: 'I thought BS was a subject you just memorise. When Sir explained it with examples, I realised it is what we see every day, at the shop and at the bank.' } },
  { sample: true, batch: '2028', venue: 'siyathra', name: { si: '2028 සිසුවියක්', en: 'A 2028 student' },
    text: { si: 'පන්තියේදී ප්‍රශ්නයක් අහන්න බයක් නෑ. තේරුණේ නැත්නම් සර් ආයෙත් මුල ඉඳන් කියලා දෙනවා.', en: 'I am not scared to ask a question in class. If I do not get it, Sir goes back to the start.' } },
  { sample: true, batch: '2027', venue: 'opera', name: { si: '2027 සිසුවියක්', en: 'A 2027 student' },
    text: { si: 'පාඩමට පස්සේ පසුගිය ප්‍රශ්නත් කරන නිසා, උත්තරයක් ලියන්න ඕන විදිහ දැන් තේරෙනවා.', en: 'We do past paper questions after the lesson, so now I know how an answer should be written.' } },
] : []
export const reviews = REVIEWS.length ? REVIEWS : SAMPLES

// The New Year look is on from 26 December to 10 January every year, and goes back to normal by itself.
// To switch it off completely, make this return null. Times are Sri Lanka time.
export function newYear(now) {
  const d = new Date(now + COLOMBO), month = d.getUTCMonth(), day = d.getUTCDate(), y = d.getUTCFullYear()
  if (month === 11 && day >= 26) return { year: y + 1, wait: Date.UTC(y + 1, 0, 1) - COLOMBO - now }
  if (month === 0 && day <= 10) return { year: y, wait: 0 }
  return null
}
// While developing, ?now=2026-12-31T23:59:50 shows the site as it is at that moment.
const pretend = import.meta.env.DEV && new URLSearchParams(location.search).get('now')
const shift = pretend ? Date.parse(`${pretend}+05:30`) - Date.now() : 0
export const clock = () => Date.now() + shift
