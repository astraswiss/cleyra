import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import de from '@/locales/de.json';
import it from '@/locales/it.json';

export const supportedLanguages = ['de', 'it'] as const;
export type Language = (typeof supportedLanguages)[number];
export const defaultLanguage: Language = 'de';

export function isLanguage(value: unknown): value is Language {
  return supportedLanguages.some((language) => language === value);
}

// First device language that Cleyra supports, otherwise German.
export function getDeviceLanguage(): Language {
  const codes = getLocales().map((locale) => locale.languageCode);
  return codes.find(isLanguage) ?? defaultLanguage;
}

// On web, tell the browser which language the page is in (screen readers, "translate this page?").
i18n.on('languageChanged', (language) => {
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

i18n.use(initReactI18next).init({
  resources: {
    de: { translation: de },
    it: { translation: it },
  },
  lng: getDeviceLanguage(),
  fallbackLng: defaultLanguage,
  supportedLngs: [...supportedLanguages],
  interpolation: { escapeValue: false }, // React already escapes text
  initAsync: false, // translations are bundled, so they are ready on first render
});

export function setLanguage(language: Language) {
  return i18n.changeLanguage(language);
}
