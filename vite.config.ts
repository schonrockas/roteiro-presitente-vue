import {defineConfig, loadEnv} from 'vite';

import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import {fileURLToPath} from 'node:url';
import Components from 'unplugin-vue-components/vite';
import {BootstrapVueNextResolver} from 'bootstrap-vue-next';
import eslintPlugin from 'vite-plugin-eslint';

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
  process.env = {...process.env, ...loadEnv(mode, process.cwd())};
  return {
    plugins: [
      vue(),
      vueDevTools(),
      Components({
        resolvers: [BootstrapVueNextResolver()],
      }),
      eslintPlugin({
        include: ['src/**/*.ts', 'src/**/*.vue'],
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 8000,
      host: '0.0.0.0',
    },
    preview: {
      port: 8000,
    },
    test: {
      globals: true,
    },
    esbuild: {
      supported: {
        'top-level-await': true,
      },
    },
  };
});
