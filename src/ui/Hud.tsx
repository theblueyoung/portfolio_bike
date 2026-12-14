import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { CHAPTERS } from '../data/chapters'
import { journey, useUi } from '../store/journey'
import { go } from '../hooks/useHash'
import { SECTION_IDS } from './Sections'

export default function Hud() {
  const { t } = useTranslation(['ui', 'chapters', 'content'])
  const chapter = useUi((u) => u.chapter)
  const scrolled = useUi((u) => u.scrolled)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const loop = () => { if (bar.current) bar.current.style.transform = `scaleX(${journey.current})`; raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  const c = CHAPTERS[chapter]
  const last = chapter === CHAPTERS.length - 1
  const skip = () => { journey.impulse = 0; journey.velocity = 0; journey.fast = true; journey.target = CHAPTERS[CHAPTERS.length - 1].start + 0.01 }
  return (
    <>
      <div className="hud-chapter" key={c.id}>
        <span className="eyebrow">{t('ui:chapter')} {String(chapter + 1).padStart(2, '0')}</span>
        <h2>{t(`chapters:${c.id}.title`)}</h2>
        <p>{t(`chapters:${c.id}.line`)}</p>
      </div>
      <div className="hud-actions">
        <button className="ghost" onClick={() => go('#works')}>{t('ui:works')}</button>
        <button className="ghost" onClick={skip}>{t('ui:skip')}</button>
      </div>
      {last && (
        <nav className="portfolio-nav" aria-label={t('ui:sections')}>
          {SECTION_IDS.slice(0, 2).map((id) => <button key={id} className="ghost" onClick={() => go('#' + id)}>{t(`content:${id}.title`)}</button>)}
          <button className="ghost on" onClick={() => go('#works')}>{t('ui:works')}</button>
          {SECTION_IDS.slice(2).map((id) => <button key={id} className="ghost" onClick={() => go('#' + id)}>{t(`content:${id}.title`)}</button>)}
        </nav>
      )}
      {!scrolled && !last && <div className="hint">{t('ui:scrollHint')}</div>}
      <div className="progress" aria-hidden>
        <div className="bar" ref={bar} />
        {CHAPTERS.map((ch, i) => <i key={ch.id} className={i <= chapter ? 'on' : ''} style={{ left: `${ch.start * 100}%` }} />)}
      </div>
    </>
  )
}
