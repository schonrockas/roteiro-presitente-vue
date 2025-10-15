import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import RegexService from '@/utils/regexService';
import {
  RoteiroPlaceholder,
  RoteiroPresidentePlaceholders,
} from '@/views/modelos/domain/RoteiroPresidentePlaceholders';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {
  ExtraPautaResponseDTO,
  InversaoPautaDTO,
  ProposicaoInvertidaDTO,
} from '@/views/ordemDia/services/ProcedimentalService';
import {
  RoteiroDestaques,
  RoteiroProcedimental,
  TipoProcedimental,
} from '@/views/ordemDia/types/Procedimental';
import {Proposicao, Sessao} from '@/views/ordemDia/types/Proposicao';
import {v4 as uuidv4} from 'uuid';

//TODO [vhsn] apagar classe orgão.
export class Orgao {
  id: number | undefined;
  idOrgaoPai: number | undefined;
  tipoOrgao: number | undefined;
  nome: string | undefined;
  nomePrincipal: string = '';
  apelido: string | undefined;
  sigla: string | undefined;
  ativo: boolean | undefined;
  impremeNumeroAvulsoNaPauta: boolean | undefined;
  codOrgaoLegislativo: number | undefined;
  secretario: string | undefined;
  codLocalReuniao: number | undefined;
  recebeRequerimentos: boolean | undefined;
  recebeEmendas: boolean | undefined;
  recebeTramitacao: boolean | undefined;
  descricaoTipo: string | undefined;
  siglaEApelido: string | undefined;
}

export type Reuniao = {
  codigo: string;
  codOrgao: string;
  titulo: string;
  numero: number;
  numeroLegislatura: number;
  numeroSessaoLegislativa: number;
  tema: string;
  dataReuniao: string;
  tituloDataToString: string;
  codTipoReuniao: number;
  nomeComissao: string;
};

export interface Autor {
  ideCadastro: number;
  nomeParlamentar: string | undefined;
  partidoAtual: string | undefined;
  uf: string | undefined;
  nomePartidoUf: string | undefined;
  cargo: string | undefined;
  label: string | undefined;
}

export interface Autoria {
  autores: Autor[];
  autoriaDeBancada: boolean | undefined;
  numAssinaturasAdicionais: string | undefined;
  imprimirPartidoUf: boolean | undefined;
}

export interface EstadoVisibilidade {
  header: string;
  property: string;
  hidden?: boolean;
}

export enum CategoriaOrgao {
  Plenario = 180,
  Comissao = 1,
  ComissaoTemporaria = 2,
}

export enum TipoEncerramento {
  Encerramento = 'Encerramento',
  Cancelamento = 'Cancelamento',
}

export type TipoListaOradorKeys = keyof typeof TipoListaOrador;

export enum SituacaoOrador {
  CHAMADO = 'chamado',
  FALOU = 'falou',
  INSCRITO = '',
}

export type VisibilidadeComponente = {
  elemento: string;
  visivel: boolean;
};

export enum PosSecaoAvulsaoRoteiro {
  SECOES_ABERTURA = 'SECOES_ABERTURA',
  SECOES_ATAS = 'SECOES_ATAS',
  SECOES_ENCERRAMENTO = 'SECOES_ENCERRAMENTO',
  SECOES_EXPEDIENTE = 'SECOES_EXPEDIENTE',
  SECOES_INVERSAO_PAUTA = 'SECOES_INVERSAO_PAUTA',
  SECOES_POS_ORDEM_DIA = 'SECOES_POS_ORDEM_DIA',
}

export type Roteiro = {
  version: number;
  abertura: SecaoRoteiro;
  apelido: SecaoRoteiro;
  ordemTrabalhoVotacaoNominal?: RoteiroProcedimental;
  ordemTrabalho?: SecaoRoteiro;
  atas: SecaoRoteiro;
  inversaoPauta?: SecaoRoteiro;
  extraPautaVotacaoNominal?: RoteiroProcedimental;
  extraPauta?: SecaoRoteiro;
  encerramento: SecaoRoteiro;
  expediente?: SecaoRoteiro;
  brevesComunicacoes?: SecaoRoteiro;
  introducaoOrdemDia?: SecaoRoteiro;
  ordemDia: Sessao[];
  secoesAvulsas:
    | Record<PosSecaoAvulsaoRoteiro, SecaoRoteiro[]>
    | Record<string, never>;
  tipoCancelamento: string;
  motivoCancelamento?: string;
  uuid: string;
};

