// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';
import { figurePlugin } from './src/lib/figure.ts';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  integrations: [icon(), mdx()],
  site: 'https://realitaa.dev',
  // The host serves each page as a folder and redirects /work to /work/, so links use the final URL.
  trailingSlash: 'always',
  // Downloaded at build time and served from dist/, so no third-party request at runtime.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Google Sans',
      cssVariable: '--font-google-sans',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--font-newsreader',
      weights: ['400 500'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      weights: ['400'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
    {
      // Only for the social cards: Satori needs a file with the heading weight built in. No page loads it.
      provider: fontProviders.google(),
      name: 'Google Sans',
      cssVariable: '--font-card',
      weights: ['600'],
      styles: ['normal'],
      subsets: ['latin'],
    },
  ],
  markdown: {
    processor: satteri({ hastPlugins: [figurePlugin] }),
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: 'light-dark()',
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
