import {describe, it, expect, beforeEach} from 'vitest';
import RoteiroPresidente, {PosSecaoAvulsaoRoteiro} from './roteiro';
import {v4 as uuidv4} from 'uuid';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {
  Proposicao,
  RoteiroProposicaoInicial,
} from '@/views/ordemDia/types/Proposicao';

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

    it('should mark the proposition as manually added', () => {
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

    it('should do nothing if the roteiro or ordemDia is undefined', () => {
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

    it('should add multiple propositions to the rascunho section correctly', () => {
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
