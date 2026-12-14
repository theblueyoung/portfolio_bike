import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CHAPTERS } from '../data/chapters'
import { journey, useUi } from '../store/journey'
import { go } from '../hooks/useHash'
import { T_END } from '../scene/path'
import { SECTION_IDS } from './Sections'

const N = CHAPTERS.length
const pad = (i: number) => String(i + 1).padStart(2, '0')
/** Ease the bike to a chapter start (same mechanism as Skip; any wheel/touch input cancels it). */
const jumpTo = (progress: number) => { journey.impulse = 0; journey.velocity = 0; journey.fast = true; journey.target = Math.min(progress, T_END) }

export default function Hud() {
  const { t } = useTranslation(['ui', 'chapters', 'content'])
  const chapter = useUi((u) => u.chapter)
  const scrolled = useUi((u) => u.scrolled)
  const bar = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    let raf = 0
    const loop = () => { if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, journey.current / T_END)})`; raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  // the big chapter card shows for a few seconds on arrival, then shrinks to a small label so the road stays clear
  useEffect(() => { setCompact(false); const id = setTimeout(() => setCompact(true), 4500); return () => clearTimeout(id) }, [chapter])
  useEffect(() => { // Esc closes the menu
    if (!menu) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [menu])

  const c = CHAPTERS[chapter]
  const last = chapter === N - 1
  return (
    <>
      <div className={'hud-chapter' + (compact ? ' compact' : '')} key={c.id}>
        <span className="eyebrow">{pad(chapter)} / {pad(N - 1)}{compact ? ' · ' + t(`chapters:${c.id}.title`) : ' · ' + t('ui:chapter')}</span>
        <h2>{t(`chapters:${c.id}.title`)}</h2>
        <p>{t(`chapters:${c.id}.line`)}</p>
      </div>
      <div className="hud-actions">
        <button className={'ghost' + (menu ? ' on' : '')} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{t('ui:menu')}</button>
        <button className="ghost" onClick={() => jumpTo(CHAPTERS[N - 1].start + 0.01)}>{t('ui:skip')}</button>
      </div>
      {menu && (
        <div className="menu-scrim" onClick={() => setMenu(false)}>
          <nav className="menu" aria-label={t('ui:menuTitle')} onClick={(e) => e.stopPropagation()}>
            <h3>{t('ui:chapters')}</h3>
            <ol>
              {CHAPTERS.map((ch, i) => (
                <li key={ch.id}><button className={i === chapter ? 'on' : ''} onClick={() => { jumpTo(ch.start + 0.004); setMenu(false) }}><b>{pad(i)}</b>{t(`chapters:${ch.id}.title`)}</button></li>
              ))}
            </ol>
            <h3>{t('ui:portfolio')}</h3>
            <div className="menu-links">
              {SECTION_IDS.map((id) => <button key={id} className="ghost" onClick={() => { setMenu(false); go('#' + id) }}>{t(`content:${id}.title`)}</button>)}
              <button className="ghost on" onClick={() => { setMenu(false); go('#works') }}>{t('ui:works')}</button>
            </div>
          </nav>
        </div>
      )}
      {last && (
        <nav className="portfolio-nav" aria-label={t('ui:sections')}>
          {SECTION_IDS.slice(0, 2).map((id) => <button key={id} className="ghost" onClick={() => go('#' + id)}>{t(`content:${id}.title`)}</button>)}
          <button className="ghost on" onClick={() => go('#works')}>{t('ui:works')}</button>
          {SECTION_IDS.slice(2).map((id) => <button key={id} className="ghost" onClick={() => go('#' + id)}>{t(`content:${id}.title`)}</button>)}
        </nav>
      )}
      {!scrolled && !last && <div className="hint">{t('ui:scrollHint')}</div>}
      <div className="progress">
        <div className="bar" ref={bar} />
        {CHAPTERS.map((ch, i) => (
          <button key={ch.id} className={'dot' + (i <= chapter ? ' on' : '') + (i === chapter ? ' cur' : '')} style={{ left: `${Math.min(1, ch.start / T_END) * 100}%` }}
            aria-label={`${pad(i)} ${t(`chapters:${ch.id}.title`)}`} onClick={() => jumpTo(ch.start + 0.004)}><span>{t(`chapters:${ch.id}.title`)}</span></button>
        ))}
      </div>
    </>
  )
}
