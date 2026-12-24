import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Dev-only stand-in for netlify/functions/weather.mjs
  const { OWM_API_KEY } = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      }
    },
    server: {
      proxy: {
        '/api': {
          target: 'https://api.openweathermap.org/data/2.5',
          changeOrigin: true,
          rewrite: (path) => `${path.replace(/^\/api/, '')}${path.includes('?') ? '&' : '?'}appid=${OWM_API_KEY}`,
        },
      },
    },
  }
})
