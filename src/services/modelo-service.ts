import {config} from './config';
import {_pp} from "../utils/properties";

interface parlamentar {
  nomeParlamentar: string;
}

interface orgao {
  tipoOrgao: number;
  sigla: string;
  apelido: string;
  dataCriacao: Date;
}

export default {


  async baixarArquivo(nomeArquivo: string, conteudo: string) {
    const element = window.document.createElement('a')
    element.setAttribute('href', conteudo)
    element.setAttribute('download', nomeArquivo)
    element.style.display = 'none'
    window.document.body.appendChild(element)
    element.click()
    window.document.body.removeChild(element)
  },

  async salvarArquivo(nomeArquivo: string, conteudo: string) {
    const element = window.document.createElement('a')
    element.setAttribute('href', conteudo)
    element.setAttribute('download', nomeArquivo)
    element.style.display = 'none'
    window.document.body.appendChild(element)
  },

  async getPdfBase(data: object) {

    var tstString = JSON.stringify(data);
    const configHeader = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data),

    };
    return this.getPdfBase64(config.api_cdforms + '/gerarpdf-base64', configHeader)
  },

  async getPdfBase64(url: string, init?: RequestInit): Promise<string> {
    const response = await fetch(url, init)
      .then((response) => {
        if (!response.ok) {
          const message = `An error has occured: ${response.status}`;
          throw new Error(message);
        }
        return response.text();
      })
      .then((data) => {
        return data;
      });
    return response;
  },

  async getModelos() {
    const response = await fetch(config.api_cdforms + '/modelos')
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        return data;
      });
    return response;
  },


  async getProposicao(idProposicao: string) {
    const response = await fetch(
      config.api_cdforms + '/integracao/proposicoes/' + idProposicao
    )
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        return data;
      });

    return response;
  },

  async getProposicoes(termo: any) {
    const responsePrepisicoes = await fetch(
      config.api_proposicao.replace('||TERMO||', termo)
    )
      .then((response) => {
        if (response.ok) {
          return response.json();
        }
      })
      .then((res) => {

        if (res == undefined) {
          return "";
        }
        const proposicao = res.dados.map((proposicao: { titulo: any }) => {
          return {
            ...proposicao,
            titulo: proposicao.titulo,
          };
        });
        proposicao.sort((p1: { titulo: string }, p2: { titulo: any }) =>
          p1.titulo.localeCompare(p2.titulo)
        );
        return proposicao;
      });

    return responsePrepisicoes;
  },


  async getModelo(idModelo: string) {
    const response = await fetch(config.api_cdforms + '/modelos/' + idModelo)
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        return data;
      });

    return response;
  },

  async getOrgaos() {
    const responseOrgaos = await fetch(config.api_orgaos)
      .then((response) => {
        return response.json();
      })
      .then((res) => {
        const orgaos = res.dados.orgaos
          .filter(function (o: orgao) {
            return o.dataCriacao;
          })
          .map(function (orgao: orgao) {
            return {
              ...orgao,
              siglaEApelido: orgao.sigla + ' - ' + orgao.apelido,
            };
          });
        orgaos.sort((o1: orgao, o2: orgao) => o1.tipoOrgao - o2.tipoOrgao);
        return orgaos;
      });

    return responseOrgaos;
  },
  async getPautas(codOrgao: any, codReuniao: any) {
    const responsePauta = await fetch('https://infoleg.camara.gov.br/ws-pauta/api/plenario/requerimentos-em-comissao-reuniao/'+ codReuniao)
    //const responsePauta = await fetch(config.api_pauta_reuniao.replace('||CODREUNIAO||', codReuniao))
      .then((response) => {
        if (response.ok && response.headers?.get('content-type') != null) {
          try {
            const asd = response.json();
            return asd;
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
  async getPautasOrdemDia(codOrgao: any, codReuniao) {
   // var url = 'https://www.camara.leg.br/api/legislativo/pautas/v1?codOrgao=2002&codReuniao=65202&itens=2000&pagina=1'
  //  var url = '/dev/pautas.json';
   var url = config.api_proposicao_reuniao.replace('{codOrgao}', codOrgao).replace('{codReuniao}', codReuniao)
    const json = await fetch(url)
        .then((response) => {
          if (response.ok) {
            try {
              return response.json();
            } catch {
              return null;
            }
          } else {
            return null;
          }
        }).catch(err => { const mute = err })
        return json;
  },
  async getReunioes(codigoOrgao: string | number) {
    const url = config.api_reuniao + codigoOrgao;
    if (!codigoOrgao)
      return;
    const responseOrgaos = await fetch(url)
      .then((response) => {
        if (response.ok) {
          return response.json();
        } else {
          return null;
        }
      })
      .then((res) => {
        return res;
      });
    return responseOrgaos;
  },
  async getListaParlamentaresAtivos() {
    if (!config.api_deputados) {
      return [];
    }

    const response = await fetch(config.api_deputados)
      .then((response) => {
        return response.json();
      })
      .then((res) => {
        const deputadosAux = res;
        deputadosAux.sort((p1: parlamentar, p2: parlamentar) =>
          p1.nomeParlamentar.localeCompare(p2.nomeParlamentar)
        );
        return deputadosAux;
      })
      .catch((err) => console.log(err));

    return response;
  },
  async getListaParlamentaresPorPonto(ponto: string) {
    if (!config.api_deputadosPorPerfilAutenticador) {
      return [];
    }
    
    const response = await fetch(config.api_deputadosPorPerfilAutenticador + "/" + ponto)
      .then((response) => {
        return response.json();
      })
      .then((res) => {
        const deputadosAux = res;
        deputadosAux.sort((p1: parlamentar, p2: parlamentar) =>
          p1.nomeParlamentar.localeCompare(p2.nomeParlamentar)
        );
        return deputadosAux;
      })
      .catch((err) => console.log(err));

    return response;
  },
  async autenticarDocumento(arquivo: any) {

    const formData = new FormData();
    formData.append("arquivo", this.imagetoblob(arquivo));


    const configHeader = {
      method: 'POST',
      headers: {
        'accept': 'application/json'
      },
      body: formData,
    };

    var url = config.api_ms_documento + '/autenticarDocumentoFile';

    const response = await fetch(url, configHeader)
      .then((response) => {
        if (!response.ok) {
          const message = `An error has occured: ${response.status}`;
          throw new Error(message);
        }
        return response.json();
      })
      .then((data) => {
        return data;
      });
    return response;



  },

  imagetoblob(arquivo: any) {

    var contentType = "application/pdf";
    // get the real base64 content of the file
    var realData = arquivo;// In this case "R0lGODlhPQBEAPeoAJosM...."

    // Convert it to a blob to upload
    return this.b64toBlob(realData, contentType, 512);
  },


  b64toBlob(b64Data: any, contentType: any, sliceSize: any) {
    contentType = contentType || '';
    sliceSize = sliceSize || 512;

    var byteCharacters = atob(b64Data);
    var byteArrays = [];

    for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      var slice = byteCharacters.slice(offset, offset + sliceSize);

      var byteNumbers = new Array(slice.length);
      for (var i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      var byteArray = new Uint8Array(byteNumbers);

      byteArrays.push(byteArray);
    }

    var blob = new Blob(byteArrays, { type: contentType });
    return blob;
  },

  async getPonto(uuid: string | number) {
    //const url = config.api_ms_parlamentar + "/usuario/consultarSessao?uiid=" + uuid;

    if (!uuid)
      return;

    const url = config.api_ms_utils + "/sessao/findUsuarioByUuid/" + uuid;
    const responseOrgaos = await fetch(url)
      .then((response) => {
        if (response.ok) {
          return response.json();
        } else {
          return null;
        }
      })
      .then((res) => {

        if (res.body.message == undefined) {
          if (res.body.ponto != undefined) {
            sessionStorage.setItem('ponto', res.body.ponto);
            return res.body.ponto;
          }
        } else {

          Swal.fire({
            icon: 'warning',
            title: res.body.message,
            showConfirmButton: false,
            timer: 1500
          }).then((result) => {
            window.location.href = config.url_autenticador;
          })

        }
        return res;
      });
    return responseOrgaos;
  },

  async getRoteirosSalvos(date: Date) {
    const reponseRoteiro = await fetch(config.api_roteiro + "?datRoteiro=" + date)
    .then((response) => {
      if (response.ok) {
        return response.json();
      } else {
        return null;
      }
    })
    .then((data) => {
      return data;      
    });
    return reponseRoteiro;
  },

  async duplicarRoteiro(codRoteiroPresidente: string) {
    const configHeader = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
    };
    await fetch(config.api_roteiro  + "/" + codRoteiroPresidente + "/duplicar", configHeader)
        .then((response) => {
          if (response.ok) {
            return response.json();
          } else {
            return null;
          }
        })
        .then((data) => {
          return data;
        });
  },

  async excluirRoteiro(codRoteiroPresidente: string) {
    const configHeader = {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
    };
    await fetch(_pp.get('api_roteiro') + "/" + codRoteiroPresidente, configHeader)
        .then((response) => {
          if (response.ok) {
            return response.json();
          } else {
            return null;
          }
        })
        .then((data) => {
          return data;
        });
  },
};
