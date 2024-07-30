import { defineConfig } from 'vite';

import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import {fileURLToPath} from 'node:url';
import replace from '@rollup/plugin-replace';
import Components from 'unplugin-vue-components/vite';
import {BootstrapVueNextResolver} from 'bootstrap-vue-next';


// https://vitejs.dev/config/
export default defineConfig({
    server: {
        port: 8000,
        host: '0.0.0.0',
    },
    preview: {
        port: 8000,
    },
    plugins: [
        vue(),
        vueDevTools(),
        Components({
            resolvers: [BootstrapVueNextResolver()],
        }),
        replace({
            preventAssignment: true,
            values: Object.fromEntries(
              Object.entries(process.env)
                .filter(([key]) => key.startsWith('VITE_')) // Filtra apenas variáveis VITE_
                .map(([key, value]) => [key, JSON.stringify(value)]) // Converte para string
            ),
        }),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
});