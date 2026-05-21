import { useTranslation } from 'react-i18next';
import { languages } from '../i18n/languages.js';

function LanguageSelector() {
  const { i18n, t } = useTranslation();

  return (
    <label className="language-selector">
      <span>{t('language')}</span>
      <select value={i18n.language} onChange={(event) => i18n.changeLanguage(event.target.value)}>
        {languages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default LanguageSelector;
