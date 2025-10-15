import {defineConfig, loadEnv} from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import {fileURLToPath} from 'node:url';
import Components from 'unplugin-vue-components/vite';
import {BootstrapVueNextResolver} from 'bootstrap-vue-next';
import eslintPlugin from 'vite-plugin-eslint';

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd());
  
  // Filtrar apenas variáveis que começam com VITE_
  const filteredEnv = Object.keys(env)
    .filter(key => key.startsWith('VITE_'))
    .reduce((obj, key) => {
      obj[key] = env[key];
      return obj;
    }, {} as Record<string, string>);
  
  process.env = {...process.env, ...filteredEnv};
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
    esbuild: {
      supported: {
        'top-level-await': true,
      },
    },
    define: {
      // Garantir que apenas variáveis VITE_ sejam definidas
      ...Object.keys(filteredEnv).reduce((acc, key) => {
        acc[`import.meta.env.${key}`] = JSON.stringify(filteredEnv[key]);
        return acc;
      }, {} as Record<string, string>),
    },
  };
});
