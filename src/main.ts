import './assets/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createBootstrap } from 'bootstrap-vue-next';

import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css';
import '@vuepic/vue-datepicker/dist/main.css';
import 'vue-multiselect/dist/vue-multiselect.css';
import App from './App.vue';
import router from './router';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
    faChevronDown,
    faChevronUp,
    faChevronRight,
    faCirclePlus,
    faFilePdf,
    faLink,
    faTrashCan,
    faEye,
    faEyeSlash,
    faPlus,
    faMinus,
    faCompress,
    faExpand,
    faArrowRight,
    faArrowLeft,
    faUpRightFromSquare,
    faCopy,
    faArrowDown,
    faCircle,
    faDesktop,
    faTv,
} from '@fortawesome/free-solid-svg-icons';

import VueMultiselect from 'vue-multiselect';

const app = createApp(App);

library.add(faCirclePlus, faLink, faTrashCan, faFilePdf, faChevronDown, faChevronUp,
    faChevronRight, faEye, faEyeSlash, faPlus, faMinus, faCompress, faExpand, faArrowRight, 
    faArrowLeft,faChevronRight, faEye, faEyeSlash, 
    faPlus, faMinus, faUpRightFromSquare, faCopy, faCircle, faArrowDown, faDesktop, faTv);
app.component('font-awesome-icon', FontAwesomeIcon);
app.component('Multiselect', VueMultiselect);

app.use(createBootstrap());
app.use(router);
app.use(createPinia());

app.mount('#app');