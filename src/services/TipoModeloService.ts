import {SelectOption} from '@/components/AutocompleteAsync.vue';
import axios, {tratarErroPadrao} from '@/plugins/axios';

export default {
  obterTiposModelo(): Promise<SelectOption[]> {
    return new Promise((resolve, reject) => {
      axios
        .get<SelectOption[]>('/v1/modelo/tipoModelo.select')
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },
};
