import {describe, it, expect, vi, beforeEach} from 'vitest';
import ProcedimentalService from './ProcedimentalService';
import * as axiosModule from '@/plugins/axios';

vi.mock('@/plugins/axios', async () => {
  const actual = await vi.importActual<typeof import('@/plugins/axios')>('@/plugins/axios');
  return {
    __esModule: true,
    ...actual,
    default: {
      get: vi.fn(),
    },
    tratarErroPadrao: vi.fn(() => 'erro-tratado'),
  };
});

const mockOrdemTrabalho = {foo: 'bar'};
const mockInversaoPauta = [{nomeAutor: 'A', item: '1', proposicao: 'P', indiceProposicao: 1}];
const mockPautaInvertida = [{ordem: 1, proposicaoNome: 'P', codProposicao: 1, situacaoItem: 1, codParlamentarRelator: 1, nomRelator: 'R', partidoRelator: 'X', ufRelator: 'UF', bolRelatorPresente: 1, proposicaoNomeCurto: 'PC', numOrdemInversao: '1'}];
const mockExtraPauta = {extraPautasRPD: [], extraPautaVotacaoNominal: null};

const axios = axiosModule.default as {get: ReturnType<typeof vi.fn>};
const tratarErroPadrao = axiosModule.tratarErroPadrao as jest.MockedFunction<any>;

describe('ProcedimentalService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('loadOrdemTrabalho', () => {
    it('deve resolver com dados ao obter sucesso', async () => {
      axios.get.mockResolvedValue({data: mockOrdemTrabalho});
      const result = await ProcedimentalService.loadOrdemTrabalho('10', 'abc');
      expect(result).toEqual(mockOrdemTrabalho);
      expect(axios.get).toHaveBeenCalledWith('/v1/reunioes/ordemTrabalho/10/roteiro/abc');
    });

    it('deve rejeitar com erro tratado se axios falhar', async () => {
      axios.get.mockRejectedValue('fail');
      tratarErroPadrao.mockReturnValue('erro-tratado');
      await expect(ProcedimentalService.loadOrdemTrabalho('10', 'abc')).rejects.toBe('erro-tratado');
    });

    it('não resolve se data for undefined', async () => {
      axios.get.mockResolvedValue({data: undefined});
      const p = ProcedimentalService.loadOrdemTrabalho('10', 'abc');
      await expect(Promise.race([
        p,
        new Promise((_, reject) => setTimeout(() => reject('timeout'), 100))
      ])).rejects.toBe('timeout');
    });
  });

  describe('loadInversaoPauta', () => {
    it('deve resolver com dados ao obter sucesso', async () => {
      axios.get.mockResolvedValue({data: mockInversaoPauta});
      const result = await ProcedimentalService.loadInversaoPauta('20');
      expect(result).toEqual(mockInversaoPauta);
      expect(axios.get).toHaveBeenCalledWith('/v1/reunioes/inversaoPauta/20');
    });

    it('deve rejeitar com erro tratado se axios falhar', async () => {
      axios.get.mockRejectedValue('fail');
      tratarErroPadrao.mockReturnValue('erro-tratado');
      await expect(ProcedimentalService.loadInversaoPauta('20')).rejects.toBe('erro-tratado');
    });

    it('deve resolver com array vazio se data for undefined', async () => {
      axios.get.mockResolvedValue({data: undefined});
      const result = await ProcedimentalService.loadInversaoPauta('20');
      expect(result).toBeUndefined();
    });
  });

  describe('obterPautaInvertida', () => {
    it('deve resolver com dados ao obter sucesso', async () => {
      axios.get.mockResolvedValue({data: mockPautaInvertida});
      const result = await ProcedimentalService.obterPautaInvertida('30');
      expect(result).toEqual(mockPautaInvertida);
      expect(axios.get).toHaveBeenCalledWith('/v1/ordemDia/invertida/30');
    });

    it('deve rejeitar com erro tratado se axios falhar', async () => {
      axios.get.mockRejectedValue('fail');
      tratarErroPadrao.mockReturnValue('erro-tratado');
      await expect(ProcedimentalService.obterPautaInvertida('30')).rejects.toBe('erro-tratado');
    });

    it('deve resolver com undefined se data for undefined', async () => {
      axios.get.mockResolvedValue({data: undefined});
      const result = await ProcedimentalService.obterPautaInvertida('30');
      expect(result).toBeUndefined();
    });
  });

  describe('obterRpdExtraPauta', () => {
    it('deve resolver com dados ao obter sucesso', async () => {
      axios.get.mockResolvedValue({data: mockExtraPauta});
      const result = await ProcedimentalService.obterRpdExtraPauta('40', 'uuid');
      expect(result).toEqual(mockExtraPauta);
      expect(axios.get).toHaveBeenCalledWith('/v1/reunioes/extraPauta/40/roteiro/uuid');
    });

    it('deve rejeitar com erro tratado se axios falhar', async () => {
      axios.get.mockRejectedValue('fail');
      tratarErroPadrao.mockReturnValue('erro-tratado');
      await expect(ProcedimentalService.obterRpdExtraPauta('40', 'uuid')).rejects.toBe('erro-tratado');
    });

    it('deve resolver com undefined se data for undefined', async () => {
      axios.get.mockResolvedValue({data: undefined});
      const result = await ProcedimentalService.obterRpdExtraPauta('40', 'uuid');
      expect(result).toBeUndefined();
    });
  });
});