export const roteiroPadrao: Roteiro = {
  version: 1.0,
  uuid: '',
  apelido: {
    valor: 'Apelido (substituir)',
    titulo: 'Apelido',
    isVisivel: true,
    uuid: uuidv4(),
  },
  abertura: {
    valor: '',
    titulo: 'Abertura',
    isVisivel: true,
    uuid: uuidv4(),
  },
  ordemTrabalho: {
    valor: '',
    titulo: 'Alteração da Ordem dos Trabalhos',
    isVisivel: true,
    uuid: uuidv4(),
  },
  atas: {
    valor: '',
    titulo: 'Atas',
    isVisivel: true,
    uuid: uuidv4(),
  },
  inversaoPauta: {
    valor: '',
    titulo: 'Inversão de Pauta',
    isVisivel: true,
    uuid: uuidv4(),
  },
  encerramento: {
    valor: '',
    titulo: 'Encerramento',
    isVisivel: true,
    uuid: uuidv4(),
  },
  expediente: {
    valor: '',
    titulo: 'Expediente',
    isVisivel: true,
    uuid: uuidv4(),
  },
  introducaoOrdemDia: {
    valor: '',
    titulo: 'Introdução Ordem do Dia',
    isVisivel: true,
    uuid: uuidv4(),
  },
  brevesComunicacoes: {
    valor: '',
    titulo: 'Breves Comunicações',
    isVisivel: true,
    uuid: uuidv4(),
  },
  ordemDia: [],
  secoesAvulsas: {
    SECOES_ABERTURA: [],
    SECOES_ATAS: [],
    SECOES_ENCERRAMENTO: [],
    SECOES_EXPEDIENTE: [],
    SECOES_INVERSAO_PAUTA: [],
    SECOES_POS_ORDEM_DIA: [],
  },
  tipoCancelamento: '',
  motivoCancelamento: '',
};

export interface OrdemTrabalhoDTO {
  autoresOrdemTrabalho: string[];
  ordemTrabalhoNominal?: RoteiroProcedimental;
}

export default class RoteiroPresidente {
  codRoteiroPresidente: string | null;
  codOrgao: number | null;
  reuniaoSelecionada: SelectOption | null;
  roteiro: Roteiro;
  comissaoSelecionada: SelectOption | null;
  proposicoesList: Proposicao[] = [];
  proposicoesIndex: Map<number, Proposicao> = new Map();

  readonly sessaoRascunho = 'Rascunho';

  constructor(
    codRoteiro: string | null,
    codOrgao: number | null,
    reuniaoSelecionada: SelectOption | null,
    comissaoSelecionada: SelectOption | null,
    roteiro: Roteiro = roteiroPadrao
  ) {
    this.codRoteiroPresidente = codRoteiro;
    this.codOrgao = codOrgao;
    this.reuniaoSelecionada = reuniaoSelecionada;
    this.roteiro = structuredClone(roteiro);
    this.calcProposicoesMap();
    this.comissaoSelecionada = comissaoSelecionada;
  }

  getProposicoesIndex(): Map<number, Proposicao> {
    return this.proposicoesIndex;
  }

