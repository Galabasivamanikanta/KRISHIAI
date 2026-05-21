import axios from 'axios';

const languageNames = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi',
  mr: 'Marathi',
  kn: 'Kannada'
};

export async function translateText(text, language = 'en') {
  if (!text || language === 'en') {
    return text || '';
  }

  if (!process.env.GEMINI_API_KEY) {
    return text;
  }

  const targetLanguage = languageNames[language] || languageNames.en;
  const prompt = `Translate this agriculture advice into ${targetLanguage}. Use simple farmer-friendly words and keep the meaning unchanged:\n\n${text}`;
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    },
    { timeout: 15000 }
  );

  return response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text;
}

export function localizeField(field, language = 'en') {
  if (!field || typeof field !== 'object') {
    return field || '';
  }

  return field[language] || field.en || Object.values(field).find(Boolean) || '';
}
