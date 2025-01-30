import './assets/main.css';

import {createApp} from 'vue';
import {createPinia} from 'pinia';
import {createBootstrap} from 'bootstrap-vue-next';

import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css';
import '@vuepic/vue-datepicker/dist/main.css';
import 'vue-multiselect/dist/vue-multiselect.css';
import App from './App.vue';
import router from './router';
import {library} from '@fortawesome/fontawesome-svg-core';
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome';
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import {
  faArrowDown,
  faArrowLeft,
  faArrowRight,
  faChevronDown,
  faChevronRight,
  faChevronUp,
  faCircle,
  faCirclePlay,
  faCirclePlus,
  faCircleQuestion,
  faCompress,
  faCopy,
  faDesktop,
  faExpand,
  faEye,
  faEyeSlash,
  faFilePdf,
  faFileAlt,
  faLink,
  faMinus,
  faPlus,
  faTrashCan,
  faTv,
  faUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons';

import VueMultiselect from 'vue-multiselect';
import {createOidc} from 'oidc-spa';
import UsuarioService from './models/usuario/services/UsuarioService';
import {useUsuarioStore} from './models/usuario/services/UseUsuarioStore';
import axios from './plugins/axios';

const app = createApp(App);

library.add(
  faCirclePlus,
  faLink,
  faTrashCan,
  faFilePdf,
  faChevronDown,
  faChevronUp,
  faChevronRight,
  faEye,
  faEyeSlash,
  faPlus,
  faMinus,
  faCompress,
  faExpand,
  faArrowRight,
  faArrowLeft,
  faChevronRight,
  faEye,
  faEyeSlash,
  faCircleQuestion,
  faPlus,
  faMinus,
  faUpRightFromSquare,
  faCopy,
  faCircle,
  faArrowDown,
  faDesktop,
  faTv,
  faCirclePlay,
  faFileAlt
);
app.component('font-awesome-icon', FontAwesomeIcon);
app.component('Multiselect', VueMultiselect);
app.component('QuillEditor', QuillEditor)
app.use(createBootstrap());
app.use(router);
app.use(createPinia());

const {setUsuario} = useUsuarioStore();

const oidc = await createOidc({
  issuerUri: `${import.meta.env.VITE_SECURITY_KEYCLOAK_URL}/realms/${
    import.meta.env.VITE_SECURITY_KEYCLOAK_REALM
  }`,
  clientId: import.meta.env.VITE_SECURITY_KEYCLOAK_CLIENT,
  publicUrl: import.meta.env.VITE_SECURITY_KEYCLOAK_REDIRECT_URI,
});

if (!oidc.isUserLoggedIn) {
  oidc.login({
    doesCurrentHrefRequiresAuth: false,
  });
} else {
  const {accessToken} = oidc.getTokens();
  sessionStorage.setItem('accessToken', accessToken);

  console.log(accessToken);
  axios.interceptors.request.use(
    (config) => {
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  const usuario = await UsuarioService.criarUsuario(accessToken);
  setUsuario(usuario);
}

app.mount('#app');