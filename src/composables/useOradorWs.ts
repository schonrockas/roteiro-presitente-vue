import {computed, Ref} from 'vue';
import Roteiro from '@/views/roteiro/domain/roteiro';

export type OradorMessage = {
  sessionId: string;
  idOrador: string;
  exibirApresentacao: boolean;
  falou: boolean;
  chamado: boolean;
};

export function useOradorWs(
  roteiro: Roteiro,
  sessionId: Ref<string>
): {
  topicoOrador: Ref<string>;
  handleMessagemOrador: (message: OradorMessage) => void;
} {
  const topicoOrador = computed(
    () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/orador/exibir`
  );

  const handleMessagemOrador = (message: OradorMessage): void => {
    if (message.sessionId !== sessionId.value) {
      roteiro.atualizarExibicaoOrador(
        message.idOrador,
        message.exibirApresentacao,
        message.falou,
        message.chamado
      );
    }
  };

  return {
    topicoOrador,
    handleMessagemOrador,
  };
}
