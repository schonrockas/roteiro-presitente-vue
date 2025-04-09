import {flushPromises} from '@vue/test-utils';
import {useOrdemDiaManagement} from './UseOrdemDiaManagement';
import * as axiosModule from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {describe, it, expect, beforeEach, vi, afterEach} from 'vitest';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import {ref} from 'vue';

// Mock de dependências externas
vi.mock('@/utils/messageToast', () => ({
  useCustomToast: vi.fn(() => ({
    showSuccess: vi.fn(),
    showError: vi.fn(),
  })),
}));

vi.mock('@/plugins/axios', () => ({
  default: {
    get: vi.fn(),
  },
  tratarErroPadrao: vi.fn(
    (error) => `Erro tratado: ${error.message || 'Desconhecido'}`
  ),
}));

describe('UseOrdemDiaManagement', () => {
  let toast;
  let roteiroMock;
  let processandoMenuLateral;
  let enviarMensagemAtualizarSlides;

  beforeEach(() => {
    // Reset all mocks
    vi.resetAllMocks();

    // Setup mocks
    toast = {
      showSuccess: vi.fn(),
      showError: vi.fn(),
    };
    useCustomToast.mockReturnValue(toast);

    // Mock do roteiroEmEdicao
    roteiroMock = new RoteiroPresidente(null, null, null, null);
    roteiroMock.codOrgao = 123;
    roteiroMock.reuniaoSelecionada = {value: '456', label: 'Reunião Teste'};
    roteiroMock.codRoteiroPresidente = '789';
    roteiroMock.mergeOrdemDia = vi.fn();
    roteiroMock.getProposicoesIndex = vi.fn().mockReturnValue(new Map());

    // Mock para processandoMenuLateral que será passado como argumento
    processandoMenuLateral = ref(false);

    // Mock para a função de enviar mensagem para atualizar slides
    enviarMensagemAtualizarSlides = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('obterOrdemDiaReuniao', () => {
    it('deve obter a ordem do dia corretamente quando a requisição é bem sucedida', async () => {
      // Arrange
      const ordemDiaResponse = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [],
            },
          ],
        },
      ];

      axiosModule.default.get.mockResolvedValue({data: ordemDiaResponse});

      const {obterOrdemDiaReuniao, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      const promise = obterOrdemDiaReuniao();
      expect(processandoOrdemDia.value).toBe(true);

      await promise;

      // Assert
      expect(axiosModule.default.get).toHaveBeenCalledWith(
        `/v1/ordemDia/orgao/${roteiroMock.codOrgao}/reuniao/${roteiroMock.reuniaoSelecionada.value}`
      );
      expect(roteiroMock.mergeOrdemDia).toHaveBeenCalledWith(ordemDiaResponse);
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve mostrar erro quando a requisição de ordem do dia falha', async () => {
      // Arrange
      const errorResponse = new Error('Falha ao obter ordem do dia');
      axiosModule.default.get.mockRejectedValue(errorResponse);

      vi.spyOn(axiosModule, 'tratarErroPadrao').mockReturnValue(
        'Erro tratado: Falha ao obter ordem do dia'
      );

      const {obterOrdemDiaReuniao, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      try {
        await obterOrdemDiaReuniao();
      } catch (error) {
        // Esperado falhar
      }

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(
        'Erro tratado: Falha ao obter ordem do dia'
      );
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve resolver a Promise em caso de sucesso', async () => {
      // Arrange
      const ordemDiaResponse = [{titulo: 'Sessão Teste'}];
      axiosModule.default.get.mockResolvedValue({data: ordemDiaResponse});

      const {obterOrdemDiaReuniao} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act & Assert
      await expect(obterOrdemDiaReuniao()).resolves.not.toThrow();
    });

    it('deve rejeitar a Promise em caso de erro', async () => {
      // Arrange
      axiosModule.default.get.mockRejectedValue(
        new Error('Falha ao obter ordem do dia')
      );

      const {obterOrdemDiaReuniao} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act & Assert
      await expect(obterOrdemDiaReuniao()).rejects.toEqual(undefined);
    });
  });

  describe('obterPlaceHoldersReuniaoSelecionada', () => {
    it('deve obter os placeholders da reunião corretamente quando a requisição é bem sucedida', async () => {
      // Arrange
      const reuniaoResponse = {
        codigo: '456',
        codOrgao: '123',
        titulo: 'Reunião Teste',
        numero: 10,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 3,
        tema: 'Tema teste',
        dataReuniao: '2025-04-08T10:00:00',
        tituloDataToString: '8 de abril de 2025',
        codTipoReuniao: 1,
      };

      axiosModule.default.get.mockResolvedValue({data: reuniaoResponse});

      const {obterPlaceHoldersReuniaoSelecionada} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      const result = await obterPlaceHoldersReuniaoSelecionada();

      // Assert
      expect(axiosModule.default.get).toHaveBeenCalledWith(
        `/v1/reunioes/${roteiroMock.reuniaoSelecionada.value}`
      );
      expect(result).toEqual(reuniaoResponse);
    });

    it('deve mostrar erro quando a requisição de placeholders falha', async () => {
      // Arrange
      const errorResponse = new Error('Falha ao obter dados da reunião');
      axiosModule.default.get.mockRejectedValue(errorResponse);

      vi.spyOn(axiosModule, 'tratarErroPadrao').mockReturnValue(
        'Erro tratado: Falha ao obter dados da reunião'
      );

      const {obterPlaceHoldersReuniaoSelecionada} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act & Assert
      await expect(obterPlaceHoldersReuniaoSelecionada()).rejects.toEqual(
        undefined
      );
      expect(toast.showError).toHaveBeenCalledWith(
        'Erro tratado: Falha ao obter dados da reunião'
      );
    });

    it('deve manter processandoOrdemDia true até que a Promise seja resolvida ou rejeitada', async () => {
      // Arrange
      let resolvePromise;
      const mockPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      axiosModule.default.get.mockReturnValue(mockPromise);

      const {obterPlaceHoldersReuniaoSelecionada, processandoOrdemDia} =
        useOrdemDiaManagement(roteiroMock, enviarMensagemAtualizarSlides);

      // Act
      const resultPromise = obterPlaceHoldersReuniaoSelecionada();

      // Assert - durante a execução
      expect(processandoOrdemDia.value).toBe(true);

      // Resolve a promise
      resolvePromise({data: {}});
      await resultPromise;

      // Flag deve ser mantido como true porque é responsabilidade do chamador resetar
      expect(processandoOrdemDia.value).toBe(true);
    });
  });

  describe('atualizarOrdemDia', () => {
    it('deve atualizar a ordem do dia corretamente quando a requisição é bem sucedida', async () => {
      // Arrange
      const ordemDiaResponse = [
        {
          titulo: 'Sessão Atualizada',
          letra: 'B',
          subsessao: [
            {
              titulo: 'Subsessão Atualizada',
              proposicoes: [],
            },
          ],
        },
      ];

      axiosModule.default.get.mockResolvedValue({data: ordemDiaResponse});

      const {atualizarOrdemDia, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      await atualizarOrdemDia(processandoMenuLateral);

      // Assert
      expect(axiosModule.default.get).toHaveBeenCalledWith(
        `/v1/roteiros/${roteiroMock.codRoteiroPresidente}/ordemDia`
      );
      expect(roteiroMock.mergeOrdemDia).toHaveBeenCalledWith(ordemDiaResponse);
      expect(enviarMensagemAtualizarSlides).toHaveBeenCalled();
      expect(processandoMenuLateral.value).toBe(false);
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve mostrar erro quando a requisição de atualizar ordem do dia falha', async () => {
      // Arrange
      const errorResponse = new Error('Falha ao atualizar ordem do dia');
      axiosModule.default.get.mockRejectedValue(errorResponse);

      vi.spyOn(axiosModule, 'tratarErroPadrao').mockReturnValue(
        'Erro tratado: Falha ao atualizar ordem do dia'
      );

      const {atualizarOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Mock do console.error para evitar output no teste
      const consoleErrorSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      // Act
      await atualizarOrdemDia(processandoMenuLateral);

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(
        'Erro tratado: Falha ao atualizar ordem do dia'
      );
      expect(processandoMenuLateral.value).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('deve definir processandoMenuLateral e processandoOrdemDia como true durante a operação', async () => {
      // Arrange
      let resolvePromise;
      const mockPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      axiosModule.default.get.mockReturnValue(mockPromise);

      const {atualizarOrdemDia, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      const resultPromise = atualizarOrdemDia(processandoMenuLateral);

      // Assert - durante a execução
      expect(processandoMenuLateral.value).toBe(true);
      expect(processandoOrdemDia.value).toBe(true);

      // Resolve a promise
      resolvePromise({data: []});
      await resultPromise;

      // Os flags devem ser resetados após a conclusão
      expect(processandoMenuLateral.value).toBe(false);
      expect(processandoOrdemDia.value).toBe(false);
    });
  });

  describe('atualizarOradores', () => {
    it('deve atualizar os oradores corretamente quando as requisições são bem sucedidas', async () => {
      // Arrange
      const proposicoesMap = new Map([
        [
          1001,
          {
            codProposicao: 1001,
            roteiro: {oradores: {}},
          },
        ],
        [
          1002,
          {
            codProposicao: 1002,
            roteiro: {oradores: {}},
          },
        ],
      ]);

      const oradoresResponse1 = {tipo1: [], tipo2: []};
      const oradoresResponse2 = {tipo1: [], tipo3: []};

      roteiroMock.getProposicoesIndex.mockReturnValue(proposicoesMap);

      // Configurar as respostas para cada proposição
      axiosModule.default.get.mockImplementation((url) => {
        if (url.includes('/1001')) {
          return Promise.resolve({data: oradoresResponse1});
        } else if (url.includes('/1002')) {
          return Promise.resolve({data: oradoresResponse2});
        }
        return Promise.reject(new Error('URL não encontrada'));
      });

      const {atualizarOradores, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      await atualizarOradores(processandoMenuLateral);

      // Assert
      expect(axiosModule.default.get).toHaveBeenCalledWith(
        `/v1/oradores/orgao/${roteiroMock.codOrgao}/proposicao/1001`
      );
      expect(axiosModule.default.get).toHaveBeenCalledWith(
        `/v1/oradores/orgao/${roteiroMock.codOrgao}/proposicao/1002`
      );

      // Verifica se os oradores foram atualizados para cada proposição
      const proposicoesArray = Array.from(proposicoesMap.values());
      expect(proposicoesArray[0].roteiro.oradores).toEqual(oradoresResponse1);
      expect(proposicoesArray[1].roteiro.oradores).toEqual(oradoresResponse2);

      expect(processandoMenuLateral.value).toBe(false);
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve continuar processando mesmo se uma das requisições de oradores falhar', async () => {
      // Arrange
      const proposicoesMap = new Map([
        [
          1001,
          {
            codProposicao: 1001,
            roteiro: {oradores: {}},
          },
        ],
        [
          1002,
          {
            codProposicao: 1002,
            roteiro: {oradores: {}},
          },
        ],
      ]);

      const oradoresResponse1 = {tipo1: [], tipo2: []};
      const errorResponse = new Error('Falha ao obter oradores');

      roteiroMock.getProposicoesIndex.mockReturnValue(proposicoesMap);

      // Primeira requisição bem sucedida, segunda falha
      axiosModule.default.get.mockImplementation((url) => {
        if (url.includes('/1001')) {
          return Promise.resolve({data: oradoresResponse1});
        } else if (url.includes('/1002')) {
          return Promise.reject(errorResponse);
        }
        return Promise.reject(new Error('URL não encontrada'));
      });

      const {atualizarOradores} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act & Assert
      // Mesmo se uma requisição falhar, o Promise.all deve resolver
      // já que transformamos rejeições em resoluções com valores vazios
      await expect(
        atualizarOradores(processandoMenuLateral)
      ).resolves.not.toThrow();

      // A primeira proposição deve ter sido atualizada
      const proposicoesArray = Array.from(proposicoesMap.values());
      expect(proposicoesArray[0].roteiro.oradores).toEqual(oradoresResponse1);

      // A segunda não deve ter sido alterada
      expect(proposicoesArray[1].roteiro.oradores).toEqual({});
    });

    it('deve lidar corretamente com o caso de não haver proposições', async () => {
      // Arrange
      const emptyMap = new Map();
      roteiroMock.getProposicoesIndex.mockReturnValue(emptyMap);

      const {atualizarOradores, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      await atualizarOradores(processandoMenuLateral);

      // Assert
      expect(axiosModule.default.get).not.toHaveBeenCalled();
      expect(processandoMenuLateral.value).toBe(false);
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve definir processandoMenuLateral e processandoOrdemDia como true durante a operação', async () => {
      // Arrange
      const proposicoesMap = new Map([
        [
          1001,
          {
            codProposicao: 1001,
            roteiro: {oradores: {}},
          },
        ],
      ]);

      let resolvePromise;
      const mockPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      roteiroMock.getProposicoesIndex.mockReturnValue(proposicoesMap);
      axiosModule.default.get.mockReturnValue(mockPromise);

      const {atualizarOradores, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act
      const resultPromise = atualizarOradores(processandoMenuLateral);

      // Assert - durante a execução
      expect(processandoMenuLateral.value).toBe(true);
      expect(processandoOrdemDia.value).toBe(true);

      // Resolve a promise
      resolvePromise({data: {}});
      await resultPromise;

      // Os flags devem ser resetados após a conclusão
      expect(processandoMenuLateral.value).toBe(false);
      expect(processandoOrdemDia.value).toBe(false);
    });
  });

  describe('processandoOrdemDia', () => {
    it('deve inicializar como false', () => {
      const {processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve ser true durante operações assíncronas e false após completar', async () => {
      // Arrange
      axiosModule.default.get.mockResolvedValue({data: []});

      const {obterOrdemDiaReuniao, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act & Assert - Antes da operação
      expect(processandoOrdemDia.value).toBe(false);

      // Durante operação
      const promise = obterOrdemDiaReuniao();
      expect(processandoOrdemDia.value).toBe(true);

      // Após operação
      await promise;
      expect(processandoOrdemDia.value).toBe(false);
    });

    it('deve ser true durante operações assíncronas e false mesmo após erro', async () => {
      // Arrange
      axiosModule.default.get.mockRejectedValue(
        new Error('Falha na requisição')
      );

      const {obterOrdemDiaReuniao, processandoOrdemDia} = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Act & Assert - Antes da operação
      expect(processandoOrdemDia.value).toBe(false);

      // Durante operação
      try {
        await obterOrdemDiaReuniao();
      } catch (e) {
        // Esperado falhar
      }

      // Mesmo após erro, o flag deve voltar para false
      expect(processandoOrdemDia.value).toBe(false);
    });
  });

  describe('retornos da função useOrdemDiaManagement', () => {
    it('deve retornar todas as propriedades e métodos esperados', () => {
      // Act
      const result = useOrdemDiaManagement(
        roteiroMock,
        enviarMensagemAtualizarSlides
      );

      // Assert
      expect(result).toHaveProperty('processandoOrdemDia');
      expect(result).toHaveProperty('obterOrdemDiaReuniao');
      expect(result).toHaveProperty('obterPlaceHoldersReuniaoSelecionada');
      expect(result).toHaveProperty('atualizarOrdemDia');
      expect(result).toHaveProperty('atualizarOradores');

      expect(typeof result.obterOrdemDiaReuniao).toBe('function');
      expect(typeof result.obterPlaceHoldersReuniaoSelecionada).toBe(
        'function'
      );
      expect(typeof result.atualizarOrdemDia).toBe('function');
      expect(typeof result.atualizarOradores).toBe('function');
    });
  });
});
