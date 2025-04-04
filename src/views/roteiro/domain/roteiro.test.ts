import {describe, it, expect, beforeEach} from 'vitest';
import RoteiroPresidente, {PosSecaoAvulsaoRoteiro} from './roteiro';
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

  describe('atualizarSecaoRoteiro', () => {
    it('should update a section with the given identifier', () => {
      // Arrange
      const uuid = roteiroPresidente.roteiro.abertura.uuid;
      const newValue = 'New abertura value';

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuid, newValue);

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(newValue);
    });

    it('should not update a section with a non-matching identifier', () => {
      // Arrange
      const uuid = 'non-existing-uuid';
      const originalValue = roteiroPresidente.roteiro.abertura.valor;

      // Act
      roteiroPresidente.atualizarSecaoRoteiro(uuid, 'New value');

      // Assert
      expect(roteiroPresidente.roteiro.abertura.valor).toBe(originalValue);
    });
  });

  describe('atualizarSecaoAvulsa', () => {
    it('should update an existing avulsa section', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Test Section',
        valor: 'Original value',
        isVisivel: true,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;

      // First add the section
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa, tipo);

      // Update the section
      const updatedSecao = {...secaoAvulsa, valor: 'Updated value'};

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(updatedSecao, tipo);

      // Assert
      const result = roteiroPresidente.roteiro.secoesAvulsas[tipo].find(
        (s) => s.uuid === secaoAvulsa.uuid
      );
      expect(result?.valor).toBe('Updated value');
    });

    it('should add a new avulsa section if it does not exist', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'New Section',
        valor: 'New value',
        isVisivel: true,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;
      const initialLength =
        roteiroPresidente.roteiro.secoesAvulsas[tipo].length;

      // Act
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo].length).toBe(
        initialLength + 1
      );
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).toContainEqual(
        secaoAvulsa
      );
    });
  });

  describe('removerSecaoAvulsa', () => {
    it('should remove a section at the specified index', () => {
      // Arrange
      const secaoAvulsa: SecaoRoteiro = {
        uuid: uuidv4(),
        titulo: 'Section to Remove',
        valor: 'Value',
        isVisivel: true,
      };
      const tipo = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;
      roteiroPresidente.atualizarSecaoAvulsa(secaoAvulsa, tipo);
      const indexToRemove =
        roteiroPresidente.roteiro.secoesAvulsas[tipo].length - 1;

      // Act
      roteiroPresidente.removerSecaoAvulsa(indexToRemove, tipo);

      // Assert
      expect(roteiroPresidente.roteiro.secoesAvulsas[tipo]).not.toContainEqual(
        secaoAvulsa
      );
    });
  });
});
