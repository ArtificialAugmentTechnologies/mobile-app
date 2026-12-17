const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier');

module.exports = defineConfig([
  expo,
  prettier,
  { ignores: ['dist/**', '.expo/**'] },
  // i18next documents calling these on its default export.
  { files: ['i18n/**'], rules: { 'import/no-named-as-default-member': 'off' } },
  {
    files: ['app/**/*.tsx', 'components/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i]',
          message: 'Use a colour from theme/tokens.ts.',
        },
      ],
    },
  },
]);
