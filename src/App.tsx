import { lazy, Suspense } from 'react'
import { useUi } from './store/journey'
import { useInput } from './hooks/useInput'
import { useHash } from './hooks/useHash'
import Intro from './ui/Intro'
import Hud from './ui/Hud'
import LangToggle from './ui/LangToggle'
import Works from './ui/Works'
import Loading from './ui/Loading'
import ErrorBoundary from './ui/ErrorBoundary'

const Scene = lazy(() => import('./scene/Scene'))

export default function App() {
  const started = useUi((u) => u.started)
  const worksOpen = useHash().startsWith('#/works')
  useInput(started && !worksOpen)
  return (
    <ErrorBoundary>
      <div className="stage"><Suspense fallback={null}><Scene /></Suspense></div>
      {!started ? <Intro /> : <Hud />}
      <LangToggle />
      <Works />
      <Loading />
    </ErrorBoundary>
  )
}
