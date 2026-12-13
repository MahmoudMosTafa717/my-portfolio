import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Unwraps Tailwind v4's universal `@layer properties` fallback and drops
 * `@property --tw-*` registrations that cause a 4s main-thread stall on Chrome.
 */
function tailwindPropertiesFallback() {
  return {
    name: 'tailwind-properties-fallback',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type === 'asset' && asset.fileName.endsWith('.css') && typeof asset.source === 'string') {
          asset.source = asset.source
            .replace(/@layer properties\{@supports[^{]+\{([^{]+\{[^}]+\})\}\}/g, '@layer properties{$1}')
            .replace(/@property --tw-[^{]+\{[^}]+\}/g, '');
        }
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    tailwindPropertiesFallback(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('node_modules/')) return undefined;
          if (
            normalized.includes('/framer-motion/') ||
            normalized.includes('/motion-dom/') ||
            normalized.includes('/motion-utils/')
          ) {
            return 'vendor-motion';
          }
          if (
            (normalized.includes('/gsap/') || normalized.includes('/@gsap/')) &&
            !normalized.includes('SplitText') &&
            !normalized.includes('MotionPath') &&
            !normalized.includes('ScrambleText')
          ) {
            return 'vendor-gsap';
          }
          if (
            normalized.includes('/react/') ||
            normalized.includes('/react-dom/') ||
            normalized.includes('/scheduler/') ||
            normalized.includes('/react-router')
          ) {
            return 'vendor-react';
          }
          return undefined;
        }
      }
    }
  }
})
