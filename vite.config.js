import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        vueDevTools(),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src',
                import.meta.url))
        },
    },
    server: {
        proxy: {
            '/api/quote': {
                target: 'https://api.quotable.io',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/quote/, '')
            },
            '/api/fact': {
                target: 'https://uselessfacts.jsph.pl',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/fact/, '')
            },
            '/api/trivia': {
                target: 'https://opentdb.com',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/trivia/, '')
            }
        }
    }
})