  substituirPlaceholders(reuniao: Reuniao): void {
    if (!this.roteiro) return;

    const processarSecao = (secao: SecaoRoteiro | undefined): void => {
      if (!secao || !secao.valor) return;

      let valor = secao.valor;

      // Substituir placeholders
      RoteiroPresidentePlaceholders.forEach((placeholder) => {
        switch (placeholder.placeholder) {
          case '${numeroReuniao}':
            valor = valor.replace(
              new RegExp(
                RegexService.escapeRegExp(placeholder.placeholder),
                'gi'
              ),
              String(reuniao.numero)
            );
            break;
          case '${numeroAta}': {
            // Calcular número da ata (numeroSessaoLegislativa - 1)
            const numeroAta =
              reuniao.numeroSessaoLegislativa &&
              reuniao.numeroSessaoLegislativa > 0
                ? reuniao.numeroSessaoLegislativa - 1
                : 0;
            valor = valor.replace(
              new RegExp(
                RegexService.escapeRegExp(placeholder.placeholder),
                'gi'
              ),
              String(numeroAta)
            );
            break;
          }
          case '${tituloReuniao}':
            valor = valor.replace(
              new RegExp(
                RegexService.escapeRegExp(placeholder.placeholder),
                'gi'
              ),
              reuniao.titulo
            );
            break;
          case '${nomeComissao}':
            valor = valor.replace(
              new RegExp(
                RegexService.escapeRegExp(placeholder.placeholder),
                'gi'
              ),
              reuniao.nomeComissao.toUpperCase()
            );
            break;
          case '${dataReuniao}':
            valor = valor.replace(
              new RegExp(
                RegexService.escapeRegExp(placeholder.placeholder),
                'gi'
              ),
              reuniao.tituloDataToString
            );
            break;
        }
      });

      secao.valor = valor;
    };

    // Função para escapar caracteres especiais em expressões regulares

    // Processar seções principais
    processarSecao(this.roteiro.abertura);
    processarSecao(this.roteiro.apelido);
    processarSecao(this.roteiro.atas);
    processarSecao(this.roteiro.brevesComunicacoes);
    processarSecao(this.roteiro.encerramento);
    processarSecao(this.roteiro.expediente);
    processarSecao(this.roteiro.introducaoOrdemDia);
    processarSecao(this.roteiro.inversaoPauta);
    processarSecao(this.roteiro.ordemTrabalho);

    // Processar seções avulsas
    if (this.roteiro.secoesAvulsas) {
      Object.values(this.roteiro.secoesAvulsas).forEach((secoes) => {
        secoes.forEach((secao) => processarSecao(secao));
      });
    }
  }

  adicionarProposicaoRascunho(proposicao: Proposicao): void {
    if (!this.roteiro?.ordemDia) {
      return;
    }
    let indexRascunho = this.roteiro.ordemDia.findIndex(
      (sessao) => sessao.titulo === this.sessaoRascunho
    );

    if (indexRascunho == -1) {
      indexRascunho =
        this.roteiro.ordemDia.push({
          titulo: this.sessaoRascunho,
          letra: 'X',
          subsessao: [],
        }) - 1;
    }

    if (!this.roteiro.ordemDia[indexRascunho].subsessao.length) {
      this.roteiro.ordemDia[indexRascunho].subsessao.push({
        titulo: '',
        proposicoes: [],
      });
    }
    const proposicoes =
      this.roteiro.ordemDia[indexRascunho].subsessao[0].proposicoes;

    const jaAdicionada = proposicoes.some(
      (p) => p.codProposicao === proposicao.codProposicao
    );

    if (jaAdicionada) {
      throw new Error(
        `A proposição ${proposicao.nomeProposicaoExtenso} já foi adicionada.`
      );
    }

    proposicao.roteiro.adicionadaManualmente = true;

    this.roteiro.ordemDia[indexRascunho].subsessao[0].proposicoes.push(
      proposicao
    );
  }

  obterProposicoesRascunho(): Proposicao[] {
    return (
      this.roteiro?.ordemDia?.find(
        (sessao) => sessao.titulo === this.sessaoRascunho
      )?.subsessao[0]?.proposicoes || []
    );
  }

  calcProposicoesMap(): Map<number, Proposicao> {
    this.proposicoesList = [];
    this.proposicoesIndex = new Map();
    if (!this.roteiro.ordemDia) return this.proposicoesIndex;
    this.roteiro.ordemDia.forEach((sessao) => {
      sessao.subsessao.forEach((subsessao) => {
        subsessao.proposicoes.forEach((proposicao) => {
          this.proposicoesList.push(proposicao);
          this.proposicoesIndex.set(proposicao.codProposicao, proposicao);
        });
      });
    });
    return this.proposicoesIndex;
  }

