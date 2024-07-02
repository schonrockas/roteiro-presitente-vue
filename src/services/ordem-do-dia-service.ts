import {html, nothing} from 'lit';
import OrdemDoDia, {
  Item,
  ModeloAndamento,
  Subsessao,
} from '../formManager/models/ordemDoDia';
import modeloService from './modelo-service';
import {_roteiro} from '../formManager/models/roteiro';
import {configState} from '../formManager/models/configState';
import {use} from 'lit-shared-state';
import {config} from './config';

export default {
  extractDataItens(subsessoes: any): Subsessao {
    let itemObj = new Item();

    let subsessao = new Subsessao(subsessoes.titulo);

    subsessoes.itens.map((itensSubsessoes: any) => {
      itemObj = new Item();

      itensSubsessoes.autores.map((autores: any) => {
        itemObj.nomeAutor = autores.nome;
        itemObj.prefixoAutor = autores.prefixo;
      });

      itemObj.id = itemObj.numero = itensSubsessoes.ordemItem;
      itemObj.relator = itensSubsessoes.relator
        ? itensSubsessoes.relator.nome
        : undefined;
      itemObj.parecer = itensSubsessoes.parecerTexto;
      itemObj.subTitulo = subsessoes.titulo;
      itemObj.vista = itensSubsessoes.vista;
      itemObj.ementa = itensSubsessoes.ementa;
      itemObj.codProposicao = itensSubsessoes.codProposicao;
      itemObj.nomeProposicao = itensSubsessoes.nomeProposicao;
      itemObj.nomeProposicaoExtenso = itensSubsessoes.nomeProposicaoExtenso;
      itemObj.tipoRelator = itensSubsessoes.relator
        ? itensSubsessoes.relator.tipoParlamentar
        : undefined;

      if (itensSubsessoes.arvore) {
        var options = [
          153, 417, 418, 419, 420, 421, 422, 423, 424, 425, 426, 427, 428, 429,
          430, 431, 432, 433, 434, 435, 436, 492, 627, 628, 629,
        ]; //tvr

        if (~options.indexOf(itensSubsessoes.arvore[0].codTipoProposicao)) {
          subsessao.agrupavel = true;
        }

        itemObj.codTipoProposicao = itensSubsessoes.arvore[0].codTipoProposicao;
      }

      let tag = itensSubsessoes.nomeProposicao.match(/([a-zA-Z]+)/gi);

      itemObj.tipo = tag[0];
      //console.log(itemObj, "Item do obj")
      subsessao.itens.push(itemObj);
    });
    return subsessao;
  },
  async obterPautasOrdemDia(codOrgao: any, codReuniao: any) {
    if (codOrgao === undefined || codReuniao === undefined) {
      return nothing;
    }

    let ordemDoDia: OrdemDoDia[] = [];

    let jsonDados = await modeloService.getPautasOrdemDia(codOrgao, codReuniao);

    if (jsonDados != null) {
      jsonDados.dados.pautas.map((pautas) => {
        pautas.sessoes.map((sessoes) => {
          let od = new OrdemDoDia(sessoes.titulo, sessoes.letra);

          let idAgrupavel = 1;

          sessoes.subsessoes.map((subsessoes: any) => {
            let sub = this.extractDataItens(subsessoes);
            if (sub.agrupavel == true) {
              sub.idSubsessao = idAgrupavel++;
            }
            od.subsessao.push(sub);
          });

          ordemDoDia.push(od);
        });
      });
    }
    return ordemDoDia;
  },
  addDetail(item: any) {
    const content: any = [];
    if (item.relator && item.relator != '') {
      content.push(
        html`<span
            ><b> RELATOR(A):</b> ${item.tipoRelator}(a). ${item.relator} </span
          ><br />`
      );
    }
    if (item.parecer && item.parecer != '' && item.tipo != 'REQ') {
      content.push(html`<span><b>PARECER:</b> ${item.parecer} </span><br />`);
    }
    if (item.vista && item.vista != '') {
      content.push(html`<small><i>${item.vista} </i></small><br />`);
    }
    // console.log(_roteiro.proposicao, "Item ")

    return content;
  },
  getValueAndamento(item: any) {
    if (item.tipo === 'REQ') {
      return new ModeloAndamento().requerimento.replace(
        '{autor}',
        item.nomeAutor.toUpperCase()
      );
    }

    return new ModeloAndamento().requerimento.replace(
      '{autor}',
      item.nomeAutor.toUpperCase()
    );
    // } else {
    //   return new ModeloAndamento().tvr.replace('{item}', item.nomeProposicao);
    // }
    // return nothing
  },
  getValueVotacao(item: any) {
    if (item.nomeProposicao != undefined) {
      return new ModeloAndamento().votacao.replace(
        '<emvotacao>',
        item.nomeProposicao.toUpperCase()
      );
    }
  },
  getValueDiscussao(item: any) {
    if (item.relator != undefined) {
      return new ModeloAndamento().discussao.replace(
        '<txtNomeParlamentar>',
        item.relator.toUpperCase()
      );
    }
    return new ModeloAndamento().discussao;
  },

  async getProposicaoById(idProposicao: any) {
    var url = config.api_proposicao_id.replace('{codProposicao}', idProposicao);
    const response = fetch(url)
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        return data;
      });
    return response;
  },

  async getOradores(idProposicao, idReuniao) {
    const targetUrl = `${config.api_oradores}/?codReuniao=${idProposicao}&codOrgao=${idReuniao}`;
  
    const configHeader = {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    };
  
    try {
      const response = await fetch(targetUrl, configHeader);
  
      if (!response.ok) {
        if (response.status === 404) {
          console.log(`Recurso não encontrado: ${response.status} ${response.statusText}`);
          return null; 
        } else {
          throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
        }
      }
  
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        return data;
      } else {
        throw new Error('Invalid content type');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      throw error; // Pode optar por não lançar novamente se quiser apenas logar o erro
    }
  }
};
