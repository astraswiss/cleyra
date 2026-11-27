import 'i18next';

import type de from '@/locales/de.json';

// Makes TypeScript reject translation keys that do not exist in de.json.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof de };
  }
}
