import {flushPromises} from '@vue/test-utils';
import {useRoteiroManagement} from './UseRoteiroManagement';
import * as axiosModule from '@/plugins/axios';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useRouter} from 'vue-router';
import {useCustomToast} from '@/utils/messageToast';
import roteiroService from '../service/roteiroService';
import {TextoCancelamento, MotivoCancelamento} from '@/core/textoPadraoEnum';
import {describe, it, expect, beforeEach, vi, afterEach} from 'vitest';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';

// Mock de dependências externas
vi.mock('vue-router', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
  })),
}));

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

vi.mock('@/stores/useRoteiroStore', () => ({
  useRoteiroStore: vi.fn(),
}));

vi.mock('@/models/usuario/services/UseUsuarioStore', () => ({
  useUsuarioStore: vi.fn(),
}));

vi.mock('../service/roteiroService', () => ({
  default: {
    obterRoteiroOrgao: vi.fn(),
  },
}));

describe('UseRoteiroManagement', () => {
  let router;
  let toast;
  let mockRoteiroStore;
  let mockUsuarioStore;
  let roteiroMock;

  beforeEach(() => {
    // Reset all mocks
    vi.resetAllMocks();

    // Setup mocks
    router = {push: vi.fn()};
    useRouter.mockReturnValue(router);

    toast = {
      showSuccess: vi.fn(),
      showError: vi.fn(),
    };
    useCustomToast.mockReturnValue(toast);

    roteiroMock = new RoteiroPresidente(null, null, null, null);
    roteiroMock.roteiro = {
      apelido: {
        valor: 'Apelido de Teste',
        titulo: 'Apelido',
        isVisivel: true,
        uuid: '123-abc',
      },
      encerramento: {
        valor: 'Texto de encerramento',
        titulo: 'Encerramento',
        isVisivel: true,
        uuid: '123-def',
      },
      ordemDia: [],
      secoesAvulsas: {
        SECOES_ABERTURA: [],
        SECOES_ATAS: [],
        SECOES_ENCERRAMENTO: [],
        SECOES_EXPEDIENTE: [],
        SECOES_INVERSAO_PAUTA: [],
      },
      abertura: {
        valor: 'Texto de abertura',
        titulo: 'Abertura',
        isVisivel: true,
        uuid: '123-ghi',
      },
      uuid: 'roteiro-123',
      version: 1.0,
      tipoCancelamento: '',
    };

    mockRoteiroStore = {
      roteiroEmEdicao: roteiroMock,
      atualizarRoteiro: vi.fn(),
      salvarRoteiro: vi.fn(),
    };
    useRoteiroStore.mockReturnValue(mockRoteiroStore);

    mockUsuarioStore = {
      usuarioLogado: {
        getPerfilAtivo: vi.fn().mockReturnValue(123),
      },
    };
    useUsuarioStore.mockReturnValue(mockUsuarioStore);

    // Garantir que o TextoCancelamento não seja alterado entre testes
    TextoCancelamento[MotivoCancelamento.Padrao] = 'TESTE';
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('isEdicao', () => {
    it('deve retornar true quando o codRoteiroPresidente está definido', () => {
      const {isEdicao} = useRoteiroManagement('123');
      expect(isEdicao.value).toBe(true);
    });

    it('deve retornar false quando o codRoteiroPresidente não está definido', () => {
      const {isEdicao} = useRoteiroManagement();
      expect(isEdicao.value).toBe(false);
    });

    it('deve retornar false quando o codRoteiroPresidente é uma string vazia', () => {
      const {isEdicao} = useRoteiroManagement('');
      expect(isEdicao.value).toBe(false);
    });
  });

  describe('obterRoteiroParaEdicao', () => {
    it('deve obter o roteiro corretamente quando a requisição é bem sucedida', async () => {
      // Arrange
      const codRoteiroPresidente = '123';
      const roteiroResponse = {
        data: {
          codRoteiroPresidente: '123',
          codOrgao: 456,
          roteiro: {
            encerramento: {
              valor: 'Texto de encerramento atualizado',
              titulo: 'Encerramento',
              isVisivel: true,
              uuid: '123-def',
            },
            apelido: {
              valor: 'Apelido teste',
              titulo: 'Apelido',
              isVisivel: true,
              uuid: '123-abc',
            },
            ordemDia: [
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
            ],
            secoesAvulsas: {
              SECOES_ABERTURA: [],
              SECOES_ATAS: [],
              SECOES_ENCERRAMENTO: [],
              SECOES_EXPEDIENTE: [],
              SECOES_INVERSAO_PAUTA: [],
            },
            abertura: {
              valor: 'Texto de abertura atualizado',
              titulo: 'Abertura',
              isVisivel: true,
              uuid: '123-ghi',
            },
            uuid: 'roteiro-123-updated',
            version: 1.1,
            tipoCancelamento: '',
          },
          reuniaoSelecionada: {codigo: '456'},
        },
      };

      axiosModule.default.get.mockResolvedValue(roteiroResponse);

      const {obterRoteiroParaEdicao, processandoObterRoteiro} =
        useRoteiroManagement(codRoteiroPresidente);

      // Act
      obterRoteiroParaEdicao();
      expect(processandoObterRoteiro.value).toBe(true);

      await flushPromises();

      // Assert
      expect(axiosModule.default.get).toHaveBeenCalledWith(
        `/v1/roteiros/${codRoteiroPresidente}`
      );
      expect(mockRoteiroStore.atualizarRoteiro).toHaveBeenCalledWith(
        roteiroResponse.data
      );

      expect(processandoObterRoteiro.value).toBe(false);
    });

    it('deve mostrar erro quando a requisição falha', async () => {
      // Arrange
      const codRoteiroPresidente = '123';
      const errorResponse = new Error('Falha na requisição');

      axiosModule.default.get.mockRejectedValue(errorResponse);

      const {obterRoteiroParaEdicao, processandoObterRoteiro} =
        useRoteiroManagement(codRoteiroPresidente);

      vi.spyOn(axiosModule, 'tratarErroPadrao').mockReturnValue(
        'Erro tratado: Falha na requisição'
      );

      // Act
      obterRoteiroParaEdicao();
      expect(processandoObterRoteiro.value).toBe(true);

      await flushPromises();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(
        'Erro tratado: Falha na requisição'
      );
      expect(processandoObterRoteiro.value).toBe(false);
    });
  });

  describe('salvar', () => {
    it('deve salvar o roteiro e mostrar mensagem de sucesso quando showMessage é true', async () => {
      // Arrange
      mockRoteiroStore.salvarRoteiro.mockResolvedValue('456');
      const resolveMock = vi.fn();
      const {salvar, processandoMenuLateral} = useRoteiroManagement();

      // Act
      salvar(true, resolveMock);
      expect(processandoMenuLateral.value).toBe(true);

      await flushPromises();

      // Assert
      expect(mockRoteiroStore.salvarRoteiro).toHaveBeenCalled();
      expect(toast.showSuccess).toHaveBeenCalledWith(
        'Roteiro salvo com sucesso'
      );
      expect(router.push).toHaveBeenCalledWith('/456');
      expect(resolveMock).toHaveBeenCalled();
      expect(processandoMenuLateral.value).toBe(false);
    });

    it('não deve mostrar mensagem de sucesso quando showMessage é false', async () => {
      // Arrange
      mockRoteiroStore.salvarRoteiro.mockResolvedValue('456');
      const {salvar, processandoMenuLateral} = useRoteiroManagement();

      // Act
      salvar(false);
      expect(processandoMenuLateral.value).toBe(true);

      await flushPromises();

      // Assert
      expect(mockRoteiroStore.salvarRoteiro).toHaveBeenCalled();
      expect(toast.showSuccess).not.toHaveBeenCalled();
      expect(router.push).toHaveBeenCalledWith('/456');
      expect(processandoMenuLateral.value).toBe(false);
    });

    it('não deve chamar o callback resolve quando não fornecido', async () => {
      // Arrange
      mockRoteiroStore.salvarRoteiro.mockResolvedValue('456');
      const {salvar} = useRoteiroManagement();

      // Act
      salvar(false);

      await flushPromises();

      // Assert
      expect(mockRoteiroStore.salvarRoteiro).toHaveBeenCalled();
      // Não podemos realmente testar que o callback não foi chamado, já que ele não existe
      // Mas podemos verificar que não houve erros
    });

    it('deve mostrar erro quando a requisição de salvar falha', async () => {
      // Arrange
      const errorResponse = new Error('Falha ao salvar');
      mockRoteiroStore.salvarRoteiro.mockRejectedValue(errorResponse);

      const {salvar, processandoMenuLateral} = useRoteiroManagement();

      // Act
      vi.spyOn(axiosModule, 'tratarErroPadrao').mockReturnValue(
        'Erro tratado: Falha ao salvar'
      );
      salvar(true);
      expect(processandoMenuLateral.value).toBe(true);

      await flushPromises();

      // Assert
      expect(mockRoteiroStore.salvarRoteiro).toHaveBeenCalled();
      expect(toast.showError).toHaveBeenCalledWith(
        'Erro tratado: Falha ao salvar'
      );
      expect(processandoMenuLateral.value).toBe(false);
    });

    it('não deve redirecionar quando está em modo de edição', async () => {
      // Arrange
      mockRoteiroStore.salvarRoteiro.mockResolvedValue('456');
      const {salvar} = useRoteiroManagement('123'); // Com ID = modo de edição

      // Act
      salvar(true);

      await flushPromises();

      // Assert
      expect(mockRoteiroStore.salvarRoteiro).toHaveBeenCalled();
      expect(router.push).not.toHaveBeenCalled();
      expect(toast.showSuccess).toHaveBeenCalledWith(
        'Roteiro salvo com sucesso'
      );
    });
  });

  describe('obterRoteiroOrgao', () => {
    it('deve obter o roteiro do órgão corretamente', async () => {
      // Arrange
      const codTipoReuniao = 1;
      const roteiroOrgaoResponse = {
        codRoteiroPresidente: null,
        codOrgao: 123,
        roteiro: {
          encerramento: {
            valor: 'Texto de encerramento do órgão',
            titulo: 'Encerramento',
            isVisivel: true,
            uuid: '789-xyz',
          },
          apelido: {
            valor: '',
            titulo: 'Apelido',
            isVisivel: true,
            uuid: '789-uvw',
          },
          ordemDia: [],
          secoesAvulsas: {
            SECOES_ABERTURA: [],
            SECOES_ATAS: [],
            SECOES_ENCERRAMENTO: [],
            SECOES_EXPEDIENTE: [],
            SECOES_INVERSAO_PAUTA: [],
          },
          abertura: {
            valor: 'Abertura do órgão',
            titulo: 'Abertura',
            isVisivel: true,
            uuid: '789-rst',
          },
          uuid: 'roteiro-789',
          version: 1.0,
          tipoCancelamento: '',
        },
      };

      roteiroService.obterRoteiroOrgao.mockResolvedValue(roteiroOrgaoResponse);

      const {obterRoteiroOrgao, processandoObterRoteiro} =
        useRoteiroManagement('123');

      // Act
      await obterRoteiroOrgao(codTipoReuniao);

      // Assert
      expect(processandoObterRoteiro.value).toBe(false);
      expect(roteiroService.obterRoteiroOrgao).toHaveBeenCalledWith(
        123,
        codTipoReuniao
      );

      // Verificar se os dados foram atualizados corretamente
      expect(mockRoteiroStore.atualizarRoteiro).toHaveBeenCalled();

      // O objeto passado para atualizarRoteiro deve ter as propriedades corretas
      const roteiroAtualizado =
        mockRoteiroStore.atualizarRoteiro.mock.calls[0][0];
      expect(roteiroAtualizado.codRoteiroPresidente).toBe('123');
      expect(roteiroAtualizado.roteiro.apelido).toBe(
        roteiroMock.roteiro.apelido
      );
      expect(roteiroAtualizado.roteiro.ordemDia).toBe(
        roteiroMock.roteiro.ordemDia
      );
    });

    it('deve preservar o ID como null quando não está em modo de edição', async () => {
      // Arrange
      const roteiroOrgaoResponse = {
        codRoteiroPresidente: null,
        roteiro: {
          encerramento: {
            valor: 'Texto de encerramento do órgão',
            titulo: 'Encerramento',
            isVisivel: true,
            uuid: '789-xyz',
          },
        },
      };

      roteiroService.obterRoteiroOrgao.mockResolvedValue(roteiroOrgaoResponse);

      const {obterRoteiroOrgao} = useRoteiroManagement(); // Sem ID = novo roteiro

      // Act
      await obterRoteiroOrgao();

      // Assert
      const roteiroAtualizado =
        mockRoteiroStore.atualizarRoteiro.mock.calls[0][0];
      expect(roteiroAtualizado.codRoteiroPresidente).toBeNull();
    });

    it('deve mostrar erro quando a requisição do roteiro do órgão falha', async () => {
      // Arrange
      const errorResponse = new Error('Falha ao obter roteiro do órgão');
      roteiroService.obterRoteiroOrgao.mockRejectedValue(errorResponse);

      const {obterRoteiroOrgao, processandoObterRoteiro} =
        useRoteiroManagement();

      // Act
      vi.spyOn(axiosModule, 'tratarErroPadrao').mockReturnValue(
        'Erro tratado: Falha ao obter roteiro do órgão'
      );
      await obterRoteiroOrgao();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(
        'Erro tratado: Falha ao obter roteiro do órgão'
      );
      expect(processandoObterRoteiro.value).toBe(false);
    });

    it('não deve fazer nada se não houver usuário logado', async () => {
      // Arrange
      mockUsuarioStore.usuarioLogado = null;

      const {obterRoteiroOrgao} = useRoteiroManagement();

      // Act
      await obterRoteiroOrgao();

      // Assert
      expect(roteiroService.obterRoteiroOrgao).not.toHaveBeenCalled();
      expect(mockRoteiroStore.atualizarRoteiro).not.toHaveBeenCalled();
    });

    it('deve chamar obterRoteiroOrgao com codTipoReuniao undefined quando não fornecido', async () => {
      // Arrange
      const roteiroOrgaoResponse = {
        roteiro: {
          encerramento: {valor: 'Texto de encerramento do órgão'},
        },
      };

      roteiroService.obterRoteiroOrgao.mockResolvedValue(roteiroOrgaoResponse);

      const {obterRoteiroOrgao} = useRoteiroManagement();

      // Act
      await obterRoteiroOrgao();

      // Assert
      expect(roteiroService.obterRoteiroOrgao).toHaveBeenCalledWith(
        123,
        undefined
      );
    });

    it('deve preservar o apelido e a ordem do dia do roteiro atual', async () => {
      // Arrange
      const roteiroPrevio = new RoteiroPresidente(null, null, null, null);
      roteiroPrevio.roteiro.apelido = {
        valor: 'Apelido Personalizado',
        titulo: 'Apelido',
        isVisivel: true,
        uuid: 'abc-123',
      };

      const ordemDiaPrevio = [
        {
          titulo: 'Sessão Personalizada',
          letra: 'X',
          subsessao: [
            {
              titulo: 'Subsessão Personalizada',
              proposicoes: [{codProposicao: 999, nomeAutor: 'Autor Teste'}],
            },
          ],
        },
      ];
      roteiroPrevio.roteiro.ordemDia = ordemDiaPrevio;
      mockRoteiroStore.roteiroEmEdicao = roteiroPrevio;

      const roteiroOrgaoResponse = {
        roteiro: {
          encerramento: {valor: 'Texto de encerramento do órgão'},
          apelido: {valor: 'Apelido Padrão'},
          ordemDia: [
            {
              titulo: 'Sessão Padrão',
              letra: 'A',
              subsessao: [],
            },
          ],
        },
      };

      roteiroService.obterRoteiroOrgao.mockResolvedValue(roteiroOrgaoResponse);

      const {obterRoteiroOrgao} = useRoteiroManagement('123');

      // Act
      await obterRoteiroOrgao();

      // Assert
      const roteiroAtualizado =
        mockRoteiroStore.atualizarRoteiro.mock.calls[0][0];
      expect(roteiroAtualizado.roteiro.apelido).toEqual(
        roteiroPrevio.roteiro.apelido
      );
      expect(roteiroAtualizado.roteiro.ordemDia).toEqual(ordemDiaPrevio);
    });
  });

  describe('processandoObterRoteiro e processandoMenuLateral', () => {
    it('processandoObterRoteiro deve inicializar como false', () => {
      const {processandoObterRoteiro} = useRoteiroManagement();
      expect(processandoObterRoteiro.value).toBe(false);
    });

    it('processandoMenuLateral deve inicializar como false', () => {
      const {processandoMenuLateral} = useRoteiroManagement();
      expect(processandoMenuLateral.value).toBe(false);
    });

    it('processandoObterRoteiro deve ser true durante operações async e false após completar', async () => {
      // Arrange
      axiosModule.default.get.mockResolvedValue({
        data: {roteiro: {encerramento: {valor: ''}}},
      });
      const {obterRoteiroParaEdicao, processandoObterRoteiro} =
        useRoteiroManagement('123');

      // Act & Assert - Antes da operação
      expect(processandoObterRoteiro.value).toBe(false);

      // Durante operação
      obterRoteiroParaEdicao();
      expect(processandoObterRoteiro.value).toBe(true);

      // Após operação
      await flushPromises();
      expect(processandoObterRoteiro.value).toBe(false);
    });

    it('processandoMenuLateral deve ser true durante a operação de salvar e false após completar', async () => {
      // Arrange
      mockRoteiroStore.salvarRoteiro.mockResolvedValue('456');
      const {salvar, processandoMenuLateral} = useRoteiroManagement();

      // Act & Assert - Antes da operação
      expect(processandoMenuLateral.value).toBe(false);

      // Durante operação
      salvar(true);
      expect(processandoMenuLateral.value).toBe(true);

      // Após operação
      await flushPromises();
      expect(processandoMenuLateral.value).toBe(false);
    });

    it('processandoMenuLateral deve ser true durante a operação de salvar e false após erro', async () => {
      // Arrange
      mockRoteiroStore.salvarRoteiro.mockRejectedValue(
        new Error('Falha ao salvar')
      );
      const {salvar, processandoMenuLateral} = useRoteiroManagement();

      // Act & Assert - Antes da operação
      expect(processandoMenuLateral.value).toBe(false);

      // Durante operação
      salvar(true);
      expect(processandoMenuLateral.value).toBe(true);

      // Após operação com erro
      await flushPromises();
      expect(processandoMenuLateral.value).toBe(false);
    });

    it('processandoObterRoteiro deve ser true durante obterRoteiroOrgao e false após completar', async () => {
      // Arrange
      roteiroService.obterRoteiroOrgao.mockResolvedValue({
        roteiro: {encerramento: {valor: 'Texto'}},
      });
      const {obterRoteiroOrgao, processandoObterRoteiro} =
        useRoteiroManagement();

      // Act & Assert - Antes da operação
      expect(processandoObterRoteiro.value).toBe(false);

      // Durante operação
      const promise = obterRoteiroOrgao(1);
      expect(processandoObterRoteiro.value).toBe(true);

      // Após operação
      await promise;
      expect(processandoObterRoteiro.value).toBe(false);
    });
  });

  describe('retornos da função useRoteiroManagement', () => {
    it('deve retornar todas as propriedades e métodos esperados', () => {
      // Act
      const result = useRoteiroManagement();

      // Assert
      expect(result).toHaveProperty('processandoObterRoteiro');
      expect(result).toHaveProperty('processandoMenuLateral');
      expect(result).toHaveProperty('isEdicao');
      expect(result).toHaveProperty('obterRoteiroParaEdicao');
      expect(result).toHaveProperty('salvar');
      expect(result).toHaveProperty('obterRoteiroOrgao');

      expect(typeof result.obterRoteiroParaEdicao).toBe('function');
      expect(typeof result.salvar).toBe('function');
      expect(typeof result.obterRoteiroOrgao).toBe('function');
    });
  });
});
