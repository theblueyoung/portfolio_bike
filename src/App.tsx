import { lazy, Suspense } from 'react'
import { useUi } from './store/journey'
import { useInput } from './hooks/useInput'
import { useHash } from './hooks/useHash'
import Intro from './ui/Intro'
import Hud from './ui/Hud'
import Transition from './ui/Transition'
import LangToggle from './ui/LangToggle'
import Works from './ui/Works'
import Sections, { isOverlayHash } from './ui/Sections'
import Loading from './ui/Loading'
import Chrome from './ui/Chrome'
import ErrorBoundary from './ui/ErrorBoundary'

const Scene = lazy(() => import('./scene/Scene'))

export default function App() {
  const started = useUi((u) => u.started)
  const ready = useUi((u) => u.ready)
  const menuOpen = useUi((u) => u.menuOpen)
  const worksOpen = isOverlayHash(useHash())
  useInput(ready && !worksOpen && !menuOpen) // active on the intro too: the first scroll down starts the ride
  return (
    <ErrorBoundary>
      <div className="stage"><Suspense fallback={null}><Scene /></Suspense></div>
      {!started ? <Intro /> : <><Transition /><Hud /></>}
      <LangToggle />
      {ready && <Chrome />}
      <Works />
      <Sections />
      <Loading />
    </ErrorBoundary>
  )
}