  replaceLastSegment(input: string, newSegment: string): string {
    const lastAtIndex = input.lastIndexOf('@');

    if (lastAtIndex === -1) {
      return input;
    }

    return input.substring(0, lastAtIndex + 1) + newSegment;
  }

  setUUIDRoteiroProcedimental(
    roteiro: RoteiroProcedimental | RoteiroDestaques,
    newUUID: string
  ): void {
    if (!roteiro) return;
    roteiro.uuid = this.replaceLastSegment(roteiro.uuid, newUUID);

    for (const key in roteiro) {
      if (Object.prototype.hasOwnProperty.call(roteiro, key)) {
        const value = roteiro[key];
        if (this.isSecaoRoteiro(value)) {
          (roteiro[key] as SecaoRoteiro).uuid += `@${roteiro.uuid}`;
        }
      }
    }
  }

  mergeOrdemDia(ordemDiaExterno: Sessao[]): Sessao[] {
    if (!this.roteiro?.ordemDia || !ordemDiaExterno) {
      return [];
    }

    if (this.roteiro.ordemDia.length == 0) {
      this.roteiro.ordemDia = ordemDiaExterno;
      this.calcProposicoesMap();
      return this.roteiro.ordemDia;
    }

    for (const sessaoExterna of ordemDiaExterno) {
      for (const subsessao of sessaoExterna.subsessao) {
        subsessao.proposicoes.forEach((proposicaoExterna) => {
          const proposicaoExistente = this.proposicoesIndex.get(
            proposicaoExterna.codProposicao
          );

          if (proposicaoExistente) {
            proposicaoExistente.roteiro.roteirosProcedimentais =
              proposicaoExterna.roteiro.roteirosProcedimentais;

            const uuidRoteiroProposicaoExistente =
              proposicaoExistente.roteiro.uuid;

            Object.values(TipoProcedimental).forEach((tipoProcedimental) => {
              if (
                proposicaoExistente.roteiro.roteirosProcedimentais[
                  tipoProcedimental
                ]
              ) {
                this.setUUIDRoteiroProcedimental(
                  proposicaoExistente.roteiro.roteirosProcedimentais[
                    tipoProcedimental
                  ],
                  uuidRoteiroProposicaoExistente
                );
              }
            });

            proposicaoExistente.roteiro.destaquesRoteiros =
              proposicaoExterna.roteiro.destaquesRoteiros;

            proposicaoExistente.roteiro.destaquesRoteiros.forEach(
              (roteiroDestaque) => {
                this.setUUIDRoteiroProcedimental(
                  roteiroDestaque,
                  uuidRoteiroProposicaoExistente
                );
              }
            );

            proposicaoExterna.roteiro = proposicaoExistente.roteiro;

            this.proposicoesIndex.delete(proposicaoExterna.codProposicao);
          }
        });
      }
    }

    this.roteiro.ordemDia = ordemDiaExterno;

    if (this.proposicoesIndex.size) {
      this.proposicoesIndex.forEach((proposicao) => {
        if (proposicao.roteiro.adicionadaManualmente) {
          this.adicionarProposicaoRascunho(proposicao);
        }
      });
    }

    this.calcProposicoesMap();

    return this.roteiro.ordemDia;
  }

  atualizarExibicaoOrador(
    idOrador: string,
    exibirApresentacao: boolean,
    jaFalou: boolean,
    chamado: boolean
  ): void {
    const proposicoes = this.proposicoesIndex;
    for (const proposicao of proposicoes.values()) {
      this.atualizarOrador(
        idOrador,
        exibirApresentacao,
        jaFalou,
        chamado,
        Object.values(proposicao.roteiro.oradores).flat()
      );
    }
  }

  atualizarOrador(
    idOrador: string,
    exibirApresentacao: boolean,
    jaFalou: boolean,
    chamado: boolean,
    oradores?: Orador[]
  ): void {
    if (oradores) {
      for (const orador of oradores) {
        if (orador.ideCadastro === idOrador) {
          orador.exibirApresentacao = exibirApresentacao;
          orador.isFalou = jaFalou;
          orador.isChamado = chamado;
        }
      }
    }
  }

  isSecaoRoteiro(value: SecaoRoteiro): boolean {
    return (
      value !== null &&
      value !== undefined &&
      typeof value === 'object' &&
      'uuid' in value &&
      'valor' in value &&
      'isVisivel' in value
    );
  }

