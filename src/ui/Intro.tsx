import { useTranslation } from 'react-i18next'
import { useUi } from '../store/journey'
import { go } from '../hooks/useHash'

export default function Intro() {
  const { t } = useTranslation(['intro', 'ui'])
  const setStarted = useUi((u) => u.setStarted)
  return (
    <div className="intro">
      <header className="intro-top"><span className="eyebrow">{t('intro:role')}</span></header>
      <div className="intro-copy">
        {/* Brand name / final title is undecided — designer name used as placeholder */}
        <h1><span>Yooyoung</span><span className="thin">Jeon</span></h1>
        <p>{t('intro:tagline')}</p>
        <div className="intro-actions">
          <button className="cta" onClick={() => setStarted(true)}>{t('intro:start')} <span aria-hidden>→</span></button>
          <button className="link" onClick={() => go('#works')}>{t('ui:explore')}</button>
        </div>
      </div>
      <footer className="intro-foot eyebrow">{t('ui:hintKeys')}</footer>
    </div>
  )
}
