import {flushPromises} from '@vue/test-utils';
import {useProcedimentaisComissao} from './UseProcedimentaisComissao';
import {useCustomToast} from '@/utils/messageToast';
import ProcedimentalService from '@/views/ordemDia/services/ProcedimentalService';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import {describe, it, expect, beforeEach, vi, afterEach} from 'vitest';
import {
  InversaoPautaDTO,
  ExtraPautaResponseDTO,
  ProposicaoInvertidaDTO,
} from '@/views/ordemDia/services/ProcedimentalService';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {OrdemTrabalhoDTO} from '@/views/roteiro/domain/roteiro';

// Mock de dependências externas
vi.mock('@/utils/messageToast', () => ({
  useCustomToast: vi.fn(() => ({
    showSuccess: vi.fn(),
    showError: vi.fn(),
  })),
}));

vi.mock('@/views/ordemDia/services/ProcedimentalService', () => ({
  default: {
    loadOrdemTrabalho: vi.fn(),
    loadInversaoPauta: vi.fn(),
    obterPautaInvertida: vi.fn(),
    obterRpdExtraPauta: vi.fn(),
  },
}));

describe('UseProcedimentaisComissao', () => {
  let toast;
  let roteiroMock;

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
    roteiroMock.reuniaoSelecionada = {value: '456', label: 'Reunião Teste'};
    roteiroMock.roteiro.uuid = 'roteiro-uuid-123';

    // Mock dos métodos do roteiro
    roteiroMock.setOrdemTrabalho = vi.fn();
    roteiroMock.setTextoInversaoPauta = vi.fn();
    roteiroMock.inverterPauta = vi.fn();
    roteiroMock.setExtraPauta = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('obterProcedimentaisComissoes', () => {
    it('deve chamar todos os métodos de carregamento de procedimentais', async () => {
      // Arrange
      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue({});
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({
        extraPautasRPD: [],
        extraPautaVotacaoNominal: null,
      });

      const {obterProcedimentaisComissoes} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(ProcedimentalService.loadOrdemTrabalho).toHaveBeenCalledWith(
        '456',
        'roteiro-uuid-123'
      );
      expect(ProcedimentalService.loadInversaoPauta).toHaveBeenCalledWith(
        '456'
      );
      expect(ProcedimentalService.obterPautaInvertida).toHaveBeenCalledWith(
        '456'
      );
      expect(ProcedimentalService.obterRpdExtraPauta).toHaveBeenCalledWith(
        '456',
        'roteiro-uuid-123'
      );
    });

    it('deve mostrar erro quando loadOrdemTrabalho falha', async () => {
      // Arrange
      const errorMessage = 'Erro ao carregar ordem de trabalho';
      ProcedimentalService.loadOrdemTrabalho.mockRejectedValue(errorMessage);
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({});

      const {obterProcedimentaisComissoes, processandoInversaoOrdemTrabalho} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(errorMessage);
      expect(processandoInversaoOrdemTrabalho.value).toBe(false);
    });

    it('deve mostrar erro quando loadInversaoPauta falha', async () => {
      // Arrange
      const errorMessage = 'Erro ao carregar inversão de pauta';
      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue({});
      ProcedimentalService.loadInversaoPauta.mockRejectedValue(errorMessage);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({});

      const {obterProcedimentaisComissoes, processandoInversaoPauta} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(errorMessage);
      expect(processandoInversaoPauta.value).toBe(false);
    });

    it('deve mostrar erro quando loadExtraPauta falha', async () => {
      // Arrange
      const errorMessage = 'Erro ao carregar extra pauta';
      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue({});
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);
      ProcedimentalService.obterRpdExtraPauta.mockRejectedValue(errorMessage);

      const {obterProcedimentaisComissoes, processandoExtraPauta} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(errorMessage);
      expect(processandoExtraPauta.value).toBe(false);
    });

    it('deve continuar a execução mesmo se algum dos métodos falhar', async () => {
      // Arrange
      ProcedimentalService.loadOrdemTrabalho.mockRejectedValue(
        'Erro ordem trabalho'
      );
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({
        extraPautasRPD: [],
        extraPautaVotacaoNominal: null,
      });

      const {obterProcedimentaisComissoes} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert - outros métodos são chamados mesmo com falha em um deles
      expect(ProcedimentalService.loadInversaoPauta).toHaveBeenCalled();
      expect(ProcedimentalService.obterPautaInvertida).toHaveBeenCalled();
      expect(ProcedimentalService.obterRpdExtraPauta).toHaveBeenCalled();
      expect(toast.showError).toHaveBeenCalledWith('Erro ordem trabalho');
    });
  });

  describe('loadOrdemTrabalho', () => {
    it('deve atualizar ordem de trabalho com sucesso', async () => {
      // Arrange
      const ordemTrabalhoMock: OrdemTrabalhoDTO = {
        autoresOrdemTrabalho: ['Deputado A', 'Deputado B'],
        ordemTrabalhoNominal: {
          uuid: 'uuid-ordem-nominal',
          anuncio: {
            uuid: 'anuncio-uuid',
            valor: 'Anúncio',
            isVisivel: true,
            titulo: 'Anúncio',
          },
          encaminhamento: {
            uuid: 'encaminhamento-uuid',
            valor: 'Encaminhamento',
            isVisivel: true,
            titulo: 'Encaminhamento',
          },
          orientacaoBancada: {
            uuid: 'orientacao-uuid',
            valor: 'Orientação',
            isVisivel: true,
            titulo: 'Orientação',
          },
          votacao: {
            uuid: 'votacao-uuid',
            valor: 'Votação',
            isVisivel: true,
            titulo: 'Votação',
          },
          oradores: [],
          isVisivel: true,
          titulo: 'Ordem trabalho nominal',
          autores: ['Deputado A'],
          tipo: TipoProcedimental.ALTERACAO_ORDEM_TRABALHO,
        },
      };

      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue(
        ordemTrabalhoMock
      );

      const {obterProcedimentaisComissoes, processandoInversaoOrdemTrabalho} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(processandoInversaoOrdemTrabalho.value).toBe(false);
      expect(ProcedimentalService.loadOrdemTrabalho).toHaveBeenCalledWith(
        '456',
        'roteiro-uuid-123'
      );
      expect(roteiroMock.setOrdemTrabalho).toHaveBeenCalledWith(
        ordemTrabalhoMock
      );
    });

    it('deve manipular o caso em que reuniãoSelecionada ou roteiro.uuid é undefined', async () => {
      // Arrange
      roteiroMock.reuniaoSelecionada = null;
      roteiroMock.roteiro.uuid = undefined;

      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue({});

      const {obterProcedimentaisComissoes} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(ProcedimentalService.loadOrdemTrabalho).toHaveBeenCalledWith(
        '',
        ''
      );
    });

    it('deve atualizar o estado processandoInversaoOrdemTrabalho corretamente', async () => {
      // Arrange
      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue({});

      const {obterProcedimentaisComissoes, processandoInversaoOrdemTrabalho} =
        useProcedimentaisComissao(roteiroMock);

      // Assert - antes da execução
      expect(processandoInversaoOrdemTrabalho.value).toBe(false);

      // Act - inicia execução
      const promise = obterProcedimentaisComissoes();

      // Assert - durante execução
      expect(processandoInversaoOrdemTrabalho.value).toBe(true);

      await promise;
      await flushPromises();

      // Assert - após execução
      expect(processandoInversaoOrdemTrabalho.value).toBe(false);
    });
  });

  describe('loadInversaoPauta', () => {
    it('deve carregar inversão de pauta e pauta invertida com sucesso', async () => {
      // Arrange
      const inversoesDePautaMock: InversaoPautaDTO[] = [
        {
          nomeAutor: 'Deputado A',
          item: '1',
          proposicao: 'PL 123/2025',
          indiceProposicao: 1,
        },
        {
          nomeAutor: 'Deputado B',
          item: '2',
          proposicao: 'PL 456/2025',
          indiceProposicao: 2,
        },
      ];

      const pautaInvertidaMock: ProposicaoInvertidaDTO[] = [
        {
          ordem: 1,
          proposicaoNome: 'PL 123/2025',
          codProposicao: 123,
          situacaoItem: 1,
          codParlamentarRelator: 1001,
          nomRelator: 'Relator A',
          partidoRelator: 'Partido X',
          ufRelator: 'UF',
          bolRelatorPresente: 1,
          proposicaoNomeCurto: 'PL 123',
          numOrdemInversao: '1',
        },
      ];

      ProcedimentalService.loadInversaoPauta.mockResolvedValue(
        inversoesDePautaMock
      );
      ProcedimentalService.obterPautaInvertida.mockResolvedValue(
        pautaInvertidaMock
      );

      const {obterProcedimentaisComissoes, processandoInversaoPauta} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(processandoInversaoPauta.value).toBe(false);
      expect(ProcedimentalService.loadInversaoPauta).toHaveBeenCalledWith(
        '456'
      );
      expect(ProcedimentalService.obterPautaInvertida).toHaveBeenCalledWith(
        '456'
      );
      expect(roteiroMock.setTextoInversaoPauta).toHaveBeenCalledWith(
        inversoesDePautaMock
      );
      expect(roteiroMock.inverterPauta).toHaveBeenCalledWith(
        pautaInvertidaMock
      );
    });

    it('deve atualizar o estado processandoInversaoPauta corretamente', async () => {
      // Arrange
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);

      const {obterProcedimentaisComissoes, processandoInversaoPauta} =
        useProcedimentaisComissao(roteiroMock);

      // Assert - antes da execução
      expect(processandoInversaoPauta.value).toBe(false);

      // Act - inicia execução
      const promise = obterProcedimentaisComissoes();

      // Assert - durante execução
      expect(processandoInversaoPauta.value).toBe(true);

      await promise;
      await flushPromises();

      // Assert - após execução
      expect(processandoInversaoPauta.value).toBe(false);
    });

    it('deve lidar com falha em loadInversaoPauta mas continuar com obterPautaInvertida', async () => {
      // Arrange
      const errorMessage = 'Erro ao carregar inversão de pauta';
      ProcedimentalService.loadInversaoPauta.mockRejectedValue(errorMessage);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);

      const {obterProcedimentaisComissoes} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(errorMessage);
      expect(ProcedimentalService.obterPautaInvertida).toHaveBeenCalled();
    });

    it('deve lidar com falha em obterPautaInvertida mas continuar a execução', async () => {
      // Arrange
      const errorMessage = 'Erro ao obter pauta invertida';
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockRejectedValue(errorMessage);
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({});

      const {obterProcedimentaisComissoes} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(toast.showError).toHaveBeenCalledWith(errorMessage);
      expect(ProcedimentalService.obterRpdExtraPauta).toHaveBeenCalled();
    });
  });

  describe('loadExtraPauta', () => {
    it('deve carregar extra pauta com sucesso', async () => {
      // Arrange
      const extraPautaMock: ExtraPautaResponseDTO = {
        extraPautasRPD: [
          {
            autor: 'Deputado A',
            descricao: 'RPD 123/2025',
            descricaoFormatada: '<b>RPD 123/2025</b> - Deputado A',
          },
          {
            autor: 'Deputado B',
            descricao: 'RPD 456/2025',
            descricaoFormatada: '<b>RPD 456/2025</b> - Deputado B',
          },
        ],
        extraPautaVotacaoNominal: {
          uuid: 'extra-pauta-nominal-uuid',
          anuncio: {
            uuid: 'anuncio-uuid',
            valor: 'Anúncio',
            isVisivel: true,
            titulo: 'Anúncio',
          },
          encaminhamento: {
            uuid: 'encaminhamento-uuid',
            valor: 'Encaminhamento',
            isVisivel: true,
            titulo: 'Encaminhamento',
          },
          orientacaoBancada: {
            uuid: 'orientacao-uuid',
            valor: 'Orientação',
            isVisivel: true,
            titulo: 'Orientação',
          },
          votacao: {
            uuid: 'votacao-uuid',
            valor: 'Votação',
            isVisivel: true,
            titulo: 'Votação',
          },
          oradores: [],
          isVisivel: true,
          titulo: 'Extra pauta nominal',
          autores: ['Deputado A', 'Deputado B'],
          tipo: 'EXTRA PAUTA',
        },
      };

      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue(extraPautaMock);

      const {obterProcedimentaisComissoes, processandoExtraPauta} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert
      expect(processandoExtraPauta.value).toBe(false);
      expect(ProcedimentalService.obterRpdExtraPauta).toHaveBeenCalledWith(
        '456',
        'roteiro-uuid-123'
      );
      expect(roteiroMock.setExtraPauta).toHaveBeenCalledWith(extraPautaMock);
    });

    it('deve atualizar o estado processandoExtraPauta corretamente', async () => {
      // Arrange
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({
        extraPautasRPD: [],
        extraPautaVotacaoNominal: null,
      });

      const {obterProcedimentaisComissoes, processandoExtraPauta} =
        useProcedimentaisComissao(roteiroMock);

      // Assert - antes da execução
      expect(processandoExtraPauta.value).toBe(false);

      // Act - inicia execução
      const promise = obterProcedimentaisComissoes();

      // Assert - durante execução
      expect(processandoExtraPauta.value).toBe(true);

      await promise;
      await flushPromises();

      // Assert - após execução
      expect(processandoExtraPauta.value).toBe(false);
    });
  });

  describe('retornos da função useProcedimentaisComissao', () => {
    it('deve retornar todas as propriedades e métodos esperados', () => {
      // Act
      const result = useProcedimentaisComissao(roteiroMock);

      // Assert
      expect(result).toHaveProperty('processandoInversaoPauta');
      expect(result).toHaveProperty('processandoInversaoOrdemTrabalho');
      expect(result).toHaveProperty('processandoExtraPauta');
      expect(result).toHaveProperty('obterProcedimentaisComissoes');

      expect(typeof result.obterProcedimentaisComissoes).toBe('function');
    });

    it('deve inicializar todos os estados de processamento como false', () => {
      // Act
      const {
        processandoInversaoPauta,
        processandoInversaoOrdemTrabalho,
        processandoExtraPauta,
      } = useProcedimentaisComissao(roteiroMock);

      // Assert
      expect(processandoInversaoPauta.value).toBe(false);
      expect(processandoInversaoOrdemTrabalho.value).toBe(false);
      expect(processandoExtraPauta.value).toBe(false);
    });

    it('deve permitir múltiplas chamadas a obterProcedimentaisComissoes', async () => {
      // Arrange
      ProcedimentalService.loadOrdemTrabalho.mockResolvedValue({});
      ProcedimentalService.loadInversaoPauta.mockResolvedValue([]);
      ProcedimentalService.obterPautaInvertida.mockResolvedValue([]);
      ProcedimentalService.obterRpdExtraPauta.mockResolvedValue({
        extraPautasRPD: [],
        extraPautaVotacaoNominal: null,
      });

      const {obterProcedimentaisComissoes} =
        useProcedimentaisComissao(roteiroMock);

      // Act
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Chamada adicional
      await obterProcedimentaisComissoes();
      await flushPromises();

      // Assert - todas as funções foram chamadas duas vezes
      expect(ProcedimentalService.loadOrdemTrabalho).toHaveBeenCalledTimes(2);
      expect(ProcedimentalService.loadInversaoPauta).toHaveBeenCalledTimes(2);
      expect(ProcedimentalService.obterPautaInvertida).toHaveBeenCalledTimes(2);
      expect(ProcedimentalService.obterRpdExtraPauta).toHaveBeenCalledTimes(2);
    });
  });
});
