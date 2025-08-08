/** @type {import('stylelint').Config} */
const stylelintConfig = {
  extends: [
    'stylelint-config-recommended',
    'stylelint-config-recommended-scss',
    'stylelint-config-rational-order',
    'stylelint-config-tailwindcss',
  ],
  overrides: [
    {
      files: ['src/**/*.scss', 'src/**/*.css'],
      customSyntax: 'postcss-scss',
      rules: {
        'scss/at-rule-no-unknown': [
          true,
          {
            ignoreAtRules: [
              'tailwind',
              'apply',
              'variants',
              'responsive',
              'screen',
              'theme',
            ],
          },
        ],
      },
    },
  ],
  rules: {
    'no-empty-source': null,
    'at-rule-no-unknown': null,
    'function-no-unknown': null,
    'color-hex-length': 'short',
    'scss/operator-no-unspaced': null,
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global'],
      },
    ],
  },
  ignoreFiles: ['**/*.html'],
};
export default stylelintConfig;
