import {ref} from 'vue';
import IndexingUtils from '@/utils/indexing';


export type dadosEdicao = {
    emEdicao: boolean,
    msgEdicao: string
}
 
const estadoSecoesRoteiro = ref(new Map<string, dadosEdicao>());
const estadoSecoesOrdemDia = ref(new Map<number, Map<string, dadosEdicao>>());
const estadoSecoesProcedimentais = ref(new Map<string, Map<string, dadosEdicao>>());
const mensagemEdicao = '%s está editando esta seção do documento.';
const contador = ref(0);
const emEdicao = ref(false);
const sessionId = ref<string>("");

export function useEstadoEdicaoSimultanea() {
      
      const resetarEstadoSecoesRoteiro = () => {
        for(const key of estadoSecoesRoteiro.value.keys()){
            estadoSecoesRoteiro.value.set(key, {emEdicao: false, msgEdicao: ''});
          }
      }
      
      const resetarEstadoSecoesOrdemDia = () => {
        resetarMapOfMap(estadoSecoesOrdemDia);
      }

      const resetarEstadoSecoesProcedimentais = () => {
        resetarMapOfMap(estadoSecoesProcedimentais);
      }

      const resetarMapOfMap = (mapOfMap) => {
        for (const [outerKey, innerMap] of mapOfMap.value.entries()) {
            for (const [innerKey, innerValue] of innerMap.entries()) {
                innerMap.set(innerKey, {emEdicao: false, msgEdicao: ''});
            }
          }
      }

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

      const adicionarMensagemEdicaoProcedimentais = (sessionId: string, codArquivoAutenticado: string, campo: string ) => {
        let estadoCampos = estadoSecoesProcedimentais.value.get(codArquivoAutenticado);
        if(!estadoCampos){
          estadoCampos = new Map();
          estadoSecoesProcedimentais.value.set(codArquivoAutenticado, estadoCampos);
        }                         
        estadoCampos.set(campo, {emEdicao: true, 
          msgEdicao: mensagemEdicao.replace('%s', sessionId)});
      }

      const setarSessionId = (id: string) => {
        sessionId.value = id;
      }


      return {
        sessionId,
        setarSessionId,
        contador,
        emEdicao,
        estadoSecoesRoteiro,
        estadoSecoesOrdemDia,
        estadoSecoesProcedimentais,
        resetarEstadoSecoesRoteiro,
        resetarEstadoSecoesOrdemDia,
        resetarEstadoSecoesProcedimentais,
        adicionarMensagemEdicaoRoteiro,
        adicionarMensagemEdicaoOrdemDia,
        adicionarMensagemEdicaoProcedimentais
      }
}