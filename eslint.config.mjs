import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const physical = '/(^|\\s)-?(ml|mr|pl|pr|left|right|rounded-l|rounded-r|border-l|border-r)-/'
const rtlMessage =
  'Utiliser les utilitaires logiques (ms-/me-/ps-/pe-/start-/end-) pour la compatibilité RTL.'

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
    },
  },
  {
    // Règle de design system : pas de propriétés physiques gauche/droite dans les classes
    // structurelles (RTL). Utiliser ms-/me-/ps-/pe-/start-/end-.
    files: ['src/components/**/*.tsx', 'src/app/(frontend)/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        // Classes passées directement à className…
        {
          selector: `JSXAttribute[name.name='className'] Literal[value=${physical}]`,
          message: rtlMessage,
        },
        {
          selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=${physical}]`,
          message: rtlMessage,
        },
        // …ou via l’utilitaire cx().
        {
          selector: `CallExpression[callee.name='cx'] Literal[value=${physical}]`,
          message: rtlMessage,
        },
        {
          selector: 'Literal[value=/(^|\\s)dark:/]',
          message: 'Dark mode hors scope (03_DESIGN_SYSTEM.md).',
        },
      ],
    },
  },
  {
    ignores: [
      '.next/',
      'src/payload-types.ts',
      'src/payload-generated-schema.ts',
      'src/app/(payload)/admin/importMap.js',
      'src/migrations/',
      'next-env.d.ts',
    ],
  },
]

export default eslintConfig
