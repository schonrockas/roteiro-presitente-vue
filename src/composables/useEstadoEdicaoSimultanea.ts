import {ref} from 'vue';


export type dadosEdicao = {
    emEdicao: boolean,
    msgEdicao: string
}
 
const estadoSecoesRoteiro = ref(new Map<string, dadosEdicao>());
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

      const adicionarMensagemEdicaoOrdemDia = (uuid : string, message) => {
        estadoSecoesRoteiro.value.set(uuid, {emEdicao: true, msgEdicao: mensagemEdicao.replace('%s', message.sessionId)});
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
        estadoSecoesProcedimentais,
        resetarEstadoSecoesRoteiro,
        resetarEstadoSecoesProcedimentais,
        adicionarMensagemEdicaoRoteiro,
        adicionarMensagemEdicaoOrdemDia,
        adicionarMensagemEdicaoProcedimentais
      }
}