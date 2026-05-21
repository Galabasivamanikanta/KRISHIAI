import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { languages } from '../i18n/languages.js';

function LanguageSelector({ compact = false }) {
  const { i18n, t } = useTranslation();

  return (
    <label className={`lang-select ${compact ? 'compact' : ''}`}>
      <Globe size={compact ? 16 : 18} aria-hidden />
      {!compact && <span className="lang-label">{t('language')}</span>}
      <select
        value={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        aria-label={t('language')}
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default LanguageSelector;
