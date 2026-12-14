import { useTranslation } from 'react-i18next'
import type { Lang } from '../i18n'

/** Language switch: no reload; 3D state lives outside i18n so scene is untouched. */
export default function LangToggle() {
  const { i18n, t } = useTranslation('ui')
  const cur = (i18n.resolvedLanguage ?? 'en') as Lang
  const items: [Lang, string][] = [['en', 'EN'], ['ko', 'KR']]
  return (
    <div className="lang" role="group" aria-label={t('language')}>
      {items.map(([l, label]) => (
        <button key={l} aria-pressed={cur === l} className={cur === l ? 'on' : ''} onClick={() => i18n.changeLanguage(l)}>{label}</button>
      ))}
    </div>
  )
}
