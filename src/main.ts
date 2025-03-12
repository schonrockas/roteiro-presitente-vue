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
import {QuillEditor} from '@vueup/vue-quill';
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
  faPencilAlt,
  faArrowsRotate,
  faTable
} from '@fortawesome/free-solid-svg-icons';

import VueMultiselect from 'vue-multiselect';
import AuthService from './auth/AuthService';
import UsuarioService from './models/usuario/services/UsuarioService';
import {useUsuarioStore} from './models/usuario/services/UseUsuarioStore';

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
  faFileAlt,
  faPencilAlt,
  faArrowsRotate,
  faTable
);
app.component('font-awesome-icon', FontAwesomeIcon);
app.component('Multiselect', VueMultiselect);
app.component('QuillEditor', QuillEditor);

app.use(createBootstrap());
app.use(createPinia());
app.use(router);

const store = useUsuarioStore();
const user = await AuthService.getUser();
if (user) {
  const usuario = await UsuarioService.criarUsuario(user);
  store.setUsuario(usuario);
}

app.mount('#app');
