// @ts-check
import js from '@eslint/js';
import { configs as astroConfigs } from 'eslint-plugin-astro';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/', '.astro/', 'node_modules/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astroConfigs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,astro}'],
    plugins: {
      'better-tailwindcss': betterTailwindcss,
    },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/styles/global.css',
      },
    },
    rules: {
      ...betterTailwindcss.configs.recommended.rules,
      // oxfmt owns line wrapping; this rule fights it, so it stays off.
      'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
      'better-tailwindcss/no-unknown-classes': 'error',
    },
  },
);
