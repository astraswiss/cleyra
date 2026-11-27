// Fails if the translation files do not have exactly the same keys.
import { readFileSync } from 'node:fs';

const languages = ['de', 'it'];

function listKeys(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? listKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

const keysByLanguage = languages.map((language) => {
  const url = new URL(`../src/locales/${language}.json`, import.meta.url);
  return { language, keys: new Set(listKeys(JSON.parse(readFileSync(url, 'utf8')))) };
});

const allKeys = new Set(keysByLanguage.flatMap(({ keys }) => [...keys]));
const missing = keysByLanguage.flatMap(({ language, keys }) =>
  [...allKeys].filter((key) => !keys.has(key)).map((key) => `${language}.json: missing "${key}"`),
);

if (missing.length > 0) {
  console.error(missing.join('\n'));
  process.exit(1);
}

console.log(`Locales OK: ${allKeys.size} keys in ${languages.join(', ')}`);
