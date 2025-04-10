import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import roteiroService from './roteiroService';
import axios from '@/plugins/axios';
import RoteiroPresidente from '../domain/roteiro';

// Mock axios
vi.mock('@/plugins/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('RoteiroService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('getRoteirosPaginados', () => {
    it('deve retornar roteiros paginados quando a requisição for bem-sucedida', async () => {
      // Arrange
      const mockResponse = {
        data: {
          content: [
            {
              codRoteiroPresidente: '123',
              codigoReuniao: 1,
              codigoOrgao: 10,
              apelido: 'Teste',
              dataCriacao: '2025-04-10T10:00:00',
              tipoCancelamento: '',
              limite: 50,
            },
          ],
          totalElements: 1,
        },
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const params = {
        codOrgaos: [10, 20],
        data: '2025-04-10',
        apelido: 'Teste',
        fromComissoesTemporarias: false,
        limit: 10,
        offset: 0,
        sort: 'dataCriacao',
        direction: 'desc' as 'asc' | 'desc',
      };

      // Act
      const result = await roteiroService.getRoteirosPaginados(params);

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/v1/roteiros', {
        params: {
          codOrgaos: '10,20',
          datRoteiro: '2025-04-10',
          apelido: 'Teste',
          fromComissoesTemporarias: false,
          limit: 10,
          pagina: 0,
          sort: 'dataCriacao',
          direction: 'desc',
        },
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('deve lidar com parâmetros sort e direction nulos', async () => {
      // Arrange
      const mockResponse = {
        data: {
          content: [],
          totalElements: 0,
        },
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const params = {
        codOrgaos: [10],
        data: '2025-04-10',
        apelido: '',
        fromComissoesTemporarias: true,
        limit: 20,
        offset: 40,
        sort: null,
        direction: null,
      };

      // Act
      const result = await roteiroService.getRoteirosPaginados(params);

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/v1/roteiros', {
        params: {
          codOrgaos: '10',
          datRoteiro: '2025-04-10',
          apelido: '',
          fromComissoesTemporarias: true,
          limit: 20,
          pagina: 2,
          sort: null,
          direction: null,
        },
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('deve propagar erro quando a requisição falhar', async () => {
      // Arrange
      const errorMessage = 'Erro na requisição';
      vi.mocked(axios.get).mockRejectedValueOnce(new Error(errorMessage));

      const params = {
        codOrgaos: [10],
        data: '2025-04-10',
        apelido: 'Teste',
        fromComissoesTemporarias: false,
        limit: 10,
        offset: 0,
      };

      // Act & Assert
      await expect(roteiroService.getRoteirosPaginados(params)).rejects.toThrow(
        errorMessage
      );
    });
  });

  describe('getRoteirosSalvos', () => {
    it('deve retornar roteiros salvos quando a requisição for bem-sucedida', async () => {
      // Arrange
      const mockResponse = {
        data: [
          {
            codRoteiroPresidente: '123',
            codigoReuniao: 1,
            codigoOrgao: 10,
            apelido: 'Teste',
            dataCriacao: '2025-04-10T10:00:00',
            tipoCancelamento: '',
            limite: 50,
          },
        ],
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const codOrgaos = [10, 20];
      const date = '2025-04-10';
      const apelido = 'Teste';
      const fromComissoesTemporarias = false;
      const limite = 10;

      // Act
      const result = await roteiroService.getRoteirosSalvos(
        codOrgaos,
        date,
        apelido,
        fromComissoesTemporarias,
        limite
      );

      // Assert
      expect(axios.get).toHaveBeenCalledWith(
        '/v1/roteiros?codOrgaos=10%2C20&datRoteiro=2025-04-10&apelido=Teste&fromComissoesTemporarias=false&limite=10'
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('deve tratar o caso sem limite corretamente', async () => {
      // Arrange
      const mockResponse = {
        data: [],
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const codOrgaos = [10];
      const date = '2025-04-10';
      const apelido = '';
      const fromComissoesTemporarias = true;
      const limite = null;

      // Act
      const result = await roteiroService.getRoteirosSalvos(
        codOrgaos,
        date,
        apelido,
        fromComissoesTemporarias,
        limite
      );

      // Assert
      expect(axios.get).toHaveBeenCalledWith(
        '/v1/roteiros?codOrgaos=10&datRoteiro=2025-04-10&apelido=&fromComissoesTemporarias=true'
      );
      expect(result).toEqual(mockResponse.data);
    });

    it('deve retornar array vazio quando status 404 é retornado', async () => {
      // Arrange
      const mockError = {
        response: {
          status: 404,
        },
      };

      vi.mocked(axios.get).mockRejectedValueOnce(mockError);

      const codOrgaos = [10];
      const date = '2025-04-10';
      const apelido = 'Teste';
      const fromComissoesTemporarias = false;
      const limite = 10;

      // Act
      const result = await roteiroService.getRoteirosSalvos(
        codOrgaos,
        date,
        apelido,
        fromComissoesTemporarias,
        limite
      );

      // Assert
      expect(result).toEqual([]);
    });

    it('deve propagar erro quando a requisição falhar com erro diferente de 404', async () => {
      // Arrange
      const mockError = {
        response: {
          status: 500,
        },
        message: 'Erro interno do servidor',
      };

      vi.mocked(axios.get).mockRejectedValueOnce(mockError);

      const codOrgaos = [10];
      const date = '2025-04-10';
      const apelido = 'Teste';
      const fromComissoesTemporarias = false;
      const limite = 10;

      // Act & Assert
      await expect(
        roteiroService.getRoteirosSalvos(
          codOrgaos,
          date,
          apelido,
          fromComissoesTemporarias,
          limite
        )
      ).rejects.toEqual(mockError);
    });
  });

  describe('duplicarRoteiro', () => {
    it('deve duplicar um roteiro com sucesso', async () => {
      // Arrange
      const mockResponse = {
        data: true,
      };

      vi.mocked(axios.post).mockResolvedValueOnce(mockResponse);

      const codRoteiroPresidente = '123';

      // Act
      const result = await roteiroService.duplicarRoteiro(codRoteiroPresidente);

      // Assert
      expect(axios.post).toHaveBeenCalledWith('/v1/roteiros/123/duplicar');
      expect(result).toBe(true);
    });

    it('deve propagar erro quando falhar ao duplicar um roteiro', async () => {
      // Arrange
      const errorMessage = 'Falha ao duplicar roteiro';
      const mockError = new Error(errorMessage);

      vi.mocked(axios.post).mockRejectedValueOnce(mockError);

      const codRoteiroPresidente = '123';

      // Act & Assert
      await expect(
        roteiroService.duplicarRoteiro(codRoteiroPresidente)
      ).rejects.toThrow(errorMessage);
    });
  });

  describe('excluirRoteiro', () => {
    it('deve excluir um roteiro com sucesso', async () => {
      // Arrange
      vi.mocked(axios.delete).mockResolvedValueOnce({});

      const codRoteiroPresidente = '123';

      // Act
      await roteiroService.excluirRoteiro(codRoteiroPresidente);

      // Assert
      expect(axios.delete).toHaveBeenCalledWith('/v1/roteiros/123');
    });

    it('deve propagar erro quando falhar ao excluir um roteiro', async () => {
      // Arrange
      const errorMessage = 'Falha ao excluir roteiro';
      const mockError = new Error(errorMessage);

      vi.mocked(axios.delete).mockRejectedValueOnce(mockError);

      const codRoteiroPresidente = '123';

      // Act & Assert
      await expect(
        roteiroService.excluirRoteiro(codRoteiroPresidente)
      ).rejects.toThrow(errorMessage);
    });
  });

  describe('obterRoteiroOrgao', () => {
    it('deve obter roteiro de um órgão com sucesso sem codTipoReuniao', async () => {
      // Arrange
      const mockRoteiro = new RoteiroPresidente(null, null, null, null);
      const mockResponse = {
        data: mockRoteiro,
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const codOrgao = 10;

      // Act
      const result = await roteiroService.obterRoteiroOrgao(codOrgao);

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/v1/roteiros/orgao/10', {
        params: {
          codTipoReuniao: undefined,
        },
      });
      expect(result).toEqual(mockRoteiro);
    });

    it('deve obter roteiro de um órgão com sucesso com codTipoReuniao', async () => {
      // Arrange
      const mockRoteiro = new RoteiroPresidente(null, null, null, null);
      const mockResponse = {
        data: mockRoteiro,
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const codOrgao = 10;
      const codTipoReuniao = 5;

      // Act
      const result = await roteiroService.obterRoteiroOrgao(
        codOrgao,
        codTipoReuniao
      );

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/v1/roteiros/orgao/10', {
        params: {
          codTipoReuniao: 5,
        },
      });
      expect(result).toEqual(mockRoteiro);
    });

    it('deve tratar explicitamente codTipoReuniao nulo', async () => {
      // Arrange
      const mockRoteiro = new RoteiroPresidente(null, null, null, null);
      const mockResponse = {
        data: mockRoteiro,
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const codOrgao = 10;
      const codTipoReuniao = null;

      // Act
      const result = await roteiroService.obterRoteiroOrgao(
        codOrgao,
        codTipoReuniao
      );

      // Assert
      expect(axios.get).toHaveBeenCalledWith('/v1/roteiros/orgao/10', {
        params: {
          codTipoReuniao: null,
        },
      });
      expect(result).toEqual(mockRoteiro);
    });

    it('deve propagar erro quando falhar ao obter roteiro de um órgão', async () => {
      // Arrange
      const errorMessage = 'Falha ao obter roteiro do órgão';
      const mockError = new Error(errorMessage);

      vi.mocked(axios.get).mockRejectedValueOnce(mockError);

      const codOrgao = 10;

      // Act & Assert
      await expect(roteiroService.obterRoteiroOrgao(codOrgao)).rejects.toThrow(
        errorMessage
      );
    });
  });
});
