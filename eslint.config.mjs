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
      // Welcome.astro uses non-Tailwind starter classes (button, box); keep as warning.
      'better-tailwindcss/no-unknown-classes': 'warn',
    },
  },
);
