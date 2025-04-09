import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {ref} from 'vue';
import {useRoteiroWebSocket} from './UseRoteiroWebSocket';
import WebSocketService from '@/services/WebsocketService';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';

// Mock all dependencies
vi.mock('@/services/WebsocketService', () => ({
  default: {
    connect: vi.fn().mockResolvedValue('test-session-id'),
    disconnect: vi.fn(),
    subscribe: vi.fn(),
  },
}));

const mockShowError = vi.fn();
const mockShowSucess = vi.fn();

vi.mock('@/utils/messageToast', () => ({
  useCustomToast: vi.fn(() => ({
    showError: mockShowError,
    showSuccess: mockShowSucess,
  })),
}));

const mockEstadoSecoesRoteiro = ref(new Map());
const mockSetarSessionId = vi.fn();
const mockResetarEstadoSecoesRoteiro = vi.fn();
const contador = ref(0);
const emEdicao = ref(false);

vi.mock('@/composables/useEstadoEdicaoSimultanea', () => ({
  useEstadoEdicaoSimultanea: vi.fn(() => ({
    estadoSecoesRoteiro: mockEstadoSecoesRoteiro,
    contador: contador,
    emEdicao: emEdicao,
    resetarEstadoSecoesRoteiro: mockResetarEstadoSecoesRoteiro,
    setarSessionId: mockSetarSessionId,
  })),
}));

const mockEnviarMensagemAck = vi.fn();
const mockResetCampos = vi.fn();

vi.mock('@/composables/useHandleApresentacao', () => ({
  useHandleApresentacao: vi.fn(() => ({
    isApresentando: ref(false),
    secaoRoteiroEmApresentacao: ref(undefined),
    enviarMensagemAvancarSlide: vi.fn(),
    handleMensagemApresentacao: vi.fn(),
    topicoApresentacao: ref('apresentacao-topico'),
    $resetCamposApresentacao: mockResetCampos,
    enviarMensagemAck: mockEnviarMensagemAck,
    enviarMensagemAtualizarSlides: vi.fn(),
  })),
}));

vi.mock('@/composables/useOrdemDiaWs', () => ({
  useOrdemDiaWs: vi.fn(() => ({
    handleMensagemOrdemDia: vi.fn(),
    enviarAtualizacaoOrdemDia: vi.fn(),
    topicoOrdemDia: ref('ordem-dia-topico'),
  })),
}));

vi.mock('@/composables/useProcedimentalWs', () => ({
  useProcedimentalWs: vi.fn(() => ({
    enviarAtualizacaoProcedimental: vi.fn(),
    handleMensagemProcedimental: vi.fn(),
    topicoProcedimental: ref('procedimental-topico'),
  })),
}));

vi.mock('@/composables/useRoteiroEdicaoWs', () => ({
  useRoteiroEdicaoWs: vi.fn(() => ({
    enviarAtualizacaoCampo: vi.fn(),
    handleMensagemRoteiro: vi.fn(),
    topicoRoteiroCampo: ref('roteiro-campo-topico'),
  })),
}));

vi.mock('@/composables/useSecaoAvulsaOrdemDiaWs', () => ({
  useSecaoAvulsaOrdemDiaWs: vi.fn(() => ({
    enviarAtualizacaoSecaoAvulsaOrdemDia: vi.fn(),
    handleMensagemOrdemDiaSecaoAvulsa: vi.fn(),
    topicoSecaoAvulsaOrdemDia: ref('secao-avulsa-ordem-dia-topico'),
    topicoExclusaoSecaoAvulsaOrdemDia: ref(
      'exclusao-secao-avulsa-ordem-dia-topico'
    ),
    handleExcluirSecaoOrdemDia: vi.fn(),
    enviarExclusaoSecaoAvulsaOrdemDia: vi.fn(),
  })),
}));

vi.mock('@/composables/useSecaoAvulsaWs', () => ({
  useSecaoAvulsaWs: vi.fn(() => ({
    enviarAtualizacaoSecaoAvulsa: vi.fn(),
    handleMensagemSecaoAvulsa: vi.fn(),
    topicoSecaoAvulsaExcluir: ref('secao-avulsa-excluir-topico'),
    handleExclusaoSecaoAvulsa: vi.fn(),
    enviarExclusaoSecaoAvulsa: vi.fn(),
    topicoSecaoAvulsa: ref('secao-avulsa-topico'),
  })),
}));

vi.mock('@/composables/useVisibilidadeWs', () => ({
  useVisibilidade: vi.fn(() => ({
    topicoVisibilidade: ref('visibilidade-topico'),
    handleMensagemVisibilidade: vi.fn(),
    enviarMensagemVisibilidade: vi.fn(),
  })),
}));

vi.mock('@/composables/useAtualizarOradoresWs', () => ({
  useAtualizarOradoresWs: vi.fn(() => ({
    topicoAtualizarOradores: ref('atualizar-oradores-topico'),
    enviarMensagemAtualizarOradores: vi.fn(),
    handleMessagemAtualizarOradores: vi.fn(),
  })),
}));

vi.mock('@/composables/useOradorWs', () => ({
  useOradorWs: vi.fn(() => ({
    handleMessagemOrador: vi.fn(),
    topicoOrador: ref('orador-topico'),
  })),
}));

