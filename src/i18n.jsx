import { createContext, useContext, useEffect, useState } from 'react'

const clock = (m) => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')}`

const si = {
  title: 'දෙනුවන් ලියනගේ, ව්‍යාපාර අධ්‍යයනය',
  name: 'දෙනුවන් ලියනගේ',
  subject: 'ව්‍යාපාර අධ්‍යයනය',
  happyYear: (y) => `සුබ ${y} නව වසරක් වේවා!`, toYear: (y) => `${y} නව වසරට තව`,
  nav: { sir: 'සර් ගැන', classes: 'පන්ති', syllabus: 'පාඩම්', join: 'එකතු වන්න' },
  menu: 'මෙනුව', call: 'අමතන්න',
  lead: 'සරසවි සිහිනයක ඇරඹුම',
  level: 'අ.පො.ස. උසස් පෙළ',
  heroText: '2027 සහ 2028 Theory පන්ති, ගල්ටැංවැව සහ ගලේවෙල.',
  joinBtn: 'පන්තියට එකතු වන්න', seeTimes: 'කාලසටහන බලන්න',
  next: 'ඊළඟ පන්තිය', now: 'දැන් පැවැත්වෙන පන්තිය',
  units: ['දින', 'පැය', 'මිනිත්තු', 'තත්පර'],
  timesHead: 'පන්ති කාලසටහන',
  days: ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'],
  time: (a, b) => (a < 720 ? `පෙ.ව. ${clock(a)} – ප.ව. ${clock(b)}` : `ප.ව. ${clock(a)} – ${clock(b)}`),
  batch: { 2027: 'Theory පන්ති', 2028: 'Theory, නව පන්ති' },
  venue: { siyathra: 'සියත්රා, ගල්ටැංවැව', opera: 'සිලෝන් ඔපෙරා, ගලේවෙල' },
  ask: 'වේලාව දැනගැනීමට අමතන්න',
  city: 'ගල්ටැංවැව සහ ගලේවෙල',
  gallery: 'පන්තියෙන් පිටතත් ඇතුළතත්',
  reviews: { head: 'සිසුන් කියන දේ', sample: 'නියැදිය' },
  flow: {
    head: 'ව්‍යාපාරයක් වැඩ කරන හැටි', text: 'ඔබ ඉගෙන ගන්නා පාඩම් එකිනෙකට සම්බන්ධ වන්නේ මෙහෙමයි.',
    hub: 'ව්‍යාපාරය', hint: 'කොටසක් තෝරා එහි කාර්යය බලන්න.', outside: 'පිටතින්', inside: 'ඇතුළතින්',
    parts: {
      state: ['රජය', 'නීති පනවයි, බදු අය කරයි.'], bank: ['බැංකු', 'ණය සහ ගෙවීම් පහසුකම් සපයයි.'],
      insurance: ['රක්ෂණය', 'අවදානම්වලට ආවරණයක් සපයයි.'], trade: ['වෙළඳාම', 'නිෂ්පාදකයා සහ පාරිභෝගිකයා යා කරයි.'],
      operations: ['මෙහෙයුම්', 'භාණ්ඩ සහ සේවා නිපදවයි.'], marketing: ['අලෙවිකරණය', 'පාරිභෝගික අවශ්‍යතා හඳුනාගෙන සපුරයි.'],
      finance: ['මූල්‍ය', 'අරමුදල් සපයාගෙන කළමනාකරණය කරයි.'], people: ['මානව සම්පත්', 'සේවකයන් බඳවාගෙන පුහුණු කරයි.'],
    },
  },
  quiz: { head: 'දාදුව පෙරළන්න', text: 'දාදුවෙන් පාඩමක් තේරෙයි. ප්‍රශ්න 10කින් ඔබට කීයක් හරිද?', roll: 'පෙරළන්න', again: 'ආයෙත් පෙරළන්න', right: 'හරි!', wrong: 'නිවැරදි පිළිතුර:',
    score: 'ලකුණු', question: 'ප්‍රශ්නය', result: 'ලකුණු බලන්න', restart: 'මුල ඉඳන්', share: 'WhatsApp එකෙන් යවන්න',
    end: ['පාඩම් ටික ආයෙත් බලලා තව වතාවක් උත්සාහ කරන්න.', 'හොඳයි. තව ටිකක් පුහුණු වුණොත් සම්පූර්ණයි.', 'නියමයි! පාඩම් හොඳට මතකයි.'],
    message: (n, of) => `දෙනුවන් ලියනගේ සර්ගේ BS දාදු ක්‍රීඩාවෙන් මට ලකුණු ${n}/${of}. ඔයාට කීයක් ගන්න පුළුවන්ද?` },
  lines: ['පාඩම පටන් ගන්නේ පුවරුවෙන්.', 'තේරෙන්නේ හිතට.', 'ලියවෙන්නේ තිතට.'],
  motto: 'හිතට, හිසට, තිතට BS',
  about: [
    'දෙනුවන් ලියනගේ අ.පො.ස. උසස් පෙළ ව්‍යාපාර අධ්‍යයනය උගන්වයි. ගල්ටැංවැව සියත්‍රා සහ ගලේවෙල සිලෝන් ඔපෙරා ආයතනවල 2027 සහ 2028 Theory පන්ති පැවැත්වේ.',
    'විභාගයට කලින්ම විෂය නිර්දේශය ආවරණය කරගන්න කැමති ඔබට මේ පන්ති ගැළපේ. පාඩමෙන් පාඩමට සිද්ධාන්ත ඉගැන්වෙන අතර පසුගිය විභාග ප්‍රශ්න ද සාකච්ඡා කෙරේ.',
  ],
  ways: [['හිතට', 'සිද්ධාන්තය තේරෙන විදිහට'], ['හිසට', 'මතක හිටින විදිහට'], ['තිතට', 'විභාගයට ලියන විදිහට']],
  quals: [['BSc (Hons)', 'IIT'], ['CASL', 'CAB-1']],
  topicsHead: 'ඔබ ඉගෙන ගන්නා පාඩම්',
  topicsText: 'සෑම පාඩමක්ම සිද්ධාන්තයෙන් පටන් ගෙන පසුගිය විභාග ප්‍රශ්න වෙත.',
  topics: ['ව්‍යාපාර පදනම', 'ව්‍යාපාර පරිසරය', 'ව්‍යාපාර සංවිධාන', 'රජය හා ව්‍යාපාර', 'ව්‍යවසායකත්වය', 'මුදල් සහ බැංකු', 'රක්ෂණය', 'වෙළඳාම', 'කළමනාකරණය', 'මෙහෙයුම් කළමනාකරණය', 'අලෙවිකරණය', 'මූල්‍ය කළමනාකරණය', 'මානව සම්පත් කළමනාකරණය', 'ව්‍යාපාර සැලැස්ම'],
  joinHead: 'ඊළඟ පේළියේ ඔබේ තැන',
  joinText: 'සර්ට අමතන්න. නැත්නම් පහත විස්තර පුරවා SMS පණිවිඩයක් යවන්න.',
  year: 'උසස් පෙළ වර්ෂය', place: 'පන්තිය පැවැත්වෙන ස්ථානය', yourName: 'ඔබේ නම',
  send: 'SMS පණිවිඩය සකසන්න', hint: 'ඔබේ දුරකථනයේ පණිවිඩය ලියවී විවෘත වේ. යවන්නේ ඔබයි.',
  sms: (n, b, v) => `සර්, මම ${n}. ${v} ${b} ව්‍යාපාර අධ්‍යයනය පන්තියට එකතු වෙන්න කැමතියි.`,
  alt: { tea: 'මීදුම් කඳු පසුබිමේ සිනාමුසුව සිටින දෙනුවන් ලියනගේ', plains: 'තණබිම් මැද සිටින දෙනුවන් ලියනගේ', lounge: 'පුටුවක වාඩි වී සිටින දෙනුවන් ලියනගේ', hero: 'සූට් ඇඳුමෙන් සැරසී ඉදිරිය බලා සිටින දෙනුවන් ලියනගේ', room: 'සිසුන් පිරුණු පන්තියක උගන්වන දෙනුවන් ලියනගේ', suit: 'දෙනුවන් ලියනගේ', explain: 'සුදු පුවරුව අසල පාඩමක් පැහැදිලි කරමින්', smile: 'ව්‍යාපාර අධ්‍යයනය පොත අතැතිව', notes: 'පොත බලමින් උගන්වමින්', reading: 'ව්‍යාපාර අධ්‍යයනය පොත කියවමින්', hills: 'කඳුකරයේ සිනාමුසුව සිටින දෙනුවන් ලියනගේ' },
}

