import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Emit a single self-contained standalone HTML file at docs/index.html
          // so the app can be opened directly or served via GitHub Pages (/docs) with zero build steps.
          const distHtmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(distHtmlPath)) {
            let html = fs.readFileSync(distHtmlPath, 'utf-8');

            // Inline linked stylesheet(s)
            html = html.replace(
              /<link\s+[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi,
              (match, href: string) => {
                const cssPath = path.resolve(distDir, href.replace(/^\.?\//, ''));
                if (!fs.existsSync(cssPath)) return match;
                const css = fs.readFileSync(cssPath, 'utf-8').replace(/<\/style/gi, '<\\/style');
                return `<style>${css}</style>`;
              },
            );

            // Extract and inline module script at the end of <body> as an IIFE
            let inlinedScript = '';
            html = html.replace(
              /<script\s+[^>]*src="([^"]+)"[^>]*><\/script>/gi,
              (match, src: string) => {
                const jsPath = path.resolve(distDir, src.replace(/^\.?\//, ''));
                if (!fs.existsSync(jsPath)) return match;
                const js = fs.readFileSync(jsPath, 'utf-8').replace(/<\/script/gi, '<\\/script');
                inlinedScript += `<script>(function(){\n${js}\n})();</script>\n`;
                return '';
              },
            );

            if (inlinedScript) {
              html = html.replace('</body>', `${inlinedScript}  </body>`);
            }

            const docsDir = path.resolve(__dirname, 'docs');
            fs.mkdirSync(docsDir, {recursive: true});
            fs.writeFileSync(path.join(docsDir, 'index.html'), html, 'utf-8');
            fs.writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf-8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
