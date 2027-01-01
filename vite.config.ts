import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { defineConfig, type Plugin } from 'vite'
import { fileOf, pairs } from './tests/sets.ts'

const ours = resolve('components')

// Every pair that is here, each loaded once it is chosen.
const pairsHere: Plugin = {
  name: 'pairs',
  resolveId: (id) => id === 'virtual:pairs' ? '\0pairs' : undefined,
  load: (id) => id === '\0pairs' ? `export default { ${pairs.map((pair) => `'${pair}': () => import('/${fileOf(pair)}')`).join(', ')} }` : undefined,
}

export default defineConfig({
  base: './',
  plugins: [pairsHere, react({ include: /\/react\/.*\.tsx$/ }), vue(), vueJsx({ include: /\/(vue|components)\/.*\.tsx$/ }), svelte(), tailwind()],
  resolve: {
    alias: {
      'node:assert/strict': resolve('tests/assert.ts'),
      '@onclick/components': `${ours}/src`,
      '@onclick/common': `${ours}/packages/common/src`,
    },
    dedupe: ['vue', '@vueuse/core', 'class-variance-authority', 'reka-ui', '@phosphor-icons/vue'],
  },
  build: {
    outDir: 'build/page',
    target: 'esnext',
    rolldownOptions: { input: ['index.html', 'page/app.html', 'tests/promises.html'] },
  },
})