const en = {
  title: 'Denuwan Liyanage, Business Studies',
  name: 'Denuwan Liyanage',
  subject: 'Business Studies',
  happyYear: (y) => `Happy New Year ${y}!`, toYear: (y) => `${y} begins in`,
  nav: { sir: 'About Sir', classes: 'Classes', syllabus: 'Lessons', join: 'Join' },
  menu: 'Menu', call: 'Call',
  lead: 'Where a university dream begins',
  level: 'G.C.E. Advanced Level',
  heroText: '2027 and 2028 Theory classes in Galtanwewa and Galewela.',
  joinBtn: 'Join a class', seeTimes: 'See the timetable',
  next: 'Next class', now: 'Class on now',
  units: ['days', 'hours', 'minutes', 'seconds'],
  timesHead: 'Class timetable',
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  time: (a, b) => (a < 720 ? `${clock(a)} am – ${clock(b)} pm` : `${clock(a)} – ${clock(b)} pm`),
  batch: { 2027: 'Theory classes', 2028: 'Theory, new classes' },
  venue: { siyathra: 'Siyathra, Galtanwewa', opera: 'Ceylon Opera, Galewela' },
  ask: 'Call for the time',
  city: 'Galtanwewa and Galewela',
  gallery: 'In class and out of it',
  reviews: { head: 'What students say', sample: 'Sample' },
  flow: {
    head: 'How a business works', text: 'This is how the lessons you learn connect to each other.',
    hub: 'The business', hint: 'Pick a part to see what it does.', outside: 'From outside', inside: 'On the inside',
    parts: {
      state: ['Government', 'Sets the laws and collects taxes.'], bank: ['Banks', 'Provide loans and ways to pay.'],
      insurance: ['Insurance', 'Gives cover against risks.'], trade: ['Trade', 'Links the producer and the consumer.'],
      operations: ['Operations', 'Produces goods and services.'], marketing: ['Marketing', 'Finds out what customers need and meets it.'],
      finance: ['Finance', 'Raises funds and manages them.'], people: ['Human resources', 'Recruits and trains employees.'],
    },
  },
  quiz: { head: 'Roll the die', text: 'The die picks a lesson. How many of 10 questions can you get right?', roll: 'Roll', again: 'Roll again', right: 'Correct!', wrong: 'The right answer:',
    score: 'Score', question: 'Question', result: 'See your score', restart: 'Start again', share: 'Send on WhatsApp',
    end: ['Go over the lessons and give it another try.', 'Good. A little more practice and you have it.', 'Excellent! You know your lessons well.'],
    message: (n, of) => `I scored ${n}/${of} in Denuwan Liyanage's BS dice game. How many can you get?` },
  lines: ['The lesson starts at the board.', 'It settles in the mind.', 'It is written to the point.'],
  motto: 'To the heart, to the mind, to the point',
  about: [
    'Denuwan Liyanage teaches Business Studies for the G.C.E. Advanced Level, with 2027 and 2028 Theory classes at Siyathra in Galtanwewa and Ceylon Opera in Galewela.',
    'The classes suit students who want the syllabus covered well before the exam. Each lesson is taught from the theory up, then discussed through past paper questions.',
  ],
  ways: [['To the heart', 'theory explained until it makes sense'], ['To the mind', 'taught so that it stays'], ['To the point', 'written the way the exam asks']],
  quals: [['BSc (Hons)', 'IIT'], ['CASL', 'CAB-1']],
  topicsHead: 'What you will learn',
  topicsText: 'Every lesson starts with the theory and moves on to past paper questions.',
  topics: ['Foundations of business', 'Business environment', 'Business organisations', 'Government and business', 'Entrepreneurship', 'Money and banking', 'Insurance', 'Trade', 'Management', 'Operations management', 'Marketing', 'Financial management', 'Human resource management', 'Business plan'],
  joinHead: 'Your seat in the next row',
  joinText: 'Call Sir, or fill this in to prepare an SMS.',
  year: 'A/L year', place: 'Where you want to attend', yourName: 'Your name',
  send: 'Prepare the SMS', hint: 'Your phone opens with the message written. You press send.',
  sms: (n, b, v) => `Sir, I am ${n}. I would like to join the ${b} A/L Business Studies class at ${v}.`,
  alt: { tea: 'Denuwan Liyanage smiling in front of misty hills', plains: 'Denuwan Liyanage on the open plains', lounge: 'Denuwan Liyanage sitting outdoors', hero: 'Denuwan Liyanage in a suit, looking ahead', room: 'Denuwan Liyanage teaching a full classroom', suit: 'Denuwan Liyanage', explain: 'Explaining a lesson beside the whiteboard', smile: 'Holding the Business Studies book', notes: 'Teaching from the book', reading: 'Reading the Business Studies book', hills: 'Denuwan Liyanage smiling in the hills' },
}

const TEXT = { si, en }
const Lang = createContext(null)
export const useLang = () => useContext(Lang)

// ?lang=en in the link wins, then the visitor's last choice, then Sinhala.
function firstLang() {
  const asked = new URLSearchParams(location.search).get('lang')
  if (TEXT[asked]) return asked
  try { const saved = localStorage.getItem('lang'); if (TEXT[saved]) return saved } catch { /* storage is off */ }
  return 'si'
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(firstLang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = TEXT[lang].title
  }, [lang])
  const choose = (next) => {
    setLang(next)
    try { localStorage.setItem('lang', next) } catch { /* storage is off */ }
  }
  return <Lang.Provider value={{ lang, choose, t: TEXT[lang] }}>{children}</Lang.Provider>
}
