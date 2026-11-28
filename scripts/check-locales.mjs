// Fails if the translation files differ in their keys, or if interface text is
// written directly into a screen or component instead of using a translation key.
// Run with: npm run check:i18n
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

const languages = ['de', 'it'];
const root = new URL('../', import.meta.url);
const problems = [];

// --- Same keys in every language, no empty texts -----------------------------
function listEntries(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? listEntries(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value]],
  );
}
const byLanguage = languages.map((language) => {
  const file = new URL(`src/locales/${language}.json`, root);
  return { language, texts: new Map(listEntries(JSON.parse(readFileSync(file, 'utf8')))) };
});
const allKeys = new Set(byLanguage.flatMap(({ texts }) => [...texts.keys()]));
for (const { language, texts } of byLanguage) {
  for (const key of allKeys) {
    if (!texts.get(key)?.trim()) problems.push(`${language}.json: missing "${key}"`);
  }
}

// --- No text written directly into the interface ------------------------------
const textProps = new Set([
  'label', 'title', 'subtitle', 'text', 'placeholder', 'accessibilityLabel', 'hint', 'aside',
  'confirmLabel', 'confirmTitle', 'confirmText', 'emptyText', 'submitLabel', 'switchText',
  'switchLabel', 'nextLabel', 'drawerLabel',
]);
const hasLetters = (value) => /\p{L}{2,}/u.test(value);

function checkFile(path) {
  const source = ts.createSourceFile(path, readFileSync(new URL(path, root), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const report = (node, value) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push(`${path}:${line + 1}: text without translation key: "${value.trim()}"`);
  };
  // Fixed parts of a string or template, also inside "a ? 'x' : 'y'" and "x ?? 'y'".
  const literals = (node) => {
    if (ts.isStringLiteralLike(node)) return [node.text];
    if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)];
    if (ts.isConditionalExpression(node)) return [...literals(node.whenTrue), ...literals(node.whenFalse)];
    if (ts.isBinaryExpression(node)) return [...literals(node.left), ...literals(node.right)];
    if (ts.isParenthesizedExpression(node)) return literals(node.expression);
    return [];
  };
  const visit = (node) => {
    if (ts.isJsxText(node) && hasLetters(node.text)) report(node, node.text);
    if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
      literals(node.expression).filter(hasLetters).forEach((value) => report(node, value));
    }
    if (ts.isJsxAttribute(node) && textProps.has(node.name.getText()) && node.initializer) {
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (value) literals(value).filter(hasLetters).forEach((text) => report(node, text));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

const screens = ['app', 'src'].flatMap((folder) =>
  readdirSync(new URL(`${folder}/`, root), { recursive: true })
    .map((file) => `${folder}/${file.replaceAll('\\', '/')}`)
    .filter((file) => file.endsWith('.tsx')),
);
screens.forEach(checkFile);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

console.log(`Locales OK: ${allKeys.size} keys in ${languages.join(', ')}; no fixed text in ${screens.length} files`);