  atualizarSecaoAvulsa(
    secaoAvulsa: SecaoRoteiro,
    tipo: PosSecaoAvulsaoRoteiro
  ): void {
    if (!this.roteiro) {
      return;
    }

    const secaoExistente = this.roteiro.secoesAvulsas[tipo].filter(
      (secao) => secao.uuid === secaoAvulsa.uuid
    );
    if (secaoExistente.length > 0) {
      secaoExistente[0].titulo = secaoAvulsa.titulo;
      secaoExistente[0].valor = secaoAvulsa.valor;
    } else {
      this.roteiro.secoesAvulsas[tipo].push(secaoAvulsa);
    }
  }

  removerSecaoAvulsa(indexSecao: number, tipo: PosSecaoAvulsaoRoteiro): void {
    if (!this.roteiro) {
      return;
    }

    this.roteiro.secoesAvulsas[tipo].splice(indexSecao, 1);
  }

  atualizarSecaoRoteiro(identificador: string, valor: string): void {
    if (!this.roteiro) {
      return;
    }

    const updateSecaoRoteiro = (secao: SecaoRoteiro | null): void => {
      if (secao && secao.uuid === identificador) {
        secao.valor = valor;
      }
    };

    //TODO edição simultanea de secaoProcedimental em roteiro.

    for (const key in this.roteiro) {
      if (Object.prototype.hasOwnProperty.call(this.roteiro, key)) {
        const value = this.roteiro[key];
        if (this.isSecaoRoteiro(value)) {
          updateSecaoRoteiro(value);
        }
      }
    }
  }

  setVisibilidadeComponente(identificador: string, visivel: boolean): void {
    if (!this.roteiro) return;
    const updateVisibility = (secao: SecaoRoteiro | null | undefined): void => {
      if (secao && secao.uuid === identificador) {
        secao.isVisivel = visivel;
      }
    };

    const updateVisibilityRoteiroProcedimental = (
      roteiroProcedimental: RoteiroProcedimental | undefined | null
    ): void => {
      if (!roteiroProcedimental) return;
      if (roteiroProcedimental.uuid === identificador) {
        roteiroProcedimental.isVisivel = visivel;
        return;
      }
      updateVisibility(roteiroProcedimental.anuncio);
      updateVisibility(roteiroProcedimental.encaminhamento);
      updateVisibility(roteiroProcedimental.orientacaoBancada);
      updateVisibility(roteiroProcedimental.votacao);
    };

    updateVisibility(this.roteiro?.abertura);
    updateVisibility(this.roteiro?.atas);
    updateVisibility(this.roteiro?.inversaoPauta);
    updateVisibility(this.roteiro?.ordemTrabalho);
    updateVisibilityRoteiroProcedimental(
      this.roteiro?.ordemTrabalhoVotacaoNominal
    );
    updateVisibility(this.roteiro?.expediente);
    updateVisibility(this.roteiro?.brevesComunicacoes);
    updateVisibility(this.roteiro?.introducaoOrdemDia);
    updateVisibility(this.roteiro?.extraPauta);
    updateVisibilityRoteiroProcedimental(
      this.roteiro?.extraPautaVotacaoNominal
    );
    updateVisibility(this.roteiro?.encerramento);

    Object.values(this.roteiro.secoesAvulsas).forEach((secoes) => {
      secoes.forEach(updateVisibility);
    });

    this.roteiro?.ordemDia.forEach((sessao) => {
      sessao.subsessao.forEach((subsessao) => {
        subsessao.proposicoes.forEach((proposicao) => {
          const roteiro = proposicao.roteiro;
          if (roteiro && roteiro.uuid === identificador) {
            roteiro.isVisivel = visivel;
            return;
          }
          updateVisibility(roteiro.parecerDoRelator);
          updateVisibility(roteiro.votacao);
          updateVisibility(roteiro.anuncioVotacao);
          updateVisibility(roteiro.bancada);
          updateVisibility(roteiro.discussao);
          updateVisibility(roteiro.encaminhamento);
          updateVisibility(roteiro.encerramentoDiscussao);
          updateVisibility(roteiro.ementa);
          updateVisibility(roteiro.replica);
          updateVisibility(roteiro.redacaoFinal);

          Object.values(roteiro.secoesAvulsas).forEach((secoes) => {
            secoes.forEach(updateVisibility);
          });

          Object.values(roteiro.roteirosProcedimentais).forEach(
            (procedimental: RoteiroProcedimental) => {
              updateVisibilityRoteiroProcedimental(procedimental);
            }
          );

          roteiro.destaquesRoteiros.forEach((destaque) => {
            if (destaque && destaque.uuid === identificador) {
              destaque.isVisivel = visivel;
            }
            updateVisibility(destaque.conteudo);
            updateVisibility(destaque.votacaoNominal);
            updateVisibility(destaque.votacao);
          });
        });
      });
    });
  }

