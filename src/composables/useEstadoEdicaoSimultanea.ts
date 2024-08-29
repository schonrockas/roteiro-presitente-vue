import { ref } from "vue";
import IndexingUtils from '@/utils/indexing';


export type dadosEdicao = {
    emEdicao: boolean,
    msgEdicao: string
}
 
const estadoSecoesRoteiro = ref(new Map<string, dadosEdicao>());
const estadoSecoesOrdemDia = ref(new Map<number, Map<string, dadosEdicao>>());
// const estadoSecoesProcedimentais = ref(new Map<string, Map<string, dadosEdicao>>());
const mensagemEdicao = '%s está editando esta seção do documento.';

export function useEstadoEdicaoSimultanea() {
    
      const resetarEstadoSecoesRoteiro = () => {
        for(const key of estadoSecoesRoteiro.value.keys()){
            estadoSecoesRoteiro.value.set(key, {emEdicao: false, msgEdicao: ''});
          }
      }
      
      const resetarEstadoSecoesOrdemDia = () => {
        resetarMapOfMap(estadoSecoesOrdemDia);
      }

      const resetarMapOfMap = (mapOfMap) => {
        for (const [outerKey, innerMap] of mapOfMap.value.entries()) {
            for (const [innerKey, innerValue] of innerMap.entries()) {
                innerMap.set(innerKey, {emEdicao: false, msgEdicao: ''});
            }
          }
      }

      // const resetarEstadoSecoesProcedimentais = () => {
      //   for (const [outerKey, innerMap] of estadoSecoesProcedimentais.value.entries()) {
      //       for (const [innerKey, innerValue] of innerMap.entries()) {
      //           innerMap.set(innerKey, {emEdicao: false, msgEdicao: ''});
      //       }
      //     }
      // }

      const adicionarMensagemEdicaoRoteiro = (campo : string, sessionIdRemetente: string) => {
          estadoSecoesRoteiro.value.set(campo, 
            {emEdicao: true, msgEdicao: mensagemEdicao.replace('%s', sessionIdRemetente)});
      }

      const adicionarMensagemEdicaoOrdemDia = (campo : string, message) => {
          let indexUnico = IndexingUtils.calcularIndexUnico(message.indexSessao, message.indexSubsessao, message.indexProposicao);
          let estadoCampos = estadoSecoesOrdemDia.value.get(indexUnico);
          if(!estadoCampos){
            estadoCampos = new Map();
            estadoSecoesOrdemDia.value.set(indexUnico, estadoCampos);
          }                         
          estadoCampos.set(campo, {emEdicao: true, msgEdicao: mensagemEdicao.replace('%s', message.sessionId)});
      }

      const adicionarMensagemEdicaoProcedimentais = (campo : string, message) => {
        let estadoCampos = estadoSecoesOrdemDia.value.get(message.codArquivoAutenticado);
        if(!estadoCampos){
          estadoCampos = new Map();
          estadoSecoesOrdemDia.value.set(message.codArquivoAutenticado, estadoCampos);
        }                         
        estadoCampos.set(campo, {emEdicao: true, 
          msgEdicao: mensagemEdicao.replace('%s', message.sessionId)});
      }

      return {
        estadoSecoesRoteiro,
        estadoSecoesOrdemDia,
        resetarEstadoSecoesRoteiro,
        resetarEstadoSecoesOrdemDia,
        adicionarMensagemEdicaoRoteiro,
        adicionarMensagemEdicaoOrdemDia,
        adicionarMensagemEdicaoProcedimentais
      }
}