import { translations } from './translations.js';
import { loadFromStorage, saveToStorage } from '../services/storage.js';

const LANGUAGE_KEY = 'language';
const SUPPORTED_LANGUAGES = ['fr', 'en', 'ar'];

let currentLanguage = loadFromStorage(LANGUAGE_KEY, 'fr');
if (!SUPPORTED_LANGUAGES.includes(currentLanguage)) {
  currentLanguage = 'fr';
}

export function getLanguage() {
  return currentLanguage;
}

export function applyDocumentDirection(lang = currentLanguage) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

export function setLanguage(lang) {
  if (!SUPPORTED_LANGUAGES.includes(lang)) {
    return;
  }
  currentLanguage = lang;
  saveToStorage(LANGUAGE_KEY, lang);
  applyDocumentDirection(lang);
}

export function getLocaleCode(lang = currentLanguage) {
  if (lang === 'ar') {
    return 'ar-MA';
  }
  if (lang === 'en') {
    return 'en-US';
  }
  return 'fr-FR';
}

export function t(key) {
  const parts = key.split('.');
  let result = translations[currentLanguage];

  for (const part of parts) {
    if (result && Object.prototype.hasOwnProperty.call(result, part)) {
      result = result[part];
    } else {
      result = null;
      break;
    }
  }

  if (typeof result === 'string') {
    return result;
  }

  let fallback = translations.fr;
  for (const part of parts) {
    if (fallback && Object.prototype.hasOwnProperty.call(fallback, part)) {
      fallback = fallback[part];
    } else {
      return key;
    }
  }
  return typeof fallback === 'string' ? fallback : key;
}
