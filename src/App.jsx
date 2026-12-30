import { LangProvider } from './i18n.jsx'
import Nav from './components/Nav.jsx'
import Opening from './components/Opening.jsx'
import NextClass from './components/NextClass.jsx'
import Teacher from './components/Teacher.jsx'
import Timetable from './components/Timetable.jsx'
import Classroom from './components/Classroom.jsx'
import Lessons from './components/Lessons.jsx'
import Gallery from './components/Gallery.jsx'
import Reviews from './components/Reviews.jsx'
import Join from './components/Join.jsx'
import Reveal from './components/Reveal.jsx'
import Snow from './components/Snow.jsx'
import Flow from './components/Flow.jsx'

export default function App() {
  return (
    <LangProvider>
      <Nav />
      <main>
        <Opening />
        <NextClass />
        <Teacher />
        <Timetable />
        <Classroom />
        <Flow />
        <Lessons />
        <Gallery />
        <Reviews />
        <Join />
      </main>
      <Reveal />
      <Snow />
    </LangProvider>
  )
}
