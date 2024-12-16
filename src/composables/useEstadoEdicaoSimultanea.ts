import {ref} from 'vue';

export type dadosEdicao = {
  emEdicao: boolean;
  msgEdicao: string;
};

const estadoSecoesRoteiro = ref(new Map<string, dadosEdicao>());
const mensagemEdicao = '%s está editando esta seção do documento.';
const contador = ref(0);
const emEdicao = ref(false);
const sessionId = ref<string>('');

export function useEstadoEdicaoSimultanea(): {
  sessionId: typeof sessionId;
  setarSessionId: (id: string) => void;
  contador: typeof contador;
  emEdicao: typeof emEdicao;
  estadoSecoesRoteiro: typeof estadoSecoesRoteiro;
  resetarEstadoSecoesRoteiro: () => void;
  adicionarMensagemEdicaoRoteiro: (
    campo: string,
    sessionIdRemetente: string
  ) => void;
  adicionarMensagemEdicaoOrdemDia: (uuid: string, sessionId: string) => void;
} {
  const resetarEstadoSecoesRoteiro = (): void => {
    for (const key of estadoSecoesRoteiro.value.keys()) {
      estadoSecoesRoteiro.value.set(key, {emEdicao: false, msgEdicao: ''});
    }
  };

  const adicionarMensagemEdicaoRoteiro = (
    campo: string,
    sessionIdRemetente: string
  ): void => {
    estadoSecoesRoteiro.value.set(campo, {
      emEdicao: true,
      msgEdicao: mensagemEdicao.replace('%s', sessionIdRemetente),
    });
  };

  const adicionarMensagemEdicaoOrdemDia = (
    uuid: string,
    sessionId: string
  ): void => {
    estadoSecoesRoteiro.value.set(uuid, {
      emEdicao: true,
      msgEdicao: mensagemEdicao.replace('%s', sessionId),
    });
  };

  const setarSessionId = (id: string): void => {
    sessionId.value = id;
  };

  return {
    sessionId,
    setarSessionId,
    contador,
    emEdicao,
    estadoSecoesRoteiro,
    resetarEstadoSecoesRoteiro,
    adicionarMensagemEdicaoRoteiro,
    adicionarMensagemEdicaoOrdemDia,
  };
}