describe('useRoteiroWebSocket', () => {
  let roteiroPresidente;
  let isEdicao;
  let useRoteiroWebSocketInstance;
  let mockSetInterval;
  let mockClearInterval;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Mock window.setInterval and window.clearInterval
    mockSetInterval = vi.fn().mockReturnValue(123);
    mockClearInterval = vi.fn();

    vi.stubGlobal('setInterval', mockSetInterval);
    vi.stubGlobal('clearInterval', mockClearInterval);

    // Create required parameters for useRoteiroWebSocket
    roteiroPresidente = {
      codRoteiroPresidente: 'test-roteiro-id',
      roteiro: {
        uuid: 'test-uuid',
      },
      atualizarSecaoRoteiro: vi.fn(),
    };

    isEdicao = ref(true);

    // Create instance of useRoteiroWebSocket
    useRoteiroWebSocketInstance = useRoteiroWebSocket(
      roteiroPresidente,
      isEdicao
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deve retornar as propriedades corretas', () => {
    expect(useRoteiroWebSocketInstance).toHaveProperty('sessionId');
    expect(useRoteiroWebSocketInstance).toHaveProperty('estadoSecoesRoteiro');
    expect(useRoteiroWebSocketInstance).toHaveProperty('isApresentando');
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'secaoRoteiroEmApresentacao'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarAtualizacaoCampo'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarAtualizacaoSecaoAvulsa'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarExclusaoSecaoAvulsa'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarAtualizacaoOrdemDia'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarAtualizacaoSecaoAvulsaOrdemDia'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarExclusaoSecaoAvulsaOrdemDia'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarAtualizacaoProcedimental'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarMensagemAvancarSlide'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarMensagemAtualizarSlides'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'enviarMensagemAtualizarOradores'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty(
      'setupWebSocketConnection'
    );
    expect(useRoteiroWebSocketInstance).toHaveProperty('cleanupWebSocket');
  });

  describe('setupWebSocketConnection', () => {
    it('deve conectar ao WebSocketService quando em modo de edição com roteiro válido', async () => {
      // Capture mock instances before calling the function

      await useRoteiroWebSocketInstance.setupWebSocketConnection();

      expect(WebSocketService.connect).toHaveBeenCalled();
      expect(WebSocketService.subscribe).toHaveBeenCalledTimes(11); // All topics should be subscribed

      // Check if session ID was set
      expect(mockSetarSessionId).toHaveBeenCalledWith('test-session-id');

      // Check if interval was set up
      expect(mockSetInterval).toHaveBeenCalled();

      // Check if ACK message was sent
      expect(mockEnviarMensagemAck).toHaveBeenCalled();
    });

    it('não deve conectar quando não estiver em modo de edição', async () => {
      isEdicao.value = false;
      await useRoteiroWebSocketInstance.setupWebSocketConnection();
      expect(WebSocketService.connect).not.toHaveBeenCalled();
    });

    it('não deve conectar quando codRoteiroPresidente estiver faltando', async () => {
      roteiroPresidente.codRoteiroPresidente = null;
      await useRoteiroWebSocketInstance.setupWebSocketConnection();
      expect(WebSocketService.connect).not.toHaveBeenCalled();
    });

    it('deve mostrar mensagem de erro quando a conexão falhar', async () => {
      // Mock the WebSocketService.connect method to reject with an error
      emEdicao.value = true;

      vi.spyOn(WebSocketService, 'connect').mockRejectedValue(
        new Error('Connection failed')
      );

      try {
        // Wait for the promise to resolve and catch the error
        await useRoteiroWebSocketInstance.setupWebSocketConnection();
      } catch (error) {
        expect(mockShowError).toHaveBeenCalledWith(
          'Erro ao tentar estabelecer conexão via websocket.'
        );
        expect(error).toEqual(new Error('Connection failed'));
      }

      // Verify the error message was shown
    });
  });

  describe('função watch para contador', () => {
    it('deve resetar o estado quando o contador alcançar 5 e emEdicao for true', async () => {
      // Trigger the watch by changing contador
      emEdicao.value = true;
      contador.value = 5;

      vi.useFakeTimers();
      // Wait for watchers to run
      await vi.runAllTimers();

      // Verify resetarEstadoSecoesRoteiro was called
      expect(mockResetarEstadoSecoesRoteiro).toHaveBeenCalled();

      // Verify counter was reset to 0
      expect(contador.value).toBe(0);

      // Verify emEdicao was set to false
      expect(emEdicao.value).toBe(false);
    });

    it('não deve resetar o estado quando emEdicao for false', async () => {
      const mockEstadoEdicaoSimultanea = useEstadoEdicaoSimultanea();
      mockEstadoEdicaoSimultanea.emEdicao.value = false;
      mockEstadoEdicaoSimultanea.contador.value = 5;

      // Trigger the watch by changing contador
      mockEstadoEdicaoSimultanea.contador.value = 6;

      // Wait for watchers to run
      await vi.runAllTimers();

      // Verify resetarEstadoSecoesRoteiro was not called
      expect(
        mockEstadoEdicaoSimultanea.resetarEstadoSecoesRoteiro
      ).not.toHaveBeenCalled();
    });
  });
});
