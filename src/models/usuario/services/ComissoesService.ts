import {SelectOption} from '@/components/AutocompleteAsync.vue';
import axios from '@/plugins/axios';

export default {
  obterComissoesPermanentes(codOrgaos: number[]): Promise<SelectOption[]> {
    return new Promise((resolve, reject) => {
      if (codOrgaos.length === 0) {
        resolve([]);
      } else {
        axios
          .post<SelectOption[]>(
            `/v1/orgaos/comissoes-permanentes/selectOptions`,
            {
              codOrgaos: codOrgaos,
            }
          )
          .then(({data}) => {
            resolve(data);
          })
          .catch((error) => {
            reject(error);
          });
      }
    });
  },
};
