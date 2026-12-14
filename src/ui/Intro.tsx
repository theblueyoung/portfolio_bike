import { useTranslation } from 'react-i18next'
import { useUi } from '../store/journey'

export default function Intro() {
  const { t } = useTranslation('intro')
  const setStarted = useUi((u) => u.setStarted)
  return (
    <div className="intro">
      <div className="intro-copy">
        <span className="eyebrow">{t('role')}</span>
        {/* Brand name / final title is undecided — designer name used as placeholder */}
        <h1>Yooyoung<br />Jeon</h1>
        <p>{t('tagline')}</p>
        <button className="cta" onClick={() => setStarted(true)}>{t('start')} →</button>
      </div>
    </div>
  )
}
