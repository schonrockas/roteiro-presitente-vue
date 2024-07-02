import { html } from 'lit';
import { configState } from '../formManager/models/configState';
import { _roteiro } from '../formManager/models/roteiro';
import { config } from './config';
export default {

  async getPautas(codReuniao: any) {
    const responsePauta = await fetch('https://infoleg.camara.gov.br/ws-pauta/api/plenario/requerimentos-em-comissao-reuniao/'+ codReuniao)
      //const responsePauta = await fetch(config.api_pauta_reuniao.replace('||CODREUNIAO||', codReuniao))
      // url = "/dev/pasta-proposicao.json";
      .then((response) => {
        if (response.ok && response.headers?.get('content-type') != null) {
          try {
            return response.json();
          } catch {
            return null;
          }
        } else {
          return null;
        }
      })
      .then((res) => {
        return res;
      }
      );

    return responsePauta;
  },
  async getInversaoPauta() {
    // Caminho relativo para o arquivo JSON local
    const url = '/dev/inversao-pauta.json';
    const response = await fetch(url)
      .then((response) => {
        if (response.ok && response.headers?.get('content-type') != null) {
          try {
            return response.json();
          } catch {
            return null;
          }
        } else {
          return null;
        }
      })
      .catch(err => {
        const mute = err;
        return null;
      });
    return response;
  },
  async getPastas(codReuniao: any) {
    //const responsePauta = await fetch('https://infoleg.camara.gov.br/ws-pauta/api/plenario/requerimentos-em-comissao-reuniao/'+ codReuniao)
      let url = config.api_legislativo_reuniao.replace('||CODREUNIAO||', codReuniao);
      // url = "/dev/pasta-proposicao.json";
      const responsePauta = await fetch(url)
      .then((response) => {
        if (response.ok && response.headers?.get('content-type') != null) {
          try {
            return response.json();
          } catch {
            return null;
          }
        } else {
          return null;
        }
      })
      .then((res) => {
        return res;
      }
      );

    return responsePauta;
  },
  async getPastasPplen(codReuniao, codOrgao) {
    try {
      let url = config.api_simpro
        .replace('||CODREUNIAO||', codReuniao)
        .replace('||CODORGAO||', codOrgao);
  
      const responsePauta = await fetch(url, {
        mode: 'no-cors'
      });

      if (responsePauta.status === 404) {
        console.log('Recurso não encontrado (404).');
        return null;
      }
  
      if (!responsePauta.ok || !responsePauta.headers.get('content-type')) {
        return null;
      }
  
      const data = await responsePauta.json();
      return data;
  
    } catch (error) {
      console.error('Error fetching data:', error);
      return null;
    }
  },
  generateUniqueId(): string {
    let uuid = "id_" + `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    return uuid.replace(/-/g, '');
  },
  async obterPautas(atualizarLista: boolean) {
      let codReuniao = 0; 
      let codOrgao = 0;
      let dados;
      let pastas;
      let pastasPplen;

      const listaPautas: { autor: any; descricao: any; item: any; }[] = [];
      const listaInput: any = [];
      
      const regExp = '/Item \d+/';
      let matches: string | any[];
      let nrItensPautas = 0;
      
      if (configState.reuniao != undefined && configState.reuniao.codReuniao != undefined) {
        codReuniao = configState.reuniao!.codReuniao;
      }

      
      if (configState.codOrgao != undefined ) {
        codOrgao = configState.codOrgao;
      }

      try{
        //buscar pastas simpro 
        pastasPplen = await this.getPastasPplen(_roteiro.reuniao.codReuniao,_roteiro.reuniao.codOrgao);  
      }catch(e){
        console.log(e)
      }
      



      pastas = await this.getPastas(_roteiro.reuniao.codReuniao);
      
      console.log(pastas, "Chegou dados do novo endpoint")

      configState.pastas = pastas['itens-pauta'];
      
      if(pastasPplen != undefined){
        configState.pastasPplen = pastasPplen['itens-pauta'];  
      }
      

      dados = await this.getPautas(_roteiro.reuniao.codReuniao);
      
      if (dados !== null) {
        dados.tipos.forEach((tipo) => {  
          if(tipo.idTipoAcessoria == 21){
          tipo.itens.forEach((pauta) => {  
           // console.log(pauta, 'A PAUTA')
            const regExp = /Item \d+/; // Expressão regular para encontrar "Item" seguido de um ou mais dígitos
            const matches = pauta.descricao.match(regExp);
           // console.log(matches, 'matches')
         //   matches.forEach((str) => {
          if (matches !== null) {
              const item = matches[0];
              listaPautas.push({
                autor: pauta.autor,
                descricao: pauta.descricao,
                item: item,
                id: this.generateUniqueId(),
              });
      //      });
            }
          });
        }
        });
      }

      //  if(config.environment == 'local'){
      //    const inversaoPautas = await this.getInversaoPauta();
      //      if (inversaoPautas !== null) {
      //        inversaoPautas['inversao-pautas'].forEach((pauta) => {
      //        listaPautas.push({
      //          autor: pauta.autor,
      //          descricao: pauta.descricao,
      //          item: pauta.item,
      //          id: this.generateUniqueId(),
      //        });
      //      });
      //    }
      //  }
      
      this.criarInputsItensPauta(listaPautas,listaInput, atualizarLista);

  var nrInversaoPautas
  if(configState.inversaoPautas != undefined){
      configState.inversaoPautas?.map((item) =>{
        nrInversaoPautas = item.length;
      
    })
  }
    
    if(nrInversaoPautas > listaPautas.length ){
      nrItensPautas = nrInversaoPautas - listaPautas.length
    } else{
      nrItensPautas = listaPautas.length - nrInversaoPautas
    }
       
        
    _roteiro.inversaoPautas = listaPautas;
    configState.inversaoPautas = [listaInput];
    configState.openAbertura = 'bloc';
  },

  criarInputsItensPauta(listaPautas: any, listaInput: any, atualizarLista: boolean) {
    if (listaPautas != null) {
        // Função para extrair o número do item da descrição
        const extrairNumeroItem = (descricao) => {
            const match = descricao.match(/\bItem (\d+)\b/);
            return match ? parseInt(match[1]) : null;
        };

        // Ordenar a lista de pautas com base nos números dos itens
        listaPautas.sort((a, b) => {
            const numeroItemA = extrairNumeroItem(a.descricao);
            const numeroItemB = extrairNumeroItem(b.descricao);
            return numeroItemA - numeroItemB;
        });

        var iPautas = [];  // Inicializa a variável iPautas como um array vazio

        listaPautas.forEach((item) => {
            const ultimoHifenIndex = item.descricao.lastIndexOf("-");
            const dadosAposUltimoHifen = item.descricao.slice(ultimoHifenIndex + 1).trim();
            listaInput.push(html`<cdf-texto-bloked id='${item.id}' value='DO DEP: ${item.autor}   |   PARA Item: ${item.descricao.match(/\bItem (\d+)\b/)[1]}   |   PROPOSIÇÃO: ${dadosAposUltimoHifen}  ' rows='1'> </cdf-texto-bloked>`);
        });

        if (!atualizarLista) {
            _roteiro.inversaoPautas = listaPautas;
            _roteiro.inversaoPautasItems = iPautas;
            configState.inversaoPautas = listaInput;
        }
    }
}
   
}
