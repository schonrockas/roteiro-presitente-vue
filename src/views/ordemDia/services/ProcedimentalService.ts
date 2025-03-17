import axios, {tratarErroPadrao} from '@/plugins/axios';
import {OrdemTrabalhoDTO} from '@/views/roteiro/domain/roteiro';

export default {
  async loadOrdemTrabalho(
    codReuniao: string,
    uuid: string
  ): Promise<OrdemTrabalhoDTO> {
    return new Promise((resolve, reject) => {
      axios
        .post<OrdemTrabalhoDTO>(
          `/v1/reunioes/ordemTrabalho/${codReuniao}/roteiro/${uuid}`
        )
        .then(({data}) => {
          if (data) {
            resolve(data);
          }
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },

  async loadInversaoPauta(codReuniao: string): Promise<string | null> {
    return new Promise((resolve, reject) => {
      axios
        .get(`/v1/reunioes/inversaoPauta/${codReuniao}`)
        .then(({data}) => {
          if (data.length > 0) {
            const formattedData = `<table border="1" style="width: 100%" class="table-autores-inversao-pauta">
                <thead>
                  <tr>
                    <td><b>Autor</b></td>
                    <td><b>Item</b></td>
                    <td><b>Proposição</b></td>
                  </tr>
                </thead>
                <tbody>
                  ${data
                    .map(
                      (item) => `
                      <tr>
                        <td>${item.nomeAutor}</td>
                        <td>${item.item}</td>
                        <td>${item.proposicao}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>`;
            resolve(formattedData);
          }
          resolve(null);
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },
};
