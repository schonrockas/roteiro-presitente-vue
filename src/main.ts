import './assets/main.css';

import {createBootstrap} from 'bootstrap-vue-next';
import {createPinia} from 'pinia';
import {createApp} from 'vue';

import {library} from '@fortawesome/fontawesome-svg-core';
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome';
import '@vuepic/vue-datepicker/dist/main.css';
import {QuillEditor} from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css';
import 'bootstrap/dist/css/bootstrap.css';
import 'vue-multiselect/dist/vue-multiselect.css';
import App from './App.vue';
import router from './router';

import {
  faArrowDown,
  faArrowLeft,
  faArrowRight,
  faArrowsRotate,
  faArrowUp,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faChevronUp,
  faCircle,
  faCircleInfo,
  faCirclePlay,
  faCirclePlus,
  faCircleQuestion,
  faCompass,
  faCompress,
  faCopy,
  faDesktop,
  faExpand,
  faEye,
  faEyeSlash,
  faFileAlt,
  faFilePdf,
  faFolderOpen,
  faLink,
  faLocationArrow,
  faMapMarkedAlt,
  faMapMarkerAlt,
  faMapPin,
  faMinus,
  faPencilAlt,
  faPlus,
  faSearchLocation,
  faTable,
  faTrashCan,
  faTv,
  faUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons';

import VueMultiselect from 'vue-multiselect';

const app = createApp(App);

library.add(
  faCirclePlus,
  faLink,
  faTrashCan,
  faFilePdf,
  faChevronDown,
  faChevronUp,
  faChevronRight,
  faArrowUp,
  faEye,
  faEyeSlash,
  faPlus,
  faMinus,
  faCompress,
  faExpand,
  faArrowRight,
  faArrowLeft,
  faChevronRight,
  faChevronLeft,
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
  faFolderOpen,
  faPencilAlt,
  faArrowsRotate,
  faTable,
  faLocationArrow,
  faMapMarkerAlt,
  faMapPin,
  faCompass,
  faSearchLocation,
  faMapMarkedAlt,
  faCircleInfo
);
app.component('FontAwesomeIcon', FontAwesomeIcon);
app.component('Multiselect', VueMultiselect);
app.component('QuillEditor', QuillEditor);

app.use(createBootstrap());
app.use(createPinia());
app.use(router);

app.mount('#app');
