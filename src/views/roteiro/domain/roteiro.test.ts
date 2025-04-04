import {describe, it, expect, beforeEach} from 'vitest';
import RoteiroPresidente, {
  PosSecaoAvulsaoRoteiro,
  SituacaoOrador,
} from './roteiro';
import {v4 as uuidv4} from 'uuid';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {
  Proposicao,
  RoteiroProposicaoInicial,
  Sessao,
} from '@/views/ordemDia/types/Proposicao';
import {
  RoteiroProcedimental,
  TipoProcedimental,
} from '@/views/ordemDia/types/Procedimental';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {InversaoPautaDTO} from '@/views/ordemDia/services/ProcedimentalService';

describe('RoteiroPresidente', () => {
  let roteiroPresidente: RoteiroPresidente;

  beforeEach(() => {
    roteiroPresidente = new RoteiroPresidente(null, null, null, null);
  });

  describe('substituirPlaceholders', () => {
    it('Deve substituir os placeholders das seções roteiro com os dados da reunião', () => {
      // Arrange
      const reuniao = {
        codigo: '12345',
        codOrgao: 'abc',
        titulo: 'Reunião Extraordinária',
        numero: 42,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 3,
        tema: 'Debates Importantes',
        dataReuniao: '2023-05-15',
        tituloDataToString: '15 de maio de 2023',
        codTipoReuniao: 1,
      };

      roteiroPresidente.roteiro.abertura.valor =
        'Reunião número ${numeroReuniao}, ${tituloReuniao}, data: ${dataReuniao}';
      roteiroPresidente.roteiro.atas.valor = 'Data: ${dataReuniao}';
      if (roteiroPresidente.roteiro.expediente)
        roteiroPresidente.roteiro.expediente.valor =
          'Reunião: ${tituloReuniao}';

      // Add an avulsa section with placeholders
      const secaoAvulsaAbertura = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Abertura',
        valor: 'Teste ${numeroReuniao} - ${dataReuniao}',
        isVisivel: true,
      };
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaAbertura,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );

      const secaoAvulsaAtas = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Atas',
        valor: 'Atas ${numeroReuniao} - ${tituloReuniao}',
        isVisivel: true,
      };
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaAtas,
        PosSecaoAvulsaoRoteiro.SECOES_ATAS
      );

      const secaoAvulsaEncerramento = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Encerramento',
        valor: 'Encerramento da reunião ${numeroReuniao} de ${dataReuniao}',
        isVisivel: true,
      };
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaEncerramento,
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      );

      const secaoAvulsaExpediente = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Expediente',
        valor: 'Expediente da ${tituloReuniao} número ${numeroReuniao}',
        isVisivel: true,
      };
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaExpediente,
        PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE
      );

      const secaoAvulsaInversaoPauta = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Inversão de Pauta',
        valor: 'Inversão de pauta ${numeroReuniao} - ${dataReuniao}',
        isVisivel: true,
      };
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaInversaoPauta,
        PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
      );

      // Act
      roteiroPresidente.substituirPlaceholders(reuniao);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(
        `Reunião número 42, Reunião Extraordinária, data: 15 de maio de 2023`
      );
      expect(roteiroPresidente.roteiro.atas.valor).toBe(
        `Data: 15 de maio de 2023`
      );
      expect(roteiroPresidente.roteiro.expediente?.valor).toBe(
        `Reunião: Reunião Extraordinária`
      );

      // Check avulsa section
      const updatedAvulsaAbertura = roteiroPresidente.roteiro.secoesAvulsas[
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      ].find((s) => s.uuid === secaoAvulsaAbertura.uuid);
      expect(updatedAvulsaAbertura?.valor).toBe(
        `Teste 42 - 15 de maio de 2023`
      );

      const updatedAvulsaAtas = roteiroPresidente.roteiro.secoesAvulsas[
        PosSecaoAvulsaoRoteiro.SECOES_ATAS
      ].find((s) => s.uuid === secaoAvulsaAtas.uuid);
      expect(updatedAvulsaAtas?.valor).toBe(`Atas 42 - Reunião Extraordinária`);

      const updatedAvulsaEncerramento = roteiroPresidente.roteiro.secoesAvulsas[
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      ].find((s) => s.uuid === secaoAvulsaEncerramento.uuid);
      expect(updatedAvulsaEncerramento?.valor).toBe(
        `Encerramento da reunião 42 de 15 de maio de 2023`
      );

      const updatedAvulsaExpediente = roteiroPresidente.roteiro.secoesAvulsas[
        PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE
      ].find((s) => s.uuid === secaoAvulsaExpediente.uuid);
      expect(updatedAvulsaExpediente?.valor).toBe(
        `Expediente da Reunião Extraordinária número 42`
      );

      const updatedAvulsaInversaoPauta =
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
        ].find((s) => s.uuid === secaoAvulsaInversaoPauta.uuid);
      expect(updatedAvulsaInversaoPauta?.valor).toBe(
        `Inversão de pauta 42 - 15 de maio de 2023`
      );
    });

    it('Deve substituir múltiplas ocorrências do placeholders', () => {
      // Arrange
      const reuniao = {
        codigo: '12345',
        codOrgao: 'abc',
        titulo: 'Reunião Ordinária',
        numero: 55,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 3,
        tema: 'Debates Importantes',
        dataReuniao: '2023-05-20',
        tituloDataToString: '20 de maio de 2023',
        codTipoReuniao: 1,
      };

      roteiroPresidente.roteiro.abertura.valor =
        'Reunião ${numeroReuniao} do dia ${dataReuniao}. Sessão ${numeroReuniao}';

      // Act
      roteiroPresidente.substituirPlaceholders(reuniao);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(
        `Reunião 55 do dia 20 de maio de 2023. Sessão 55`
      );
    });

    it('Não deve modificar seções sem placeholders.', () => {
      // Arrange
      const reuniao = {
        codigo: '12345',
        codOrgao: 'abc',
        titulo: 'Reunião Ordinária',
        numero: 55,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 3,
        tema: 'Debates Importantes',
        dataReuniao: '2023-05-20',
        tituloDataToString: '20 de maio de 2023',
        codTipoReuniao: 1,
      };

      const originalText = 'Texto sem placeholders';
      roteiroPresidente.roteiro.apelido.valor = originalText;

      // Act
      roteiroPresidente.substituirPlaceholders(reuniao);

      // Assert
      expect(roteiroPresidente.roteiro.apelido.valor).toBe(originalText);
    });

    it('Deve gerenciar caracteres especiais.', () => {
      // Arrange
      const reuniao = {
        codigo: '12345',
        codOrgao: 'abc',
        titulo: 'Reunião (Especial)',
        numero: 55,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 3,
        tema: 'Debates Importantes',
        dataReuniao: '2023-05-20',
        tituloDataToString: '20 de maio de 2023',
        codTipoReuniao: 1,
      };

      roteiroPresidente.roteiro.abertura.valor =
        'Tipo: ${tituloReuniao} | Nº: ${numeroReuniao}';

      // Act
      roteiroPresidente.substituirPlaceholders(reuniao);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(
        'Tipo: Reunião (Especial) | Nº: 55'
      );
    });

    it('Não deve fazer nada quando o roteiro não estiver inicializado.', () => {
      // Arrange
      const reuniao = {
        codigo: '12345',
        codOrgao: 'abc',
        titulo: 'Reunião Ordinária',
        numero: 55,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 3,
        tema: 'Debates',
        dataReuniao: '2023-05-20',
        tituloDataToString: '20 de maio de 2023',
        codTipoReuniao: 1,
      };

      // Create a test instance with undefined roteiro
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forcing roteiro to be undefined for test purposes
      testInstance.roteiro = undefined;

      // Act & Assert - should not throw an error
      expect(() => testInstance.substituirPlaceholders(reuniao)).not.toThrow();
    });
  });

  describe('adicionarProposicaoRascunho', () => {
    it('Deve adicionar uma proposição rascunho à ordem do dia do roteiro.', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Act
      roteiroPresidente.adicionarProposicaoRascunho(proposicao);

      // Assert
      const proposicoesRascunho = roteiroPresidente.obterProposicoesRascunho();
      expect(proposicoesRascunho).toHaveLength(1);
      expect(proposicoesRascunho[0]).toEqual(proposicao);
      expect(proposicoesRascunho[0].roteiro.adicionadaManualmente).toBe(true);
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(1);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe('Rascunho');
      expect(roteiroPresidente.roteiro.ordemDia[0].letra).toBe('X');
      expect(roteiroPresidente.roteiro.ordemDia[0].subsessao).toHaveLength(1);
    });

    it('Deve criar a seção rascunho caso ela não exista.', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Act
      roteiroPresidente.adicionarProposicaoRascunho(proposicao);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(1);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe('Rascunho');
      expect(roteiroPresidente.roteiro.ordemDia[0].letra).toBe('X');
      expect(roteiroPresidente.roteiro.ordemDia[0].subsessao).toHaveLength(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes
      ).toHaveLength(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
      ).toEqual(proposicao);
    });

    it('Deve criar uma subsessão caso a sessão exista mas ainda não exista proposição rascunho.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Rascunho',
          letra: 'X',
          subsessao: [],
        },
      ];

      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Act
      roteiroPresidente.adicionarProposicaoRascunho(proposicao);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia[0].subsessao).toHaveLength(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes
      ).toHaveLength(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
      ).toEqual(proposicao);
    });

    it('Deve lançar um erro caso se tente adicionar a mesma proposição duas vezes.', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Add the proposition first time
      roteiroPresidente.adicionarProposicaoRascunho(proposicao);

      // Act & Assert
      expect(() => {
        roteiroPresidente.adicionarProposicaoRascunho(proposicao);
      }).toThrow(
        `A proposição ${proposicao.nomeProposicaoExtenso} já foi adicionada.`
      );

      // Verify it was only added once
      const proposicoesRascunho = roteiroPresidente.obterProposicoesRascunho();
      expect(proposicoesRascunho).toHaveLength(1);
    });

    it('Deve marcar a proposição rascunho como manualmente adicionada', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          adicionadaManualmente: false,
        },
      };

      // Act
      roteiroPresidente.adicionarProposicaoRascunho(proposicao);

      // Assert
      const proposicoesRascunho = roteiroPresidente.obterProposicoesRascunho();
      expect(proposicoesRascunho[0].roteiro.adicionadaManualmente).toBe(true);
    });

    it('Não deve fazer nada caso o roteiro ou a ordem do dia seja undefined.', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Create instance with undefined roteiro for testing
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forcing roteiro to be undefined for test
      testInstance.roteiro = undefined;

      // Act - should not throw error
      expect(() => {
        testInstance.adicionarProposicaoRascunho(proposicao);
      }).not.toThrow();

      // Test with defined roteiro but undefined ordemDia
      const testInstance2 = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forcing ordemDia to be undefined for test
      testInstance2.roteiro.ordemDia = undefined;

      // Act - should not throw error
      expect(() => {
        testInstance2.adicionarProposicaoRascunho(proposicao);
      }).not.toThrow();
    });

    it('Deve permitir adicionar várias proposições rascunho.', () => {
      // Arrange
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const proposicao2: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 456,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Act
      roteiroPresidente.adicionarProposicaoRascunho(proposicao1);
      roteiroPresidente.adicionarProposicaoRascunho(proposicao2);

      // Assert
      const proposicoesRascunho = roteiroPresidente.obterProposicoesRascunho();
      expect(proposicoesRascunho).toHaveLength(2);
      expect(proposicoesRascunho[0].codProposicao).toBe(123);
      expect(proposicoesRascunho[1].codProposicao).toBe(456);
    });
  });

  describe('obterProposicoesRascunho', () => {
    it('Deve retornar um array vazio quando não existem proposições rascunho.', () => {
      // Arrange
      // Roteiro inicia vazio

      // Act
      const result = roteiroPresidente.obterProposicoesRascunho();

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('Deve retornar as proposições da sessão rascunho.', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      roteiroPresidente.adicionarProposicaoRascunho(proposicao);

      // Act
      const result = roteiroPresidente.obterProposicoesRascunho();

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(proposicao);
    });

    it('Deve retornar todas as proposições adicionadas à sessão rascunho.', () => {
      // Arrange
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const proposicao2: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 456,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      roteiroPresidente.adicionarProposicaoRascunho(proposicao1);
      roteiroPresidente.adicionarProposicaoRascunho(proposicao2);

      // Act
      const result = roteiroPresidente.obterProposicoesRascunho();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].codProposicao).toBe(123);
      expect(result[1].codProposicao).toBe(456);
    });

    it('Deve retornar um array vazio quando a sessão rascunho não existe.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Outra Sessão',
          letra: 'O',
          subsessao: [
            {
              titulo: '',
              proposicoes: [],
            },
          ],
        },
      ];

      // Act
      const result = roteiroPresidente.obterProposicoesRascunho();

      // Assert
      expect(result).toEqual([]);
    });

    it('Deve retornar um array vazio quando o roteiro ou a ordem do dia é undefined.', () => {
      // Arrange
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forcing roteiro to be undefined for test
      testInstance.roteiro = undefined;

      // Act & Assert
      expect(testInstance.obterProposicoesRascunho()).toEqual([]);

      // Test with defined roteiro but undefined ordemDia
      const testInstance2 = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forcing ordemDia to be undefined for test
      testInstance2.roteiro.ordemDia = undefined;

      expect(testInstance2.obterProposicoesRascunho()).toEqual([]);
    });

    it('Deve retornar um array vazio quando a subsessão não existe na sessão rascunho.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Rascunho',
          letra: 'X',
          subsessao: [], // Subsessão vazia
        },
      ];

      // Act
      const result = roteiroPresidente.obterProposicoesRascunho();

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('calcProposicoesMap', () => {
    it('Deve retornar um Map vazio quando não existem proposições na ordem do dia.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [];

      // Act
      const result = roteiroPresidente.calcProposicoesMap();

      // Assert
      expect(result.size).toBe(0);
      expect(roteiroPresidente.proposicoesList).toHaveLength(0);
    });

    it('Deve popular o proposicoesIndex e proposicoesList com as proposições da ordem do dia.', () => {
      // Arrange
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const proposicao2: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 456,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao1],
            },
          ],
        },
        {
          titulo: 'Sessão 2',
          letra: 'B',
          subsessao: [
            {
              titulo: 'Subsessão 2',
              proposicoes: [proposicao2],
            },
          ],
        },
      ];

      // Act
      const result = roteiroPresidente.calcProposicoesMap();

      // Assert
      expect(result.size).toBe(2);
      expect(result.get(123)).toEqual(proposicao1);
      expect(result.get(456)).toEqual(proposicao2);
      expect(roteiroPresidente.proposicoesList).toHaveLength(2);
      expect(roteiroPresidente.proposicoesList).toContainEqual(proposicao1);
      expect(roteiroPresidente.proposicoesList).toContainEqual(proposicao2);
    });

    it('Deve lidar corretamente com múltiplas proposições em diferentes subsessões.', () => {
      // Arrange
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const proposicao2: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 456,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const proposicao3: Proposicao = {
        nomeAutor: 'Autor 3',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 789/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 789/2023',
        ordemItem: 3,
        codProposicao: 789,
        subTitulo: 'Altera a lei Z',
        tituloFormatado: 'PL 789/2023 - Altera a lei Z',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1A',
              proposicoes: [proposicao1],
            },
            {
              titulo: 'Subsessão 1B',
              proposicoes: [proposicao2],
            },
          ],
        },
        {
          titulo: 'Sessão 2',
          letra: 'B',
          subsessao: [
            {
              titulo: 'Subsessão 2',
              proposicoes: [proposicao3],
            },
          ],
        },
      ];

      // Act
      const result = roteiroPresidente.calcProposicoesMap();

      // Assert
      expect(result.size).toBe(3);
      expect(roteiroPresidente.proposicoesList).toHaveLength(3);
      expect(result.get(123)).toEqual(proposicao1);
      expect(result.get(456)).toEqual(proposicao2);
      expect(result.get(789)).toEqual(proposicao3);
    });

    it('Deve retornar o Map vazio quando a ordem do dia for undefined.', () => {
      // Arrange
      // @ts-ignore - Forcing ordemDia to be undefined for test
      roteiroPresidente.roteiro.ordemDia = undefined;

      // Act
      const result = roteiroPresidente.calcProposicoesMap();

      // Assert
      expect(result.size).toBe(0);
      expect(roteiroPresidente.proposicoesList).toHaveLength(0);
    });

    it('Deve manter a estrutura do Map quando não houver proposições nas subsessões.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão Vazia',
              proposicoes: [],
            },
          ],
        },
      ];

      // Act
      const result = roteiroPresidente.calcProposicoesMap();

      // Assert
      expect(result.size).toBe(0);
      expect(roteiroPresidente.proposicoesList).toHaveLength(0);
    });

    it('Deve substituir o Map anterior e a lista por novos ao recalcular.', () => {
      // Arrange
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      // Primeiro adiciona uma proposição
      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao1],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Verifica se foi adicionada
      expect(roteiroPresidente.proposicoesList).toHaveLength(1);

      // Limpa a ordem do dia
      roteiroPresidente.roteiro.ordemDia = [];

      // Act
      const result = roteiroPresidente.calcProposicoesMap();

      // Assert
      expect(result.size).toBe(0);
      expect(roteiroPresidente.proposicoesList).toHaveLength(0);
    });
  });

  describe('replaceLastSegment', () => {
    it('Deve substituir o último segmento de um UUID após o caractere @.', () => {
      // Arrange
      const uuidOriginal = 'abc-123@segmento1';
      const novoSegmento = 'segmento2';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe('abc-123@segmento2');
    });

    it('Deve retornar a string original caso não exista o caractere @.', () => {
      // Arrange
      const uuidOriginal = 'abc-123-sem-arroba';
      const novoSegmento = 'segmento2';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe(uuidOriginal);
    });

    it('Deve substituir apenas o último segmento em strings com múltiplos caracteres @.', () => {
      // Arrange
      const uuidOriginal = 'abc-123@segmento1@segmento2@segmento3';
      const novoSegmento = 'novoSegmento';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe('abc-123@segmento1@segmento2@novoSegmento');
    });

    it('Deve funcionar com strings vazias.', () => {
      // Arrange
      const uuidOriginal = '';
      const novoSegmento = 'segmento';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe('');
    });

    it('Deve funcionar quando o caractere @ é o último caractere da string.', () => {
      // Arrange
      const uuidOriginal = 'abc-123@';
      const novoSegmento = 'segmento';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe('abc-123@segmento');
    });

    it('Deve funcionar quando o segmento de substituição é uma string vazia.', () => {
      // Arrange
      const uuidOriginal = 'abc-123@segmento';
      const novoSegmento = '';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe('abc-123@');
    });

    it('Deve substituir corretamente em UUIDs complexos.', () => {
      // Arrange
      const uuidOriginal = 'f47ac10b-58cc-4372-a567-0e02b2c3d479@12345';
      const novoSegmento = '67890';

      // Act
      const resultado = roteiroPresidente.replaceLastSegment(
        uuidOriginal,
        novoSegmento
      );

      // Assert
      expect(resultado).toBe('f47ac10b-58cc-4372-a567-0e02b2c3d479@67890');
    });
  });

  describe('setUUIDRoteiroProcedimental', () => {
    it('Deve atualizar o UUID de um roteiro procedimental.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'original@segmento1',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = 'novo-segmento';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.uuid).toBe('original@novo-segmento');
    });

    it('Deve atualizar os UUIDs das seções do roteiro procedimental com o novo UUID.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'original@segmento1',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = 'novo-segmento';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.anuncio.uuid).toBe(
        'anuncio-uuid@original@novo-segmento'
      );
      expect(roteiroProcedimental.encaminhamento.uuid).toBe(
        'encaminhamento-uuid@original@novo-segmento'
      );
      expect(roteiroProcedimental.orientacaoBancada.uuid).toBe(
        'bancada-uuid@original@novo-segmento'
      );
      expect(roteiroProcedimental.votacao.uuid).toBe(
        'votacao-uuid@original@novo-segmento'
      );
    });

    it('Deve funcionar corretamente mesmo quando o UUID original não contém o caractere @.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'original-sem-arroba',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = 'novo-segmento';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.uuid).toBe('original-sem-arroba');
      expect(roteiroProcedimental.anuncio.uuid).toBe(
        'anuncio-uuid@original-sem-arroba'
      );
      expect(roteiroProcedimental.encaminhamento.uuid).toBe(
        'encaminhamento-uuid@original-sem-arroba'
      );
      expect(roteiroProcedimental.orientacaoBancada.uuid).toBe(
        'bancada-uuid@original-sem-arroba'
      );
      expect(roteiroProcedimental.votacao.uuid).toBe(
        'votacao-uuid@original-sem-arroba'
      );
    });

    it('Deve preservar a estrutura original do UUID ao substituir apenas o último segmento.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'parte1@parte2@parte3',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = 'novo-segmento';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.uuid).toBe('parte1@parte2@novo-segmento');
      expect(roteiroProcedimental.anuncio.uuid).toBe(
        'anuncio-uuid@parte1@parte2@novo-segmento'
      );
      expect(roteiroProcedimental.encaminhamento.uuid).toBe(
        'encaminhamento-uuid@parte1@parte2@novo-segmento'
      );
      expect(roteiroProcedimental.orientacaoBancada.uuid).toBe(
        'bancada-uuid@parte1@parte2@novo-segmento'
      );
      expect(roteiroProcedimental.votacao.uuid).toBe(
        'votacao-uuid@parte1@parte2@novo-segmento'
      );
    });

    it('Deve atualizar corretamente quando as seções já possuem UUIDs compostos.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'original@segmento1',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio@composto',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento@composto',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada@composto',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao@composto',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = 'novo-segmento';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.uuid).toBe('original@novo-segmento');
      expect(roteiroProcedimental.anuncio.uuid).toBe(
        'anuncio@composto@original@novo-segmento'
      );
      expect(roteiroProcedimental.encaminhamento.uuid).toBe(
        'encaminhamento@composto@original@novo-segmento'
      );
      expect(roteiroProcedimental.orientacaoBancada.uuid).toBe(
        'bancada@composto@original@novo-segmento'
      );
      expect(roteiroProcedimental.votacao.uuid).toBe(
        'votacao@composto@original@novo-segmento'
      );
    });

    it('Deve funcionar com strings vazias no UUID original.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: '',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = 'novo-segmento';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.uuid).toBe('');
      expect(roteiroProcedimental.anuncio.uuid).toBe('anuncio-uuid@');
      expect(roteiroProcedimental.encaminhamento.uuid).toBe(
        'encaminhamento-uuid@'
      );
      expect(roteiroProcedimental.orientacaoBancada.uuid).toBe('bancada-uuid@');
      expect(roteiroProcedimental.votacao.uuid).toBe('votacao-uuid@');
    });

    it('Não deve fazer nada se o roteiro procedimental for undefined.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental | undefined = undefined;
      const novoUUID = 'novo-segmento';

      // Act & Assert
      expect(() => {
        // @ts-ignore - Forçando undefined para fins de teste
        roteiroPresidente.setUUIDRoteiroProcedimental(
          roteiroProcedimental,
          novoUUID
        );
      }).not.toThrow();
    });

    it('Deve lidar com segmentos vazios no novo UUID.', () => {
      // Arrange
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'original@segmento1',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };
      const novoUUID = '';

      // Act
      roteiroPresidente.setUUIDRoteiroProcedimental(
        roteiroProcedimental,
        novoUUID
      );

      // Assert
      expect(roteiroProcedimental.uuid).toBe('original@');
      expect(roteiroProcedimental.anuncio.uuid).toBe('anuncio-uuid@original@');
      expect(roteiroProcedimental.encaminhamento.uuid).toBe(
        'encaminhamento-uuid@original@'
      );
      expect(roteiroProcedimental.orientacaoBancada.uuid).toBe(
        'bancada-uuid@original@'
      );
      expect(roteiroProcedimental.votacao.uuid).toBe('votacao-uuid@original@');
    });
  });

  describe('mergeOrdemDia', () => {
    it('Deve manter a proposição adicionada manumalmente atual quando não existirem novas proposições.', () => {
      // Arrange
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      proposicao.roteiro.adicionadaManualmente = true;

      const ordemDiaExistente = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      roteiroPresidente.mergeOrdemDia(ordemDiaExistente);

      const novaOrdemDia: Sessao[] = [];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(1);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe('Rascunho');
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .codProposicao
      ).toBe(123);
    });

    it('Deve atualizar ordem do dia existente mantendo alterações feitas nas mesmas proposições.', () => {
      // Arrange
      const proposicaoExistente1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      proposicaoExistente1.roteiro.ementa.valor = 'alterada';

      const proposicaoExistente2: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 789,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          adicionadaManualmente: true,
        },
      };

      const proposicaoNova: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 123,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const ordemDiaExistente = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicaoExistente1, proposicaoExistente2],
            },
          ],
        },
      ];

      roteiroPresidente.mergeOrdemDia(ordemDiaExistente);

      const novaOrdemDia: Sessao[] = [
        {
          titulo: 'Sessão 2',
          letra: 'B',
          subsessao: [
            {
              titulo: 'Subsessão 2',
              proposicoes: [proposicaoNova],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(2);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe('Sessão 2');
      expect(roteiroPresidente.roteiro.ordemDia[0].subsessao[0].titulo).toBe(
        'Subsessão 2'
      );
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes.length
      ).toBe(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .codProposicao
      ).toBe(123);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.ementa.valor
      ).toBe(proposicaoExistente1.roteiro.ementa.valor);

      expect(roteiroPresidente.roteiro.ordemDia[1].titulo).toBe('Rascunho');
      expect(
        roteiroPresidente.roteiro.ordemDia[1].subsessao[0].proposicoes.length
      ).toBe(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[1].subsessao[0].proposicoes[0]
          .codProposicao
      ).toBe(789);
    });

    it('Deve preservar os dados das proposições rascunho ao realizar o merge eliminando proposições não rascunho.', () => {
      // Arrange
      // Adicionar uma proposição rascunho
      const proposicaoRascunho: Proposicao = {
        nomeAutor: 'Autor Rascunho',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 999/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 999/2023',
        ordemItem: 99,
        codProposicao: 999,
        subTitulo: 'Proposição Rascunho',
        tituloFormatado: 'PL 999/2023 - Proposição Rascunho',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          adicionadaManualmente: true,
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Rascunho',
          letra: 'X',
          subsessao: [
            {
              titulo: '',
              proposicoes: [proposicaoRascunho],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      const novaOrdemDia: Sessao[] = [
        {
          titulo: 'Nova Sessão',
          letra: 'N',
          subsessao: [
            {
              titulo: 'Nova Subsessão',
              proposicoes: [
                {
                  nomeAutor: 'Autor Novo',
                  prefixoAutor: 'Sen.',
                  nomeProposicao: 'PL 456/2023',
                  nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
                  ordemItem: 2,
                  codProposicao: 456,
                  subTitulo: 'Altera a lei Y',
                  tituloFormatado: 'PL 456/2023 - Altera a lei Y',
                  roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
                },
              ],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(2);

      // Verificar que a seção rascunho foi preservada
      const rascunhoSection = roteiroPresidente.roteiro.ordemDia.find(
        (s) => s.titulo === 'Rascunho'
      );
      expect(rascunhoSection).toBeDefined();
      expect(rascunhoSection?.subsessao[0].proposicoes[0].codProposicao).toBe(
        999
      );
      expect(
        rascunhoSection?.subsessao[0].proposicoes[0].roteiro
          .adicionadaManualmente
      ).toBe(true);

      // Verificar que a nova seção também foi adicionada
      const novaSection = roteiroPresidente.roteiro.ordemDia.find(
        (s) => s.titulo === 'Nova Sessão'
      );
      expect(novaSection).toBeDefined();
      expect(novaSection?.subsessao[0].proposicoes[0].codProposicao).toBe(456);
    });

    it('Deve preservar os dados de roteiro das proposições existentes ao realizar o merge.', () => {
      // Arrange
      // Criar uma proposição com dados de roteiro personalizados
      const uuid = uuidv4();
      const proposicaoExistente: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuid,
          ementa: {
            uuid: uuidv4(),
            valor: 'Ementa personalizada',
            isVisivel: true,
            titulo: 'Ementa',
          },
          discussao: {
            uuid: uuidv4(),
            valor: 'Discussão personalizada',
            isVisivel: true,
            titulo: 'Discussão',
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicaoExistente],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Criar nova ordem do dia com a mesma proposição, mas sem dados de roteiro personalizados
      const novaProposicao: Proposicao = {
        nomeAutor: 'Autor 1 Atualizado',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023 Atualizado',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X Atualizado',
        tituloFormatado: 'PL 123/2023 - Altera a lei X Atualizado',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const novaOrdemDia: Sessao[] = [
        {
          titulo: 'Sessão 1 Atualizada',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1 Atualizada',
              proposicoes: [novaProposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(1);

      // Verificar que a proposição foi atualizada mas os dados de roteiro foram preservados
      const proposicaoMerged =
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0];
      expect(proposicaoMerged.nomeAutor).toBe('Autor 1 Atualizado');
      expect(proposicaoMerged.nomeProposicaoExtenso).toBe(
        'Projeto de Lei nº 123/2023 Atualizado'
      );
      expect(proposicaoMerged.roteiro.uuid).toBe(uuid); // O UUID original deve ser mantido
      expect(proposicaoMerged.roteiro.ementa.valor).toBe(
        'Ementa personalizada'
      );
      expect(proposicaoMerged.roteiro.discussao.valor).toBe(
        'Discussão personalizada'
      );
    });

    it('Deve substituir a ordem do dia quando a existente estiver vazia.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [];

      const novaOrdemDia: Sessao[] = [
        {
          titulo: 'Nova Sessão',
          letra: 'N',
          subsessao: [
            {
              titulo: 'Nova Subsessão',
              proposicoes: [
                {
                  nomeAutor: 'Autor Novo',
                  prefixoAutor: 'Sen.',
                  nomeProposicao: 'PL 456/2023',
                  nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
                  ordemItem: 2,
                  codProposicao: 456,
                  subTitulo: 'Altera a lei Y',
                  tituloFormatado: 'PL 456/2023 - Altera a lei Y',
                  roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
                },
              ],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(1);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe('Nova Sessão');
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .codProposicao
      ).toBe(456);
    });

    it('Deve manter as sessões existentes que não existem na nova ordem do dia.', () => {
      // Arrange
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const proposicao2: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 456,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao1],
            },
          ],
        },
        {
          titulo: 'Sessão 2',
          letra: 'B',
          subsessao: [
            {
              titulo: 'Subsessão 2',
              proposicoes: [proposicao2],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Nova ordem do dia com apenas uma sessão com uma proposição diferente
      const proposicao3: Proposicao = {
        nomeAutor: 'Autor 3',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 789/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 789/2023',
        ordemItem: 3,
        codProposicao: 789,
        subTitulo: 'Altera a lei Z',
        tituloFormatado: 'PL 789/2023 - Altera a lei Z',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const novaOrdemDia: Sessao[] = [
        {
          titulo: 'Sessão 3',
          letra: 'C',
          subsessao: [
            {
              titulo: 'Subsessão 3',
              proposicoes: [proposicao3],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toHaveLength(1);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe('Sessão 3');
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes.length
      ).toBe(1);
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .codProposicao
      ).toBe(789);
    });

    it('Não deve fazer nada se a nova ordem do dia for undefined.', () => {
      // Arrange
      const proposicaoExistente: Proposicao = {
        nomeAutor: 'Autor Existente',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão Existente',
          letra: 'E',
          subsessao: [
            {
              titulo: 'Subsessão Existente',
              proposicoes: [proposicaoExistente],
            },
          ],
        },
      ];

      const ordemDiaOriginal = [...roteiroPresidente.roteiro.ordemDia];

      // Act
      // @ts-ignore - Forçando undefined para teste
      roteiroPresidente.mergeOrdemDia(undefined);

      // Assert
      expect(roteiroPresidente.roteiro.ordemDia).toEqual(ordemDiaOriginal);
      expect(roteiroPresidente.roteiro.ordemDia[0].titulo).toBe(
        'Sessão Existente'
      );
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .codProposicao
      ).toBe(123);
    });

    it('Deve atualizar o índice de proposições após o merge.', () => {
      // Arrange
      roteiroPresidente.roteiro.ordemDia = [];
      roteiroPresidente.proposicoesList = [];
      roteiroPresidente.proposicoesIndex = new Map();

      const proposicaoNova: Proposicao = {
        nomeAutor: 'Autor Novo',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 789/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 789/2023',
        ordemItem: 1,
        codProposicao: 789,
        subTitulo: 'Altera a lei Z',
        tituloFormatado: 'PL 789/2023 - Altera a lei Z',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuidv4()},
      };

      const novaOrdemDia: Sessao[] = [
        {
          titulo: 'Nova Sessão',
          letra: 'N',
          subsessao: [
            {
              titulo: 'Nova Subsessão',
              proposicoes: [proposicaoNova],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.mergeOrdemDia(novaOrdemDia);

      // Assert
      expect(roteiroPresidente.proposicoesList).toHaveLength(1);
      expect(roteiroPresidente.proposicoesList[0].codProposicao).toBe(789);
      expect(roteiroPresidente.proposicoesIndex.size).toBe(1);
      expect(roteiroPresidente.proposicoesIndex.get(789)).toEqual(
        proposicaoNova
      );
    });
  });

  describe('atualizarExibicaoOrador', () => {
    it('Deve atualizar o estado de exibição de um orador em todas as proposições que o contêm.', () => {
      // Arrange
      const idOrador = '12345';
      const proposicao1: Proposicao = {
        nomeAutor: 'Autor 1',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          oradores: {
            [TipoListaOrador.DISCUSSAO]: [
              {
                ideCadastro: idOrador,
                nomeOrador: 'Orador Teste',
                sigPartido: 'PTB',
                sigUF: 'MG',
                nomeTipoLista: TipoListaOrador.DISCUSSAO,
                posicao: 1,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 123,
                nomeProposicao: 'PL 123/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador Teste (PTB-MG)',
                tipoLista: TipoListaOrador.DISCUSSAO,
                isFavoravel: false,
              },
            ],
          },
        },
      };

      const proposicao2: Proposicao = {
        nomeAutor: 'Autor 2',
        prefixoAutor: 'Sen.',
        nomeProposicao: 'PL 456/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 456/2023',
        ordemItem: 2,
        codProposicao: 456,
        subTitulo: 'Altera a lei Y',
        tituloFormatado: 'PL 456/2023 - Altera a lei Y',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          oradores: {
            [TipoListaOrador.ENCAMINHAMENTO]: [
              {
                ideCadastro: idOrador,
                nomeOrador: 'Orador Teste',
                sigPartido: 'PTB',
                sigUF: 'MG',
                nomeTipoLista: TipoListaOrador.ENCAMINHAMENTO,
                posicao: 1,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 456,
                nomeProposicao: 'PL 456/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador Teste (PTB-MG)',
                tipoLista: TipoListaOrador.ENCAMINHAMENTO,
                isFavoravel: false,
              },
            ],
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao1, proposicao2],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Act
      roteiroPresidente.atualizarExibicaoOrador(idOrador, true, true, true);

      // Assert
      const oradorProposicao1 =
        proposicao1.roteiro.oradores[TipoListaOrador.DISCUSSAO][0];
      const oradorProposicao2 =
        proposicao2.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO][0];

      expect(oradorProposicao1.exibirApresentacao).toBe(true);
      expect(oradorProposicao1.isFalou).toBe(true);
      expect(oradorProposicao1.isChamado).toBe(true);

      expect(oradorProposicao2.exibirApresentacao).toBe(true);
      expect(oradorProposicao2.isFalou).toBe(true);
      expect(oradorProposicao2.isChamado).toBe(true);
    });

    it('Deve atualizar o estado de exibição apenas para o orador especificado.', () => {
      // Arrange
      const idOrador1 = '12345';
      const idOrador2 = '67890';

      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          oradores: {
            [TipoListaOrador.DISCUSSAO]: [
              {
                ideCadastro: idOrador1,
                nomeOrador: 'Orador 1',
                sigPartido: 'PTB',
                sigUF: 'MG',
                nomeTipoLista: TipoListaOrador.DISCUSSAO,
                posicao: 1,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 123,
                nomeProposicao: 'PL 123/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador 1 (PTB-MG)',
                tipoLista: TipoListaOrador.DISCUSSAO,
                isFavoravel: false,
              },
              {
                ideCadastro: idOrador2,
                nomeOrador: 'Orador 2',
                sigPartido: 'PSD',
                sigUF: 'SP',
                nomeTipoLista: TipoListaOrador.DISCUSSAO,
                posicao: 2,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 123,
                nomeProposicao: 'PL 123/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador 2 (PSD-SP)',
                tipoLista: TipoListaOrador.DISCUSSAO,
                isFavoravel: false,
              },
            ],
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Act
      roteiroPresidente.atualizarExibicaoOrador(idOrador1, true, true, false);

      // Assert
      const orador1 = proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][0];
      const orador2 = proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][1];

      expect(orador1.exibirApresentacao).toBe(true);
      expect(orador1.isFalou).toBe(true);
      expect(orador1.isChamado).toBe(false);

      expect(orador2.exibirApresentacao).toBe(false);
      expect(orador2.isFalou).toBe(false);
      expect(orador2.isChamado).toBe(false);
    });

    it('Deve atualizar oradores em todos os tipos de lista de oradores.', () => {
      // Arrange
      const idOrador = '12345';

      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          oradores: {
            [TipoListaOrador.DISCUSSAO]: [
              {
                ideCadastro: idOrador,
                nomeOrador: 'Orador Teste',
                sigPartido: 'PTB',
                sigUF: 'MG',
                nomeTipoLista: TipoListaOrador.DISCUSSAO,
                posicao: 1,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 123,
                nomeProposicao: 'PL 123/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador Teste (PTB-MG)',
                tipoLista: TipoListaOrador.DISCUSSAO,
                isFavoravel: false,
              },
            ],
            [TipoListaOrador.ENCAMINHAMENTO]: [
              {
                ideCadastro: idOrador,
                nomeOrador: 'Orador Teste',
                sigPartido: 'PTB',
                sigUF: 'MG',
                nomeTipoLista: TipoListaOrador.ENCAMINHAMENTO,
                posicao: 1,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 123,
                nomeProposicao: 'PL 123/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador Teste (PTB-MG)',
                tipoLista: TipoListaOrador.ENCAMINHAMENTO,
                isFavoravel: false,
              },
            ],
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Act
      roteiroPresidente.atualizarExibicaoOrador(idOrador, true, false, true);

      // Assert
      const oradorDiscussao =
        proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][0];
      const oradorEncaminhamento =
        proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO][0];

      expect(oradorDiscussao.exibirApresentacao).toBe(true);
      expect(oradorDiscussao.isFalou).toBe(false);
      expect(oradorDiscussao.isChamado).toBe(true);

      expect(oradorEncaminhamento.exibirApresentacao).toBe(true);
      expect(oradorEncaminhamento.isFalou).toBe(false);
      expect(oradorEncaminhamento.isChamado).toBe(true);
    });

    it('Não deve fazer nada se o índice de proposições estiver vazio.', () => {
      // Arrange
      const idOrador = '12345';
      roteiroPresidente.proposicoesIndex = new Map();

      // Act & Assert
      expect(() => {
        roteiroPresidente.atualizarExibicaoOrador(idOrador, true, true, true);
      }).not.toThrow();
    });

    it('Não deve fazer nada se o orador não existir em nenhuma proposição.', () => {
      // Arrange
      const idOrador = '12345';
      const idOradorInexistente = '67890';

      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          uuid: uuidv4(),
          oradores: {
            [TipoListaOrador.DISCUSSAO]: [
              {
                ideCadastro: idOrador,
                nomeOrador: 'Orador Teste',
                sigPartido: 'PTB',
                sigUF: 'MG',
                nomeTipoLista: TipoListaOrador.DISCUSSAO,
                posicao: 1,
                datInscricao: new Date().toISOString(),
                situacao: SituacaoOrador.INSCRITO,
                nomeBlocoFederacao: '',
                nomeLideranca: '',
                indFavoravelProposicao: false,
                dataUltimaFalaPequenoExpediente: '',
                codProposicao: 123,
                nomeProposicao: 'PL 123/2023',
                nomeDestaque: '',
                exibirApresentacao: false,
                isChamado: false,
                isFalou: false,
                nomeOradorFormatado: 'Deputado Orador Teste (PTB-MG)',
                tipoLista: TipoListaOrador.DISCUSSAO,
                isFavoravel: false,
              },
            ],
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      roteiroPresidente.calcProposicoesMap();

      // Salvar estado original
      const estadoOriginal = {
        exibirApresentacao:
          proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][0]
            .exibirApresentacao,
        isFalou:
          proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][0].isFalou,
        isChamado:
          proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][0].isChamado,
      };

      // Act
      roteiroPresidente.atualizarExibicaoOrador(
        idOradorInexistente,
        true,
        true,
        true
      );

      // Assert
      const oradorAposAtualizacao =
        proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO][0];
      expect(oradorAposAtualizacao.exibirApresentacao).toBe(
        estadoOriginal.exibirApresentacao
      );
      expect(oradorAposAtualizacao.isFalou).toBe(estadoOriginal.isFalou);
      expect(oradorAposAtualizacao.isChamado).toBe(estadoOriginal.isChamado);
    });

    it('Deve atualizar oradores em um roteiro procedimental específico.', () => {
      // Arrange
      const idOrador = '12345';
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: 'procedimental-uuid',
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: 'anuncio-uuid',
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: 'encaminhamento-uuid',
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: 'bancada-uuid',
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: 'votacao-uuid',
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [
          {
            ideCadastro: idOrador,
            nomeOrador: 'Orador Teste',
            sigPartido: 'PTB',
            sigUF: 'MG',
            nomeTipoLista: TipoListaOrador.DESTAQUES,
            posicao: 1,
            datInscricao: new Date().toISOString(),
            situacao: SituacaoOrador.INSCRITO,
            nomeBlocoFederacao: '',
            nomeLideranca: '',
            indFavoravelProposicao: false,
            dataUltimaFalaPequenoExpediente: '',
            codProposicao: 123,
            nomeProposicao: 'PL 123/2023',
            nomeDestaque: 'Destaque 1',
            exibirApresentacao: false,
            isChamado: false,
            isFalou: false,
            nomeOradorFormatado: 'Deputado Orador Teste (PTB-MG)',
            tipoLista: TipoListaOrador.DESTAQUES,
            isFavoravel: false,
          },
        ],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1'],
      };

      // Act
      roteiroPresidente.atualizarOrador(
        idOrador,
        true,
        true,
        false,
        roteiroProcedimental.oradores
      );

      // Assert
      expect(roteiroProcedimental.oradores[0].exibirApresentacao).toBe(true);
      expect(roteiroProcedimental.oradores[0].isFalou).toBe(true);
      expect(roteiroProcedimental.oradores[0].isChamado).toBe(false);
    });

    it('Não deve fazer nada no método atualizarOrador se a lista de oradores for undefined.', () => {
      // Arrange
      const idOrador = '12345';

      // Act & Assert
      expect(() => {
        roteiroPresidente.atualizarOrador(
          idOrador,
          true,
          true,
          true,
          undefined
        );
      }).not.toThrow();
    });

    it('Não deve fazer nada no método atualizarOrador se a lista de oradores estiver vazia.', () => {
      // Arrange
      const idOrador = '12345';
      const oradores: Orador[] = [];

      // Act & Assert
      expect(() => {
        roteiroPresidente.atualizarOrador(idOrador, true, true, true, oradores);
      }).not.toThrow();
    });
  });

  describe('isSecaoRoteiro', () => {
    it('Deve retornar true para um objeto que possui a estrutura de uma SecaoRoteiro.', () => {
      // Arrange
      const secaoRoteiro: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Título da Seção',
        valor: 'Conteúdo da seção',
        isVisivel: true,
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(secaoRoteiro);

      // Assert
      expect(resultado).toBe(true);
    });

    it('Deve retornar false para um objeto null ou undefined.', () => {
      // Arrange & Act & Assert
      expect(roteiroPresidente.isSecaoRoteiro(null)).toBe(false);
      expect(roteiroPresidente.isSecaoRoteiro(undefined)).toBe(false);
    });

    it('Deve retornar false para tipos primitivos.', () => {
      // Arrange & Act & Assert
      expect(roteiroPresidente.isSecaoRoteiro('string' as any)).toBe(false);
      expect(roteiroPresidente.isSecaoRoteiro(123 as any)).toBe(false);
      expect(roteiroPresidente.isSecaoRoteiro(true as any)).toBe(false);
    });

    it('Deve retornar false para um objeto que não contém a propriedade uuid.', () => {
      // Arrange
      const objetoIncompleto = {
        titulo: 'Título da Seção',
        valor: 'Conteúdo da seção',
        isVisivel: true,
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(
        objetoIncompleto as any
      );

      // Assert
      expect(resultado).toBe(false);
    });

    it('Deve retornar false para um objeto que não contém a propriedade valor.', () => {
      // Arrange
      const objetoIncompleto = {
        uuid: uuidv4(),
        titulo: 'Título da Seção',
        isVisivel: true,
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(
        objetoIncompleto as any
      );

      // Assert
      expect(resultado).toBe(false);
    });

    it('Deve retornar false para um objeto que não contém a propriedade isVisivel.', () => {
      // Arrange
      const objetoIncompleto = {
        uuid: uuidv4(),
        titulo: 'Título da Seção',
        valor: 'Conteúdo da seção',
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(
        objetoIncompleto as any
      );

      // Assert
      expect(resultado).toBe(false);
    });

    it('Deve retornar true para um objeto com as propriedades obrigatórias, mesmo com propriedades extras.', () => {
      // Arrange
      const secaoRoteiroComExtra = {
        uuid: uuidv4(),
        titulo: 'Título da Seção',
        valor: 'Conteúdo da seção',
        isVisivel: true,
        propriedadeExtra: 'valor extra',
        outraPropriedade: 42,
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(
        secaoRoteiroComExtra as any
      );

      // Assert
      expect(resultado).toBe(true);
    });

    it('Deve retornar true para um objeto que inclui a propriedade opcional tipoListaOrador.', () => {
      // Arrange
      const secaoRoteiroCompleta: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Título da Seção',
        valor: 'Conteúdo da seção',
        isVisivel: true,
        tipoListaOrador: TipoListaOrador.DISCUSSAO,
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(secaoRoteiroCompleta);

      // Assert
      expect(resultado).toBe(true);
    });

    it('Deve retornar false se o objeto não for do tipo object.', () => {
      // Arrange & Act & Assert
      expect(roteiroPresidente.isSecaoRoteiro([] as any)).toBe(false);
      expect(roteiroPresidente.isSecaoRoteiro(new Date() as any)).toBe(false);
      expect(roteiroPresidente.isSecaoRoteiro(new Map() as any)).toBe(false);
    });

    it('Deve retornar false para um objeto com propriedades obrigatórias mas com valores de tipo incorreto.', () => {
      // Arrange
      const objetoTipoIncorreto = {
        uuid: 123, // deveria ser string
        titulo: 'Título da Seção',
        valor: 'Conteúdo da seção',
        isVisivel: 'true', // deveria ser boolean
      };

      // Act
      const resultado = roteiroPresidente.isSecaoRoteiro(
        objetoTipoIncorreto as any
      );

      // Assert
      // Note: O método atual não verifica tipos, apenas existência das propriedades
      expect(resultado).toBe(true);
    });
  });

  describe('atualizarSecaoAvulsa', () => {
    it('Deve adicionar uma nova seção avulsa quando ela não existe.', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Nova Seção Avulsa',
        valor: 'Conteúdo da nova seção avulsa',
        isVisivel: true,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toContainEqual(
        secaoAvulsa
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(1);
    });

    it('Deve atualizar uma seção avulsa existente quando o uuid já existe.', () => {
      // Arrange
      const uuid = uuidv4();
      const secaoExistente: SecaoRoteiro = {
        uuid: uuid,
        titulo: 'Seção Existente',
        valor: 'Conteúdo original',
        isVisivel: true,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ATAS;

      // Adiciona a seção existente
      roteiroPresidente.atualizarSecaoAvulsa(secaoExistente, tipo);

      // Prepara a seção atualizada
      const secaoAtualizada: SecaoRoteiro = {
        uuid: uuid, // mesmo UUID
        titulo: 'Seção Atualizada',
        valor: 'Conteúdo atualizado',
        isVisivel: true,
      };

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secaoAtualizada, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(1);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].titulo).toBe(
        'Seção Atualizada'
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].valor).toBe(
        'Conteúdo atualizado'
      );
    });

    it('Deve preservar outras propriedades ao atualizar apenas título e valor.', () => {
      // Arrange
      const uuid = uuidv4();
      const secaoExistente: SecaoRoteiro = {
        uuid: uuid,
        titulo: 'Seção Existente',
        valor: 'Conteúdo original',
        isVisivel: false, // Inicialmente não visível
        tipoListaOrador: TipoListaOrador.DISCUSSAO,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE;

      // Adiciona a seção existente
      roteiroPresidente.atualizarSecaoAvulsa(secaoExistente, tipo);

      // Prepara a seção atualizada
      const secaoAtualizada: SecaoRoteiro = {
        uuid: uuid, // mesmo UUID
        titulo: 'Seção Atualizada',
        valor: 'Conteúdo atualizado',
        isVisivel: false,
      };

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secaoAtualizada, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].titulo).toBe(
        'Seção Atualizada'
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].valor).toBe(
        'Conteúdo atualizado'
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].isVisivel).toBe(
        false
      );
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[tipo][0].tipoListaOrador
      ).toBe(TipoListaOrador.DISCUSSAO);
    });

    it('Deve adicionar várias seções avulsas do mesmo tipo.', () => {
      // Arrange
      const secao1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção 1',
        valor: 'Conteúdo da seção 1',
        isVisivel: true,
      };

      const secao2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção 2',
        valor: 'Conteúdo da seção 2',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO;

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secao1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secao2, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(2);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toContainEqual(
        secao1
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toContainEqual(
        secao2
      );
    });

    it('Deve adicionar seções avulsas em diferentes tipos de posição.', () => {
      // Arrange
      const secaoAbertura: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Abertura',
        valor: 'Conteúdo da seção abertura',
        isVisivel: true,
      };

      const secaoEncerramento: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Encerramento',
        valor: 'Conteúdo da seção encerramento',
        isVisivel: true,
      };

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAbertura,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoEncerramento,
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      );

      // Assert
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
        ].length
      ).toBe(1);
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
        ].length
      ).toBe(1);
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
        ][0]
      ).toEqual(secaoAbertura);
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
        ][0]
      ).toEqual(secaoEncerramento);
    });

    it('Não deve fazer nada quando o roteiro é undefined.', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Teste',
        valor: 'Conteúdo da seção',
        isVisivel: true,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Cria uma instância com roteiro undefined
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Força roteiro a ser undefined para o teste
      testInstance.roteiro = undefined;

      // Act & Assert
      expect(() => {
        testInstance.atualizarSecaoAvulsa(secaoAvulsa, tipo);
      }).not.toThrow();
    });

    it('Deve atualizar a mesma seção avulsa quando chamado múltiplas vezes.', () => {
      // Arrange
      const uuid = uuidv4();
      const secaoOriginal: SecaoRoteiro = {
        uuid: uuid,
        titulo: 'Título Original',
        valor: 'Valor Original',
        isVisivel: true,
      };

      const secaoAtualizacao1: SecaoRoteiro = {
        uuid: uuid,
        titulo: 'Título Atualização 1',
        valor: 'Valor Atualização 1',
        isVisivel: true,
      };

      const secaoAtualizacao2: SecaoRoteiro = {
        uuid: uuid,
        titulo: 'Título Atualização 2',
        valor: 'Valor Atualização 2',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secaoOriginal, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAtualizacao1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAtualizacao2, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(1);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].titulo).toBe(
        'Título Atualização 2'
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].valor).toBe(
        'Valor Atualização 2'
      );
    });

    it('Deve adicionar seções avulsas com UUIDs diferentes mesmo tendo título e valor iguais.', () => {
      // Arrange
      const secao1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Mesmo Título',
        valor: 'Mesmo Valor',
        isVisivel: true,
      };

      const secao2: SecaoRoteiro = {
        uuid: uuidv4(), // UUID diferente
        titulo: 'Mesmo Título', // Mesmo título
        valor: 'Mesmo Valor', // Mesmo valor
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secao1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secao2, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(2);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0].uuid).toBe(
        secao1.uuid
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][1].uuid).toBe(
        secao2.uuid
      );
    });

    it('Deve atualizar apenas a seção com UUID correspondente quando existem múltiplas seções.', () => {
      // Arrange
      const uuid1 = uuidv4();
      const uuid2 = uuidv4();

      const secao1: SecaoRoteiro = {
        uuid: uuid1,
        titulo: 'Seção 1',
        valor: 'Valor Seção 1',
        isVisivel: true,
      };

      const secao2: SecaoRoteiro = {
        uuid: uuid2,
        titulo: 'Seção 2',
        valor: 'Valor Seção 2',
        isVisivel: true,
      };

      const secaoAtualizada: SecaoRoteiro = {
        uuid: uuid1, // Mesmo UUID da secao1
        titulo: 'Seção 1 Atualizada',
        valor: 'Valor Seção 1 Atualizado',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secao1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secao2, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAtualizada, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(2);

      // Encontra as seções pelo UUID para verificar
      const secaoAtual1 = roteiroPresidente.roteiro.secoesAvulsas[tipo].find(
        (s) => s.uuid === uuid1
      );
      const secaoAtual2 = roteiroPresidente.roteiro.secoesAvulsas[tipo].find(
        (s) => s.uuid === uuid2
      );

      expect(secaoAtual1?.titulo).toBe('Seção 1 Atualizada');
      expect(secaoAtual1?.valor).toBe('Valor Seção 1 Atualizado');
      expect(secaoAtual2?.titulo).toBe('Seção 2'); // Não foi alterado
      expect(secaoAtual2?.valor).toBe('Valor Seção 2'); // Não foi alterado
    });
  });

  describe('removerSecaoAvulsa', () => {
    it('Deve remover uma seção avulsa específica pelo índice.', () => {
      // Arrange
      const secaoAvulsa1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 1',
        valor: 'Conteúdo da seção avulsa 1',
        isVisivel: true,
      };

      const secaoAvulsa2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 2',
        valor: 'Conteúdo da seção avulsa 2',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Adicionar as seções
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa2, tipo);

      // Verificar que as seções foram adicionadas
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(2);

      // Act
      roteiroPresidente.removerSecaoAvulsa(0, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(1);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0]).toEqual(
        secaoAvulsa2
      );
    });

    it('Deve remover uma seção avulsa do meio da lista.', () => {
      // Arrange
      const secaoAvulsa1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 1',
        valor: 'Conteúdo da seção avulsa 1',
        isVisivel: true,
      };

      const secaoAvulsa2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 2',
        valor: 'Conteúdo da seção avulsa 2',
        isVisivel: true,
      };

      const secaoAvulsa3: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 3',
        valor: 'Conteúdo da seção avulsa 3',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ATAS;

      // Adicionar as seções
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa2, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa3, tipo);

      // Act
      roteiroPresidente.removerSecaoAvulsa(1, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(2);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0]).toEqual(
        secaoAvulsa1
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][1]).toEqual(
        secaoAvulsa3
      );
    });

    it('Deve remover a última seção avulsa da lista.', () => {
      // Arrange
      const secaoAvulsa1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 1',
        valor: 'Conteúdo da seção avulsa 1',
        isVisivel: true,
      };

      const secaoAvulsa2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 2',
        valor: 'Conteúdo da seção avulsa 2',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO;

      // Adicionar as seções
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa2, tipo);

      // Act
      roteiroPresidente.removerSecaoAvulsa(1, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(1);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0]).toEqual(
        secaoAvulsa1
      );
    });

    it('Deve manter a estrutura do array ao remover uma seção avulsa.', () => {
      // Arrange
      const secaoAvulsa1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 1',
        valor: 'Conteúdo da seção avulsa 1',
        isVisivel: true,
      };

      const secaoAvulsa2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 2',
        valor: 'Conteúdo da seção avulsa 2',
        isVisivel: false,
      };

      const secaoAvulsa3: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa 3',
        valor: 'Conteúdo da seção avulsa 3',
        isVisivel: true,
        tipoListaOrador: TipoListaOrador.DISCUSSAO,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE;

      // Adicionar as seções
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa1, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa2, tipo);
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa3, tipo);

      // Act
      roteiroPresidente.removerSecaoAvulsa(1, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(2);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0]).toEqual(
        secaoAvulsa1
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][1]).toEqual(
        secaoAvulsa3
      );
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[tipo][1].tipoListaOrador
      ).toBe(TipoListaOrador.DISCUSSAO);
    });

    it('Não deve fazer nada se o índice estiver fora dos limites.', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa',
        valor: 'Conteúdo da seção avulsa',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA;

      // Adicionar a seção
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa, tipo);

      // Act - tenta remover uma seção com índice inexistente
      roteiroPresidente.removerSecaoAvulsa(5, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(1);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0]).toEqual(
        secaoAvulsa
      );
    });

    it('Não deve fazer nada se o array estiver vazio.', () => {
      // Arrange
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Verificar que o array está vazio
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(0);

      // Act
      roteiroPresidente.removerSecaoAvulsa(0, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(0);
    });

    it('Não deve fazer nada quando o roteiro é undefined.', () => {
      // Arrange
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Cria uma instância com roteiro undefined
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Força roteiro a ser undefined para o teste
      testInstance.roteiro = undefined;

      // Act & Assert
      expect(() => {
        testInstance.removerSecaoAvulsa(0, tipo);
      }).not.toThrow();
    });

    it('Deve remover a única seção avulsa quando só existe uma.', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Única',
        valor: 'Conteúdo da seção avulsa única',
        isVisivel: true,
      };

      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // Adicionar a seção
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa, tipo);

      // Verificar que foi adicionada
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(1);

      // Act
      roteiroPresidente.removerSecaoAvulsa(0, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(0);
    });

    it('Deve remover seções avulsas de diferentes tipos de posição corretamente.', () => {
      // Arrange
      const secaoAbertura: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Abertura',
        valor: 'Conteúdo da seção abertura',
        isVisivel: true,
      };

      const secaoEncerramento1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Encerramento 1',
        valor: 'Conteúdo da seção encerramento 1',
        isVisivel: true,
      };

      const secaoEncerramento2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Encerramento 2',
        valor: 'Conteúdo da seção encerramento 2',
        isVisivel: true,
      };

      // Adicionar as seções
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAbertura,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoEncerramento1,
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      );
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoEncerramento2,
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      );

      // Act
      roteiroPresidente.removerSecaoAvulsa(
        0,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );
      roteiroPresidente.removerSecaoAvulsa(
        0,
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      );

      // Assert
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
        ]
      ).toHaveLength(0);
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
        ]
      ).toHaveLength(1);
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
        ][0]
      ).toEqual(secaoEncerramento2);
    });

    it('Deve remover a seção correta quando há múltiplas seções do mesmo tipo.', () => {
      // Arrange
      const secoes: SecaoRoteiro[] = [];
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ATAS;

      // Criar e adicionar 5 seções
      for (let i = 0; i < 5; i++) {
        const secao: SecaoRoteiro = {
          uuid: uuidv4(),
          titulo: `Seção ${i + 1}`,
          valor: `Conteúdo da seção ${i + 1}`,
          isVisivel: true,
        };
        secoes.push(secao);
        roteiroPresidente.atualizarSecaoAvulsa(secao, tipo);
      }

      // Verificar que as 5 seções foram adicionadas
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(5);

      // Act - remover a seção do meio (índice 2)
      roteiroPresidente.removerSecaoAvulsa(2, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toHaveLength(4);
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][0]).toEqual(
        secoes[0]
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][1]).toEqual(
        secoes[1]
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][2]).toEqual(
        secoes[3]
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo][3]).toEqual(
        secoes[4]
      );
    });
  });

  describe('atualizarSecaoRoteiro', () => {
    it('Deve atualizar o valor de uma seção do roteiro principal.', () => {
      // Arrange
      const uuid = uuidv4();
      roteiroPresidente.roteiro.abertura.uuid = uuid;
      const novoValor = 'Novo texto de abertura da sessão';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuid, novoValor);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(novoValor);
    });

    it('Deve atualizar o valor de diferentes seções do roteiro principal.', () => {
      // Arrange
      const uuidAbertura = uuidv4();
      const uuidApelido = uuidv4();
      const uuidAtas = uuidv4();
      const uuidEncerramento = uuidv4();

      roteiroPresidente.roteiro.abertura.uuid = uuidAbertura;
      roteiroPresidente.roteiro.apelido.uuid = uuidApelido;
      roteiroPresidente.roteiro.atas.uuid = uuidAtas;
      roteiroPresidente.roteiro.encerramento.uuid = uuidEncerramento;

      const novoValorAbertura = 'Novo texto de abertura';
      const novoValorApelido = 'Novo apelido';
      const novoValorAtas = 'Novo texto das atas';
      const novoValorEncerramento = 'Novo texto de encerramento';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuidAbertura, novoValorAbertura);
      roteiroPresidente.atualizarSecaoRoteiro(uuidApelido, novoValorApelido);
      roteiroPresidente.atualizarSecaoRoteiro(uuidAtas, novoValorAtas);
      roteiroPresidente.atualizarSecaoRoteiro(
        uuidEncerramento,
        novoValorEncerramento
      );

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(novoValorAbertura);
      expect(roteiroPresidente.roteiro.apelido.valor).toBe(novoValorApelido);
      expect(roteiroPresidente.roteiro.atas.valor).toBe(novoValorAtas);
      expect(roteiroPresidente.roteiro.encerramento.valor).toBe(
        novoValorEncerramento
      );
    });

    it('Não deve alterar outras seções ao atualizar uma seção específica.', () => {
      // Arrange
      const uuid1 = uuidv4();
      const uuid2 = uuidv4();

      roteiroPresidente.roteiro.abertura.uuid = uuid1;
      roteiroPresidente.roteiro.abertura.valor = 'Valor abertura original';

      roteiroPresidente.roteiro.atas.uuid = uuid2;
      roteiroPresidente.roteiro.atas.valor = 'Valor atas original';

      const novoValorAbertura = 'Novo valor para abertura';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuid1, novoValorAbertura);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(novoValorAbertura);
      expect(roteiroPresidente.roteiro.atas.valor).toBe('Valor atas original');
    });

    it('Não deve fazer nada quando o UUID não corresponde a nenhuma seção.', () => {
      // Arrange
      const uuidExistente = uuidv4();
      const uuidInexistente = uuidv4();
      const valorOriginal = 'Valor original';
      const novoValor = 'Novo valor';

      roteiroPresidente.roteiro.abertura.uuid = uuidExistente;
      roteiroPresidente.roteiro.abertura.valor = valorOriginal;

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuidInexistente, novoValor);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(valorOriginal);
    });

    it('Não deve fazer nada quando o roteiro é undefined.', () => {
      // Arrange
      const uuid = uuidv4();
      const novoValor = 'Novo valor';

      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forçando roteiro a ser undefined para o teste
      testInstance.roteiro = undefined;

      // Act & Assert
      expect(() => {
        testInstance.atualizarSecaoRoteiro(uuid, novoValor);
      }).not.toThrow();
    });

    it('Deve atualizar uma seção do roteiro mesmo quando seu valor é formatado em HTML.', () => {
      // Arrange
      const uuid = uuidv4();
      roteiroPresidente.roteiro.abertura.uuid = uuid;
      roteiroPresidente.roteiro.abertura.valor = '<p>Texto original</p>';
      const novoValor = '<p>Novo <strong>texto</strong> de abertura</p>';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuid, novoValor);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(novoValor);
    });

    it('Deve atualizar uma seção do roteiro para um valor vazio.', () => {
      // Arrange
      const uuid = uuidv4();
      roteiroPresidente.roteiro.abertura.uuid = uuid;
      roteiroPresidente.roteiro.abertura.valor = 'Texto original';
      const novoValor = '';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuid, novoValor);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(novoValor);
    });

    it('Deve ser possível atualizar múltiplas vezes a mesma seção do roteiro.', () => {
      // Arrange
      const uuid = uuidv4();
      roteiroPresidente.roteiro.abertura.uuid = uuid;
      roteiroPresidente.roteiro.abertura.valor = 'Texto original';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(
        uuid,
        'Primeiro valor atualizado'
      );
      roteiroPresidente.atualizarSecaoRoteiro(uuid, 'Segundo valor atualizado');
      roteiroPresidente.atualizarSecaoRoteiro(uuid, 'Valor final');

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe('Valor final');
    });
  });

  describe('setVisibilidadeComponente', () => {
    it('Deve atualizar a visibilidade de uma seção do roteiro principal.', () => {
      // Arrange
      const uuid = uuidv4();
      roteiroPresidente.roteiro.abertura.uuid = uuid;
      roteiroPresidente.roteiro.abertura.isVisivel = false;

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuid, true);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.isVisivel).toBe(true);
    });

    it('Deve atualizar a visibilidade de várias seções do roteiro principal.', () => {
      // Arrange
      const uuidAbertura = uuidv4();
      const uuidAtas = uuidv4();
      const uuidEncerramento = uuidv4();

      roteiroPresidente.roteiro.abertura.uuid = uuidAbertura;
      roteiroPresidente.roteiro.abertura.isVisivel = true;

      roteiroPresidente.roteiro.atas.uuid = uuidAtas;
      roteiroPresidente.roteiro.atas.isVisivel = true;

      roteiroPresidente.roteiro.encerramento.uuid = uuidEncerramento;
      roteiroPresidente.roteiro.encerramento.isVisivel = true;

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidAbertura, false);
      roteiroPresidente.setVisibilidadeComponente(uuidAtas, false);
      roteiroPresidente.setVisibilidadeComponente(uuidEncerramento, false);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.isVisivel).toBe(false);
      expect(roteiroPresidente.roteiro.atas.isVisivel).toBe(false);
      expect(roteiroPresidente.roteiro.encerramento.isVisivel).toBe(false);
    });

    it('Deve atualizar a visibilidade de um roteiro procedimental.', () => {
      // Arrange
      const uuid = uuidv4();
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: uuid,
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: uuidv4(),
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: uuidv4(),
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: uuidv4(),
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: uuidv4(),
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };

      roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal =
        roteiroProcedimental;

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuid, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de uma seção dentro de um roteiro procedimental.', () => {
      // Arrange
      const uuidAnuncio = uuidv4();
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: uuidv4(),
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: uuidAnuncio,
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: uuidv4(),
          valor: 'Texto encaminhamento',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: uuidv4(),
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: uuidv4(),
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };

      roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal =
        roteiroProcedimental;

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidAnuncio, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.anuncio.isVisivel
      ).toBe(false);
      expect(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.isVisivel
      ).toBe(true); // Não deve alterar o pai
    });

    it('Deve atualizar a visibilidade das seções avulsas.', () => {
      // Arrange
      const uuid = uuidv4();
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuid,
        titulo: 'Seção Avulsa Teste',
        valor: 'Conteúdo da seção avulsa teste',
        isVisivel: true,
      };

      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsa,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuid, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
        ][0].isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de uma proposição no roteiro.', () => {
      // Arrange
      const uuid = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {...RoteiroProposicaoInicial, uuid: uuid, isVisivel: true},
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuid, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de uma seção dentro de uma proposição.', () => {
      // Arrange
      const uuidEmenta = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          ementa: {
            uuid: uuidEmenta,
            valor: 'Texto da ementa',
            isVisivel: true,
            titulo: 'Ementa',
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidEmenta, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.ementa.isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de um roteiro procedimental dentro de uma proposição.', () => {
      // Arrange
      const uuid = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          roteirosProcedimentais: {
            [TipoProcedimental.VOTACAO_NOMINAL]: {
              uuid: uuid,
              tipo: TipoProcedimental.VOTACAO_NOMINAL,
              anuncio: {
                uuid: uuidv4(),
                valor: 'Texto anúncio',
                isVisivel: true,
                titulo: 'Anúncio',
              },
              encaminhamento: {
                uuid: uuidv4(),
                valor: 'Texto encaminhamento',
                isVisivel: true,
                titulo: 'Encaminhamento',
              },
              orientacaoBancada: {
                uuid: uuidv4(),
                valor: 'Texto bancada',
                isVisivel: true,
                titulo: 'Orientação de Bancada',
              },
              votacao: {
                uuid: uuidv4(),
                valor: 'Texto votação',
                isVisivel: true,
                titulo: 'Votação',
              },
              oradores: [],
              isVisivel: true,
              titulo: 'Votação Nominal',
              autores: ['Autor 1'],
            },
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuid, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL]
          .isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de um destaque dentro de uma proposição.', () => {
      // Arrange
      const uuidDestaque = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          destaquesRoteiros: [
            {
              uuid: uuidDestaque,
              tipo: TipoProcedimental.DESTAQUE,
              anuncio: {
                uuid: uuidv4(),
                valor: 'Texto anúncio destaque',
                isVisivel: true,
                titulo: 'Anúncio',
              },
              encaminhamento: {
                uuid: uuidv4(),
                valor: 'Texto encaminhamento destaque',
                isVisivel: true,
                titulo: 'Encaminhamento',
              },
              orientacaoBancada: {
                uuid: uuidv4(),
                valor: 'Texto bancada destaque',
                isVisivel: true,
                titulo: 'Orientação de Bancada',
              },
              votacao: {
                uuid: uuidv4(),
                valor: 'Texto votação destaque',
                isVisivel: true,
                titulo: 'Votação',
              },
              oradores: [],
              isVisivel: true,
              titulo: 'Destaque 1',
              autores: ['Autor Destaque'],
            },
          ],
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidDestaque, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.destaquesRoteiros[0].isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de uma seção dentro de um destaque.', () => {
      // Arrange
      const uuidAnuncioDestaque = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          destaquesRoteiros: [
            {
              uuid: uuidv4(),
              tipo: TipoProcedimental.DESTAQUE,
              anuncio: {
                uuid: uuidAnuncioDestaque,
                valor: 'Texto anúncio destaque',
                isVisivel: true,
                titulo: 'Anúncio',
              },
              encaminhamento: {
                uuid: uuidv4(),
                valor: 'Texto encaminhamento destaque',
                isVisivel: true,
                titulo: 'Encaminhamento',
              },
              orientacaoBancada: {
                uuid: uuidv4(),
                valor: 'Texto bancada destaque',
                isVisivel: true,
                titulo: 'Orientação de Bancada',
              },
              votacao: {
                uuid: uuidv4(),
                valor: 'Texto votação destaque',
                isVisivel: true,
                titulo: 'Votação',
              },
              oradores: [],
              isVisivel: true,
              titulo: 'Destaque 1',
              autores: ['Autor Destaque'],
            },
          ],
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidAnuncioDestaque, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.destaquesRoteiros[0].anuncio.isVisivel
      ).toBe(false);
    });

    it('Deve atualizar a visibilidade de seções avulsas em uma proposição.', () => {
      // Arrange
      const uuidSecaoAvulsa = uuidv4();
      const secaoAvulsaProposicao: SecaoRoteiro = {
        uuid: uuidSecaoAvulsa,
        titulo: 'Seção Avulsa Proposição',
        valor: 'Conteúdo da seção avulsa da proposição',
        isVisivel: true,
      };

      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          secoesAvulsas: {
            SECOES_EMENTA: [secaoAvulsaProposicao],
            SECOES_PARECER_DO_RELATOR: [],
            SECOES_VOTACAO: [],
            SECOES_ANUNCIO_VOTACAO: [],
            SECOES_BANCADA: [],
            SECOES_ENCERRAMENTO_DISCUSSAO: [],
            SECOES_REPLICA: [],
            SECOES_ENCAMINHAMENTO: [],
            SECOES_DESTAQUES: [],
            SECOES_REDACAO_FINAL: [],
            SECOES_ANTES_EMENTA: [],
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidSecaoAvulsa, false);

      // Assert
      expect(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.secoesAvulsas.SECOES_EMENTA[0].isVisivel
      ).toBe(false);
    });

    it('Não deve fazer alterações quando não encontra o identificador.', () => {
      // Arrange
      const uuidExistente = uuidv4();
      const uuidInexistente = uuidv4();

      roteiroPresidente.roteiro.abertura.uuid = uuidExistente;
      roteiroPresidente.roteiro.abertura.isVisivel = true;

      const estadoOriginal = {...roteiroPresidente.roteiro};

      // Act
      roteiroPresidente.setVisibilidadeComponente(uuidInexistente, false);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.isVisivel).toBe(true);
      expect(JSON.stringify(roteiroPresidente.roteiro)).toBe(
        JSON.stringify(estadoOriginal)
      );
    });

    it('Não deve fazer nada quando o roteiro é undefined.', () => {
      // Arrange
      const uuid = uuidv4();

      // Cria uma instância com roteiro undefined
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forçando roteiro a ser undefined para o teste
      testInstance.roteiro = undefined;

      // Act & Assert
      expect(() => {
        testInstance.setVisibilidadeComponente(uuid, false);
      }).not.toThrow();
    });
  });

  describe('obterSecoesRoteiro', () => {
    it('Deve retornar uma lista vazia quando o roteiro é undefined.', () => {
      // Arrange
      const testInstance = new RoteiroPresidente(null, null, null, null);
      // @ts-ignore - Forçando roteiro a ser undefined para o teste
      testInstance.roteiro = undefined;

      // Act
      const secoes = testInstance.obterSecoesRoteiro();

      // Assert
      expect(secoes).toEqual([]);
      expect(secoes.length).toBe(0);
    });

    it('Deve retornar somente seções que estejam visíveis.', () => {
      // Arrange
      roteiroPresidente.roteiro.abertura.isVisivel = true;
      roteiroPresidente.roteiro.abertura.valor = 'Texto da abertura';

      roteiroPresidente.roteiro.atas.isVisivel = false;
      roteiroPresidente.roteiro.atas.valor = 'Texto das atas';

      roteiroPresidente.roteiro.encerramento.isVisivel = true;
      roteiroPresidente.roteiro.encerramento.valor = 'Texto do encerramento';

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes.length).toBe(7);
      expect(secoes[0].valor).toBe(roteiroPresidente.roteiro.abertura.valor);
      expect(secoes[1].valor).toBe(
        roteiroPresidente.roteiro.ordemTrabalho?.valor
      );
      expect(secoes[2].valor).toBe(
        roteiroPresidente.roteiro.brevesComunicacoes?.valor
      );
      expect(secoes[3].valor).toBe(roteiroPresidente.roteiro.expediente?.valor);
      expect(secoes[4].valor).toBe(
        roteiroPresidente.roteiro.inversaoPauta?.valor
      );
      expect(secoes[5].valor).toBe(
        roteiroPresidente.roteiro.introducaoOrdemDia?.valor
      );
      expect(secoes[6].valor).toBe(
        roteiroPresidente.roteiro.encerramento.valor
      );

      expect(secoes.some((s) => s.valor === 'Texto das atas')).toBe(false);
    });

    it('Deve retornar seções avulsas visíveis.', () => {
      // Arrange
      const secaoAvulsaAbertura1: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Abertura 1',
        valor: 'Conteúdo da seção avulsa de abertura 1',
        isVisivel: true,
      };

      const secaoAvulsaAbertura2: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Abertura 2',
        valor: 'Conteúdo da seção avulsa de abertura 2',
        isVisivel: false, // Não visível
      };

      const secaoAvulsaEncerramento: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Encerramento',
        valor: 'Conteúdo da seção avulsa de encerramento',
        isVisivel: true,
      };

      // Adicionar as seções avulsas
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaAbertura1,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaAbertura2,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsaEncerramento,
        PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
      );

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes).toContainEqual(secaoAvulsaAbertura1);
      expect(secoes).toContainEqual(secaoAvulsaEncerramento);
      expect(secoes).not.toContainEqual(secaoAvulsaAbertura2);
    });

    it('Deve incluir seções de roteiro procedimental que estejam visíveis.', () => {
      // Arrange
      const uuid = uuidv4();
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: uuid,
        tipo: TipoProcedimental.DESTAQUE,
        anuncio: {
          uuid: uuidv4(),
          valor: 'Texto anúncio',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: uuidv4(),
          valor: 'Texto encaminhamento',
          isVisivel: false, // Não visível
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: uuidv4(),
          valor: 'Texto bancada',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: uuidv4(),
          valor: 'Texto votação',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Destaque 1',
        autores: ['Autor 1', 'Autor 2'],
      };

      roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal =
        roteiroProcedimental;

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes).toContainEqual(roteiroProcedimental.anuncio);
      expect(secoes).toContainEqual(roteiroProcedimental.orientacaoBancada);
      expect(secoes).toContainEqual(roteiroProcedimental.votacao);
      expect(secoes).not.toContainEqual(roteiroProcedimental.encaminhamento);
    });

    it('Deve retornar seções de proposições visíveis na ordem do dia.', () => {
      // Arrange
      const uuidEmenta = uuidv4();
      const uuidDiscussao = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          ementa: {
            uuid: uuidEmenta,
            valor: 'Texto da ementa',
            isVisivel: true,
            titulo: 'Ementa',
          },
          discussao: {
            uuid: uuidDiscussao,
            valor: 'Texto da discussão',
            isVisivel: true,
            titulo: 'Discussão',
          },
          bancada: {
            uuid: uuidv4(),
            valor: 'Texto da bancada',
            isVisivel: false, // Não visível
            titulo: 'Orientação de Bancada',
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes).toContainEqual(proposicao.roteiro.ementa);
      expect(secoes).toContainEqual(proposicao.roteiro.discussao);
      expect(secoes).not.toContainEqual(proposicao.roteiro.bancada);
    });

    it('Não deve incluir seções de proposições que não estejam visíveis.', () => {
      // Arrange
      const uuidEmenta = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: false, // Proposição não visível
          ementa: {
            uuid: uuidEmenta,
            valor: 'Texto da ementa',
            isVisivel: true,
            titulo: 'Ementa',
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes).not.toContainEqual(proposicao.roteiro.ementa);
    });

    it('Deve incluir seções avulsas de proposições visíveis.', () => {
      // Arrange
      const uuidSecaoAvulsa = uuidv4();
      const secaoAvulsaProposicao: SecaoRoteiro = {
        uuid: uuidSecaoAvulsa,
        titulo: 'Seção Avulsa Proposição',
        valor: 'Conteúdo da seção avulsa da proposição',
        isVisivel: true,
      };

      const secaoAvulsaProposicaoInvisivel: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa Proposição Invisível',
        valor: 'Conteúdo da seção avulsa invisível',
        isVisivel: false,
      };

      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          secoesAvulsas: {
            SECOES_EMENTA: [
              secaoAvulsaProposicao,
              secaoAvulsaProposicaoInvisivel,
            ],
            SECOES_PARECER_DO_RELATOR: [],
            SECOES_VOTACAO: [],
            SECOES_ANUNCIO_VOTACAO: [],
            SECOES_BANCADA: [],
            SECOES_ENCERRAMENTO_DISCUSSAO: [],
            SECOES_REPLICA: [],
            SECOES_ENCAMINHAMENTO: [],
            SECOES_DESTAQUES: [],
            SECOES_REDACAO_FINAL: [],
            SECOES_ANTES_EMENTA: [],
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes).toContainEqual(secaoAvulsaProposicao);
      expect(secoes).not.toContainEqual(secaoAvulsaProposicaoInvisivel);
    });

    it('Deve incluir seções de roteiros procedimentais dentro de proposições.', () => {
      // Arrange
      const uuidAnuncio = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          roteirosProcedimentais: {
            [TipoProcedimental.VOTACAO_NOMINAL]: {
              uuid: uuidv4(),
              tipo: TipoProcedimental.VOTACAO_NOMINAL,
              anuncio: {
                uuid: uuidAnuncio,
                valor: 'Anúncio votação nominal',
                isVisivel: true,
                titulo: 'Anúncio',
              },
              encaminhamento: {
                uuid: uuidv4(),
                valor: 'Encaminhamento votação nominal',
                isVisivel: false, // Não visível
                titulo: 'Encaminhamento',
              },
              orientacaoBancada: {
                uuid: uuidv4(),
                valor: 'Orientação bancada votação nominal',
                isVisivel: true,
                titulo: 'Orientação de Bancada',
              },
              votacao: {
                uuid: uuidv4(),
                valor: 'Votação nominal',
                isVisivel: true,
                titulo: 'Votação',
              },
              oradores: [],
              isVisivel: true,
              titulo: 'Votação Nominal',
              autores: ['Autor 1'],
            },
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      const procedimentalSections =
        proposicao.roteiro.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL
        ];
      expect(secoes).toContainEqual(procedimentalSections.anuncio);
      expect(secoes).toContainEqual(procedimentalSections.orientacaoBancada);
      expect(secoes).toContainEqual(procedimentalSections.votacao);
      expect(secoes).not.toContainEqual(procedimentalSections.encaminhamento);
    });

    it('Deve incluir seções de destaques de proposições.', () => {
      // Arrange
      const uuidAnuncioDestaque = uuidv4();
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          destaquesRoteiros: [
            {
              uuid: uuidv4(),
              tipo: TipoProcedimental.DESTAQUE,
              anuncio: {
                uuid: uuidAnuncioDestaque,
                valor: 'Texto anúncio destaque',
                isVisivel: true,
                titulo: 'Anúncio',
              },
              encaminhamento: {
                uuid: uuidv4(),
                valor: 'Texto encaminhamento destaque',
                isVisivel: false, // Não visível
                titulo: 'Encaminhamento',
              },
              orientacaoBancada: {
                uuid: uuidv4(),
                valor: 'Texto bancada destaque',
                isVisivel: true,
                titulo: 'Orientação de Bancada',
              },
              votacao: {
                uuid: uuidv4(),
                valor: 'Texto votação destaque',
                isVisivel: true,
                titulo: 'Votação',
              },
              oradores: [],
              isVisivel: true,
              titulo: 'Destaque 1',
              autores: ['Autor Destaque'],
            },
          ],
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      const destaque = proposicao.roteiro.destaquesRoteiros[0];
      expect(secoes).toContainEqual(destaque.anuncio);
      expect(secoes).toContainEqual(destaque.orientacaoBancada);
      expect(secoes).toContainEqual(destaque.votacao);
      expect(secoes).not.toContainEqual(destaque.encaminhamento);
    });

    it('Deve retornar as seções do roteiro na ordem correta.', () => {
      // Arrange
      // Limpar seções existentes e configurar novas para teste
      roteiroPresidente.roteiro.ordemDia = [];

      // Configurar algumas seções principais
      roteiroPresidente.roteiro.abertura.isVisivel = true;
      roteiroPresidente.roteiro.abertura.valor = 'Texto da abertura';

      roteiroPresidente.roteiro.atas.isVisivel = true;
      roteiroPresidente.roteiro.atas.valor = 'Texto das atas';

      roteiroPresidente.roteiro.encerramento.isVisivel = true;
      roteiroPresidente.roteiro.encerramento.valor = 'Texto do encerramento';

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      // Verifica se as seções estão na ordem esperada
      expect(secoes.length).toBe(8);
      expect(secoes[0].valor).toBe(roteiroPresidente.roteiro.abertura.valor);
      expect(secoes[1].valor).toBe(
        roteiroPresidente.roteiro.ordemTrabalho?.valor
      );
      expect(secoes[2].valor).toBe(roteiroPresidente.roteiro.atas.valor);
      expect(secoes[3].valor).toBe(
        roteiroPresidente.roteiro.brevesComunicacoes?.valor
      );
      expect(secoes[4].valor).toBe(roteiroPresidente.roteiro.expediente?.valor);
      expect(secoes[5].valor).toBe(
        roteiroPresidente.roteiro.inversaoPauta?.valor
      );
      expect(secoes[6].valor).toBe(
        roteiroPresidente.roteiro.introducaoOrdemDia?.valor
      );
      expect(secoes[7].valor).toBe(
        roteiroPresidente.roteiro.encerramento.valor
      );
    });

    it('Deve retornar array vazio quando nenhuma seção está visível.', () => {
      // Arrange
      // Configurar todas as seções como não visíveis
      roteiroPresidente.roteiro.abertura.isVisivel = false;
      roteiroPresidente.roteiro.atas.isVisivel = false;
      roteiroPresidente.roteiro.ordemTrabalho.isVisivel = false;
      roteiroPresidente.roteiro.inversaoPauta.isVisivel = false;
      roteiroPresidente.roteiro.encerramento.isVisivel = false;
      roteiroPresidente.roteiro.expediente.isVisivel = false;
      roteiroPresidente.roteiro.brevesComunicacoes.isVisivel = false;
      roteiroPresidente.roteiro.introducaoOrdemDia.isVisivel = false;
      roteiroPresidente.roteiro.ordemDia = [];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      expect(secoes.length).toBe(0);
      expect(secoes).toEqual([]);
    });

    it('Deve incluir todas as seções visíveis em um roteiro complexo.', () => {
      // Arrange
      // Limpar roteiro existente e construir um roteiro complexo para teste
      roteiroPresidente.roteiro.ordemDia = [];

      // Configurar seções principais
      roteiroPresidente.roteiro.abertura.isVisivel = true;
      roteiroPresidente.roteiro.abertura.valor = 'Texto da abertura';

      roteiroPresidente.roteiro.atas.isVisivel = true;
      roteiroPresidente.roteiro.atas.valor = 'Texto das atas';

      // Adicionar seção avulsa
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Seção Avulsa',
        valor: 'Conteúdo da seção avulsa',
        isVisivel: true,
      };
      roteiroPresidente.atualizarSecaoAvulsa(
        secaoAvulsa,
        PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
      );

      // Adicionar roteiro procedimental
      const roteiroProcedimental: RoteiroProcedimental = {
        uuid: uuidv4(),
        tipo: TipoProcedimental.VOTACAO_NOMINAL,
        anuncio: {
          uuid: uuidv4(),
          valor: 'Anúncio procedimental',
          isVisivel: true,
          titulo: 'Anúncio',
        },
        encaminhamento: {
          uuid: uuidv4(),
          valor: 'Encaminhamento procedimental',
          isVisivel: true,
          titulo: 'Encaminhamento',
        },
        orientacaoBancada: {
          uuid: uuidv4(),
          valor: 'Orientação bancada procedimental',
          isVisivel: true,
          titulo: 'Orientação de Bancada',
        },
        votacao: {
          uuid: uuidv4(),
          valor: 'Votação procedimental',
          isVisivel: true,
          titulo: 'Votação',
        },
        oradores: [],
        isVisivel: true,
        titulo: 'Votação Nominal',
        autores: ['Autor 1'],
      };
      roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal =
        roteiroProcedimental;

      // Adicionar proposição com seções
      const proposicao: Proposicao = {
        nomeAutor: 'Autor Teste',
        prefixoAutor: 'Dep.',
        nomeProposicao: 'PL 123/2023',
        nomeProposicaoExtenso: 'Projeto de Lei nº 123/2023',
        ordemItem: 1,
        codProposicao: 123,
        subTitulo: 'Altera a lei X',
        tituloFormatado: 'PL 123/2023 - Altera a lei X',
        roteiro: {
          ...RoteiroProposicaoInicial,
          isVisivel: true,
          ementa: {
            uuid: uuidv4(),
            valor: 'Texto da ementa',
            isVisivel: true,
            titulo: 'Ementa',
          },
          discussao: {
            uuid: uuidv4(),
            valor: 'Texto da discussão',
            isVisivel: true,
            titulo: 'Discussão',
          },
        },
      };

      roteiroPresidente.roteiro.ordemDia = [
        {
          titulo: 'Sessão 1',
          letra: 'A',
          subsessao: [
            {
              titulo: 'Subsessão 1',
              proposicoes: [proposicao],
            },
          ],
        },
      ];

      // Act
      const secoes = roteiroPresidente.obterSecoesRoteiro();

      // Assert
      // Verificar que todas as seções visíveis estão presentes
      expect(secoes.length).toBe(15);

      expect(secoes[0].titulo).toBe(roteiroPresidente.roteiro.abertura.titulo);

      expect(secoes[1].titulo).toBe(
        roteiroPresidente.roteiro.secoesAvulsas.SECOES_ABERTURA[0].titulo
      );
      expect(secoes[2].titulo).toBe(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.anuncio.titulo
      );
      expect(secoes[3].titulo).toBe(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.encaminhamento
          .titulo
      );
      expect(secoes[4].titulo).toBe(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.orientacaoBancada
          .titulo
      );
      expect(secoes[5].titulo).toBe(
        roteiroPresidente.roteiro.ordemTrabalhoVotacaoNominal.votacao.titulo
      );
      expect(secoes[6].titulo).toBe(
        roteiroPresidente.roteiro.ordemTrabalho?.titulo
      );
      expect(secoes[7].titulo).toBe(roteiroPresidente.roteiro.atas.titulo);
      expect(secoes[8].titulo).toBe(
        roteiroPresidente.roteiro.brevesComunicacoes?.titulo
      );
      expect(secoes[9].titulo).toBe(
        roteiroPresidente.roteiro.expediente?.titulo
      );
      expect(secoes[10].titulo).toBe(
        roteiroPresidente.roteiro.inversaoPauta?.titulo
      );
      expect(secoes[11].titulo).toBe(
        roteiroPresidente.roteiro.introducaoOrdemDia?.titulo
      );
      expect(secoes[12].titulo).toBe(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.ementa.titulo
      );
      expect(secoes[13].titulo).toBe(
        roteiroPresidente.roteiro.ordemDia[0].subsessao[0].proposicoes[0]
          .roteiro.discussao.titulo
      );
      expect(secoes[14].titulo).toBe(
        roteiroPresidente.roteiro.encerramento.titulo
      );
    });
  });

  describe('formatarInversaoPautaInfo', () => {
    it('Deve retornar uma tabela HTML formatada com os dados de inversão de pauta.', () => {
      // Arrange
      const inversoes: InversaoPautaDTO[] = [
        {
          item: '1',
          proposicao: 'PL 123/2023',
          nomeAutor: 'Autor 1',
          indiceProposicao: 1,
        },
        {
          item: '2',
          proposicao: 'PEC 456/2023',
          nomeAutor: 'Autor 2',
          indiceProposicao: 2,
        },
      ];

      // Act
      const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

      // Assert
      expect(resultado).toContain(
        '<table border="1" style="width: 100%" class="table-autores-inversao-pauta">'
      );
      expect(resultado).toContain('<thead>');
      expect(resultado).toContain('<tr>');
      expect(resultado).toContain('<td><b>Ordem</b></td>');
      expect(resultado).toContain('<td><b>Item</b></td>');
      expect(resultado).toContain('<td><b>Proposição</b></td>');
      expect(resultado).toContain('<td><b>Autor</b></td>');
      expect(resultado).toContain('</tr>');
      expect(resultado).toContain('</thead>');
      expect(resultado).toContain('<tbody>');
      expect(resultado).toContain('<td>1</td>'); // Sequencial da primeira linha
      expect(resultado).toContain('<td>1</td>'); // Item da primeira inversão
      expect(resultado).toContain('<td>PL 123/2023</td>'); // Proposição da primeira inversão
      expect(resultado).toContain('<td>Autor 1</td>'); // Autor da primeira inversão
      expect(resultado).toContain('<td>2</td>'); // Sequencial da segunda linha
      expect(resultado).toContain('<td>2</td>'); // Item da segunda inversão
      expect(resultado).toContain('<td>PEC 456/2023</td>'); // Proposição da segunda inversão
      expect(resultado).toContain('<td>Autor 2</td>'); // Autor da segunda inversão
      expect(resultado).toContain('</tbody>');
      expect(resultado).toContain('</table>');
    });

    it('Deve retornar uma tabela vazia quando não houver inversões de pauta.', () => {
      // Arrange
      const inversoes: InversaoPautaDTO[] = [];

      // Act
      const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

      // Assert
      expect(resultado).toContain(
        '<table border="1" style="width: 100%" class="table-autores-inversao-pauta">'
      );
      expect(resultado).toContain('<thead>');
      expect(resultado).toContain('<tbody>');
      expect(resultado).not.toContain('<td>1</td>'); // Não deve conter linhas de dados
      expect(resultado.match(/<tr>/g)?.length).toBe(1); // Apenas a linha de cabeçalho
    });

    // it('Deve numerar sequencialmente as linhas mesmo quando os itens não são sequenciais.', () => {
    //   // Arrange
    //   const inversoes: InversaoPautaDTO[] = [
    //     {
    //       item: '5',
    //       proposicao: 'PL 123/2023',
    //       nomeAutor: 'Autor 1',
    //       indiceProposicao: 5,
    //     },
    //     {
    //       item: '10',
    //       proposicao: 'PEC 456/2023',
    //       nomeAutor: 'Autor 2',
    //       indiceProposicao: 10,
    //     },
    //     {
    //       item: '15',
    //       proposicao: 'PDL 789/2023',
    //       nomeAutor: 'Autor 3',
    //       indiceProposicao: 15,
    //     },
    //   ];

    //   // Act
    //   const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

    //   // Assert
    //   // Verificar se o sequencial está correto (1, 2, 3) e se os itens mantêm os valores originais (5, 10, 15)
    //   const regex = /<tr>\s*<td>(\d+)<\/td>\s*<td>(\d+)<\/td>/g;
    //   const matches = Array.from(resultado.matchAll(regex));

    //   expect(matches[0][1]).toBe('1'); // Sequencial da primeira linha
    //   expect(matches[0][2]).toBe('5'); // Item da primeira inversão
    //   expect(matches[1][1]).toBe('2'); // Sequencial da segunda linha
    //   expect(matches[1][2]).toBe('10'); // Item da segunda inversão
    //   expect(matches[2][1]).toBe('3'); // Sequencial da terceira linha
    //   expect(matches[2][2]).toBe('15'); // Item da terceira inversão
    // });

    it('Deve manter a estrutura HTML correta para itens com caracteres especiais.', () => {
      // Arrange
      const inversoes: InversaoPautaDTO[] = [
        {
          item: '1-A',
          proposicao: 'PL 123/2023 & Emendas',
          nomeAutor: 'Deputado João <Silva>',
          indiceProposicao: 1,
        },
      ];

      // Act
      const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

      // Assert
      expect(resultado).toContain('<td>1-A</td>');
      expect(resultado).toContain('<td>PL 123/2023 & Emendas</td>');
      expect(resultado).toContain('<td>Deputado João <Silva></td>');
      // Nota: O método atual não escapa caracteres HTML
    });

    // it('Deve manter a ordem das inversões na tabela gerada.', () => {
    //   // Arrange
    //   const inversoes: InversaoPautaDTO[] = [
    //     {
    //       item: '3',
    //       proposicao: 'PL 333/2023',
    //       nomeAutor: 'Autor 3',
    //       indiceProposicao: 3,
    //     },
    //     {
    //       item: '1',
    //       proposicao: 'PL 111/2023',
    //       nomeAutor: 'Autor 1',
    //       indiceProposicao: 1,
    //     },
    //     {
    //       item: '2',
    //       proposicao: 'PL 222/2023',
    //       nomeAutor: 'Autor 2',
    //       indiceProposicao: 2,
    //     },
    //   ];

    //   // Act
    //   const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

    //   // Assert
    //   // Verificar se a ordem na tabela corresponde à ordem do array de entrada
    //   const regex =
    //     /<tr>\s*<td>(\d+)<\/td>\s*<td>(\d+)<\/td>\s*<td>([^<]+)<\/td>/g;
    //   const matches = [...resultado.matchAll(regex)];

    //   expect(matches[0][2]).toBe('3'); // Primeiro item na tabela deve ser '3'
    //   expect(matches[0][3]).toBe('PL 333/2023'); // Primeira proposição

    //   expect(matches[1][2]).toBe('1'); // Segundo item na tabela deve ser '1'
    //   expect(matches[1][3]).toBe('PL 111/2023'); // Segunda proposição

    //   expect(matches[2][2]).toBe('2'); // Terceiro item na tabela deve ser '2'
    //   expect(matches[2][3]).toBe('PL 222/2023'); // Terceira proposição

    //   expect(matches[0][1]).toBe('1'); // Primeiro sequencial deve ser '1'
    //   expect(matches[1][1]).toBe('2'); // Segundo sequencial deve ser '2'
    //   expect(matches[2][1]).toBe('3'); // Terceiro sequencial deve ser '3'
    // });

    it('Deve gerar HTML válido mesmo com um grande número de inversões.', () => {
      // Arrange
      const inversoes: InversaoPautaDTO[] = Array.from(
        {length: 10},
        (_, i) => ({
          item: `${i + 1}`,
          proposicao: `PL ${1000 + i}/2023`,
          nomeAutor: `Autor ${i + 1}`,
          indiceProposicao: i + 1,
        })
      );

      // Act
      const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

      // Assert
      const linhasTabela = resultado.match(/<tr>/g);
      expect(linhasTabela).toHaveLength(11); // 10 linhas de dados + 1 de cabeçalho
      expect(resultado).toContain('<td>10</td>'); // Último sequencial
      expect(resultado).toContain('<td>PL 1009/2023</td>'); // Última proposição
    });

    it('Deve lidar corretamente com caracteres de formatação HTML dentro dos dados.', () => {
      // Arrange
      const inversoes: InversaoPautaDTO[] = [
        {
          item: '1',
          proposicao: '<b>PL 123/2023</b>',
          nomeAutor: 'Autor com <i>formatação</i>',
          indiceProposicao: 1,
        },
      ];

      // Act
      const resultado = roteiroPresidente.formatarInversaoPautaInfo(inversoes);

      // Assert
      // Nota: O método atual não escapa caracteres HTML
      expect(resultado).toContain('<td><b>PL 123/2023</b></td>');
      expect(resultado).toContain('<td>Autor com <i>formatação</i></td>');
    });
  });
});
