import process from 'node:process';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import {defineConfig} from 'vite';
import {
  inlineAssets,
  injectSwVersion,
  generateMeta,
  minifyHtml,
  terserOptions
} from './vite-plugin-inline.ts';

const src = 'src';
const publicDir = '../public';
const outDir = '../_site';

export default defineConfig(({mode}) => {
  const isDev = mode === 'development';

  return {
    root: src,
    publicDir,

    define: {
      __PROD__: !isDev
    },

    build: {
      outDir,
      emptyOutDir: true,
      rolldownOptions: {
        input: '/index.html'
      },
      target: browserslistToEsbuild(), // from .browserslistrc
      modulePreload: false, // single-file output has no chunks to preload
      minify: 'terser', // terser is slower than oxc but produces smaller output
      terserOptions,
      cssCodeSplit: false, // single-file output: keep all CSS in one bundle
      cssMinify: false, // clean-css in minifyHtml() does it; lightningcss ignored .browserslistrc
      reportCompressedSize: true
    },

    dev: {
      sourcemap: {
        css: isDev
      }
    },

    server: {
      port: 8001,
      host: 'localhost',
      open: true,
      strictPort: false
    },

    plugins: [
      !isDev && injectSwVersion(),
      !isDev && generateMeta({
        LASTMOD: new Date().toISOString().slice(0, 10),
        DISALLOW: process.env.NETLIFY === undefined ? '' : ' /'
      }),
      !isDev && inlineAssets(),
      !isDev && minifyHtml()
    ].filter(Boolean),

    resolve: {
      alias: {
        '~bootstrap': 'bootstrap'
      }
    }
  };
});