  obterSecoesRoteiro(): SecaoRoteiro[] {
    const secoesRoteiro: SecaoRoteiro[] = [];

    const {roteiro} = this;

    if (!roteiro) {
      return secoesRoteiro;
    }

    const addSecaoSeVisivel = (secao: SecaoRoteiro | undefined): void => {
      if (secao && secao.isVisivel) {
        secoesRoteiro.push(secao);
      }
    };

    const addSecoesSeVisiveis = (secoes: SecaoRoteiro[]): void => {
      if (secoes && secoes.length > 0) {
        secoesRoteiro.push(...secoes.filter((s) => s.isVisivel));
      }
    };

    const addSecoesProcedimentais = (
      roteiroProcedimental: RoteiroProcedimental | undefined
    ): void => {
      if (roteiroProcedimental) {
        addSecaoSeVisivel(roteiroProcedimental.anuncio);
        addSecaoSeVisivel(roteiroProcedimental.encaminhamento);
        addSecaoSeVisivel(roteiroProcedimental.orientacaoBancada);
        addSecaoSeVisivel(roteiroProcedimental.votacao);
      }
    };

    addSecaoSeVisivel(roteiro.abertura);
    addSecoesSeVisiveis(roteiro.secoesAvulsas.SECOES_ABERTURA);
    addSecoesProcedimentais(roteiro.ordemTrabalhoVotacaoNominal);
    addSecaoSeVisivel(roteiro.ordemTrabalho);
    addSecaoSeVisivel(roteiro.atas);
    addSecoesSeVisiveis(roteiro.secoesAvulsas.SECOES_ATAS);
    addSecaoSeVisivel(roteiro.brevesComunicacoes);
    addSecaoSeVisivel(roteiro.expediente);
    addSecoesSeVisiveis(roteiro.secoesAvulsas.SECOES_EXPEDIENTE);
    addSecaoSeVisivel(roteiro.inversaoPauta);
    addSecoesSeVisiveis(roteiro.secoesAvulsas.SECOES_INVERSAO_PAUTA);
    addSecaoSeVisivel(roteiro.introducaoOrdemDia);
    addSecoesProcedimentais(roteiro.extraPautaVotacaoNominal);
    addSecaoSeVisivel(roteiro.extraPauta);

    this.roteiro.ordemDia.forEach((sessao) => {
      sessao.subsessao.forEach((subsessao) => {
        subsessao.proposicoes.forEach((proposicao) => {
          if (proposicao.roteiro.isVisivel) {
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_ANTES_EMENTA
            );
            addSecaoSeVisivel(proposicao.roteiro.ementa);
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
              ]
            );
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.RETIRADA_PAUTA
              ]
            );
            addSecoesSeVisiveis(proposicao.roteiro.secoesAvulsas.SECOES_EMENTA);

            addSecaoSeVisivel(proposicao.roteiro.parecerDoRelator);
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
              ]
            );
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.ADIAMENTO_DISCUSSAO
              ]
            );
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_PARECER_DO_RELATOR
            );

            addSecaoSeVisivel(proposicao.roteiro.discussao);
            addSecaoSeVisivel(proposicao.roteiro.encerramentoDiscussao);
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_ENCERRAMENTO_DISCUSSAO
            );
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
              ]
            );
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.ADIAMENTO_VOTACAO
              ]
            );
            addSecaoSeVisivel(proposicao.roteiro.anuncioVotacao);
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_ANUNCIO_VOTACAO
            );
            addSecaoSeVisivel(proposicao.roteiro.encaminhamento);
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_ENCAMINHAMENTO
            );
            addSecoesProcedimentais(
              proposicao.roteiro.roteirosProcedimentais[
                TipoProcedimental.VOTACAO_NOMINAL
              ]
            );
            addSecaoSeVisivel(proposicao.roteiro.bancada);
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_BANCADA
            );
            addSecaoSeVisivel(proposicao.roteiro.votacao);
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_VOTACAO
            );
            proposicao.roteiro.destaquesRoteiros.forEach((destaque) => {
              addSecaoSeVisivel(destaque.votacaoNominal);
              addSecaoSeVisivel(destaque.conteudo);
              addSecaoSeVisivel(destaque.votacao);
            });
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_DESTAQUES
            );
            addSecaoSeVisivel(proposicao.roteiro.redacaoFinal);
            addSecoesSeVisiveis(
              proposicao.roteiro.secoesAvulsas.SECOES_REDACAO_FINAL
            );
          }
        });
      });
    });
    addSecoesSeVisiveis(roteiro.secoesAvulsas.SECOES_POS_ORDEM_DIA);
    addSecaoSeVisivel(roteiro.encerramento);
    addSecoesSeVisiveis(roteiro.secoesAvulsas.SECOES_ENCERRAMENTO);
    return secoesRoteiro;
  }

  formatarInversaoPautaInfo(inversao: InversaoPautaDTO[]): string {
    return `<table border="1" style="width: 100%" class="table-autores-inversao-pauta">
          <thead>
            <tr>
              <td><b>Ordem</b></td>
              <td><b>Item</b></td>
              <td><b>Proposição</b></td>
              <td><b>Autor</b></td>
            </tr>
          </thead>
          <tbody>
            ${inversao
              .map(
                (item, index) => ` <!-- Adicionado index para sequencial -->
                <tr>
                <td>${index + 1}</td> <!-- Sequencial iniciado em 1 -->
                <td>${item.item}</td>
                <td>${item.proposicao}</td>
                <td>${item.nomeAutor}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>`;
  }

  removerProposicoesOrdemDia(codProposicoes: number[]): void {
    for (let i = 0; i < this.roteiro.ordemDia.length; i++) {
      const sessao = this.roteiro.ordemDia[i];

      for (let j = 0; j < sessao.subsessao.length; j++) {
        const subsessao = sessao.subsessao[j];

        subsessao.proposicoes = subsessao.proposicoes.filter(
          (proposicao) => !codProposicoes.includes(proposicao.codProposicao)
        );
      }

      sessao.subsessao = sessao.subsessao.filter(
        (subsessao) => subsessao.proposicoes.length > 0
      );
    }

    this.roteiro.ordemDia = this.roteiro.ordemDia.filter(
      (sessao) => sessao.subsessao.length > 0
    );
    this.calcProposicoesMap();
  }

  extractTableToTopLevel(html: string): string {
    // Regex para encontrar a tabela
    const tableRegex = /<table[\s\S]*?<\/table>/i;
    const match = html.match(tableRegex);

    if (!match) return html; // Se não houver tabela, retorna original

    const tableHtml = match[0];

    const startIdx = match.index;

    if (!startIdx) return html; // Se não houver índice, retorna original
    const endIdx = startIdx + tableHtml.length;

    let before = html.slice(0, startIdx);
    let after = html.slice(endIdx);

    if (before.includes('<span>')) {
      before += '</span>';
      after = '<span>' + after;
    }

    if (before.includes('<p>')) {
      before += '</p>';
      after = '<p>' + after;
    }
    // Insere a tabela no topo do HTML, antes do restante
    return before + tableHtml + after;
  }

  setTextoInversaoPauta(inversoes: InversaoPautaDTO[]): void {
    if (!this.roteiro.inversaoPauta) return;
    if (inversoes.length === 0) {
      this.roteiro.inversaoPauta.isVisivel = false;
      return;
    }

    const inversoesHtml = this.formatarInversaoPautaInfo(inversoes);

    if (
      this.roteiro.inversaoPauta.valor.includes(
        RoteiroPlaceholder.inversaoPauta
      )
    ) {
      this.roteiro.inversaoPauta.valor = this.extractTableToTopLevel(
        this.roteiro.inversaoPauta.valor.replace(
          RoteiroPlaceholder.inversaoPauta,
          inversoesHtml
        )
      );
    } else {
      this.roteiro.inversaoPauta.valor =
        this.roteiro.inversaoPauta.valor.replace(
          /<table[^>]*>[\s\S]*?<\/table>/,
          inversoesHtml
        );
    }

    this.roteiro.inversaoPauta.isVisivel = true;
  }

  inverterPauta(inversoes: ProposicaoInvertidaDTO[]): void {
    if (inversoes.length === 0) return;

    const sessaoInvertidos: Sessao = {
      titulo: 'Invertidos',
      letra: 'I',
      subsessao: [
        {
          titulo: 'Invertidos',
          proposicoes: [],
        },
      ],
    };

    const codigosPropInvertidas: number[] = [];

    for (
      let i = 0, j = 0;
      i < inversoes.length && j < this.proposicoesList.length;
      i++
    ) {
      const propPautaInvertida = inversoes[i];
      if (
        this.proposicoesList[j].codProposicao !==
        propPautaInvertida.codProposicao
      ) {
        const proposicaoInvertida = this.proposicoesIndex.get(
          propPautaInvertida.codProposicao
        );
        if (proposicaoInvertida) {
          sessaoInvertidos.subsessao[0].proposicoes.push(proposicaoInvertida);
          codigosPropInvertidas.push(propPautaInvertida.codProposicao);
        }
      } else {
        j++;
      }
    }

    this.removerProposicoesOrdemDia(codigosPropInvertidas);

    if (codigosPropInvertidas.length > 0) {
      this.roteiro.ordemDia = [sessaoInvertidos, ...this.roteiro.ordemDia];
      this.calcProposicoesMap();
    }
  }

  setExtraPauta(extraPauta: ExtraPautaResponseDTO): void {
    if (!this.roteiro.extraPauta) return;

    if (extraPauta.extraPautaVotacaoNominal) {
      this.roteiro.extraPautaVotacaoNominal =
        extraPauta.extraPautaVotacaoNominal;
    }

    if (extraPauta.extraPautasRPD.length === 0) {
      this.roteiro.extraPauta.isVisivel = false;
      return;
    }

    for (const rpdExtraPauta of extraPauta.extraPautasRPD) {
      this.roteiro.extraPauta.valor = `<li>${rpdExtraPauta.descricaoFormatada}</li>`;
    }
    this.roteiro.extraPauta.isVisivel = true;
  }

  setOrdemTrabalho(ordemTrabalhoDTO: OrdemTrabalhoDTO): void {
    if (!this.roteiro.ordemTrabalho) return;

    if (ordemTrabalhoDTO.autoresOrdemTrabalho.length === 0) {
      this.roteiro.ordemTrabalho.isVisivel = false;
      return;
    }

    if (
      this.roteiro.ordemTrabalho.valor.includes(
        RoteiroPlaceholder.autorOrdemTrabalho
      )
    ) {
      this.roteiro.ordemTrabalho.valor =
        this.roteiro.ordemTrabalho.valor.replace(
          RoteiroPlaceholder.autorOrdemTrabalho,
          `<ul id='ordemTrabalhoInfo'>${ordemTrabalhoDTO.autoresOrdemTrabalho.join(', ')}</ul>`
        );
    } else {
      this.roteiro.ordemTrabalho.valor =
        this.roteiro.ordemTrabalho.valor.replace(
          /<ul[^>]*>[\s\S]*?<\/ul>/,
          `<ul id='ordemTrabalhoInfo'>${ordemTrabalhoDTO.autoresOrdemTrabalho.join(
            ', '
          )}</ul>`
        );
    }

    this.roteiro.ordemTrabalho.isVisivel = true;

    this.roteiro.ordemTrabalhoVotacaoNominal =
      ordemTrabalhoDTO.ordemTrabalhoNominal;
  }
}
