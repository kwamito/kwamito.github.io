// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://kwamito.github.io',
  output: 'static',
  // GitHub Pages serves /foo/ and 301s /foo → /foo/; match it so canonicals and links never redirect.
  trailingSlash: 'always',
  // /experience and /skills were folded into /about in the Underneath redesign (Nov 2026).
  redirects: {
    '/experience/': '/about/#experience',
    '/skills/': '/about/#skills',
  },
  markdown: {
    shikiConfig: {
      // Dual themes: colours are emitted as --shiki-light / --shiki-dark CSS
      // variables and switched in src/styles/prose.css based on the .dark class.
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      defaultColor: false,
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [mdx(), sitemap()],
});