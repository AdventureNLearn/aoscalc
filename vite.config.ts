import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {getEngineIife} from './src/engine/engineIife';

export default defineConfig(() => {
  return {
    base: process.env.GITHUB_PAGES === 'true' ? '/aoscalc/' : '/',
    plugins: [
      react(),
      tailwindcss(),
      {
        // Issues/Problems Found: The browser bundle cannot call esbuild when the user downloads the offline calculator.
        // Fix/Solution Applied: Prebuild the live calculator into a string and inject that string into the export module. (Batboy_Supreme)
        name: 'meridian-engine-iife',
        enforce: 'pre',
        resolveId(source, importer) {
          if (!importer || !importer.includes('standaloneExporter')) return null;
          if (source === './engineIife' || source === './engineIife.ts') {
            return '\0meridian-engine-iife';
          }
          return null;
        },
        load(id) {
          if (id !== '\0meridian-engine-iife') return null;
          const code = getEngineIife();
          return `export function getEngineIife(){return ${JSON.stringify(code)};}`;
        },
      },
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
