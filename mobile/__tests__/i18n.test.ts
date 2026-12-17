import en from '@/i18n/locales/en.json';
import hi from '@/i18n/locales/hi.json';
import ta from '@/i18n/locales/ta.json';
import te from '@/i18n/locales/te.json';

type Tree = { [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );

const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort();
const english = flatten(en);

describe.each([
  ['ta', ta],
  ['te', te],
  ['hi', hi],
])('%s translations', (_locale, tree) => {
  const strings = new Map(flatten(tree));

  it('has exactly the same keys as English', () => {
    expect([...strings.keys()].sort()).toEqual(english.map(([key]) => key).sort());
  });

  it('has no blanks and keeps every placeholder', () => {
    for (const [key, text] of english) {
      const translated = strings.get(key) ?? '';
      expect([key, translated.trim() !== '']).toEqual([key, true]);
      expect([key, placeholders(translated)]).toEqual([key, placeholders(text)]);
    }
  });
});
