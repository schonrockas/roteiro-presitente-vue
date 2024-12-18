import {RoteiroSlide} from '@/views/roteiro/domain/slideFactory';
import {
  PosSecaoAvulsaoProposicao,
  Proposicao,
} from '@/views/ordemDia/types/Proposicao';
import {
  RoteiroProcedimental,
  TipoProcedimental,
  tipoProcedimentalToTipoListaOrador,
} from '@/views/ordemDia/types/Procedimental';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {v4 as uuidv4} from 'uuid';
import {SelectOption} from '@/components/AutocompleteAsync.vue';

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
}

export enum TipoEncerramento {
  Encerramento = 'Encerramento',
  Cancelamento = 'Cancelamento',
}

export type Sessao = {
  titulo: string;
  letra: string;
  subsessao: Subsessao[];
};

export type Subsessao = {
  titulo: string;
  proposicoes: Proposicao[];
};

export type TipoListaOradorKeys = keyof typeof TipoListaOrador;

export enum SituacaoOrador {
  CHAMADO = 'chamado',
  FALOU = 'falou',
  INSCRITO = '',
}

export type TipoSecaoAvulsaRoteiro =
  | 'secoesAbertura'
  | 'secoesAtas'
  | 'secoesEncerramento'
  | 'secoesLinkExpediente';

export type VisibilidadeComponente = {
  elemento: string;
  visivel: boolean;
};

export type Roteiro = {
  version: number;
  abertura: SecaoRoteiro;
  apelido: SecaoRoteiro;
  atas: SecaoRoteiro;
  encerramento: SecaoRoteiro;
  expediente?: SecaoRoteiro;
  linkExpediente?: SecaoRoteiro;
  brevesComunicacoes?: SecaoRoteiro;
  introducaoOrdemDia?: SecaoRoteiro;
  ordemDia: Sessao[];
  secoesAbertura: SecaoRoteiro[];
  secoesAtas: SecaoRoteiro[];
  secoesEncerramento: SecaoRoteiro[];
  secoesLinkExpediente: SecaoRoteiro[];
  secoesTipoFinalizacao: SecaoRoteiro[];
  tipoCancelamento: string;
};

export const roteiroPadrao: Roteiro = {
  version: 1.0,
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
  atas: {
    valor: '',
    titulo: 'Atas',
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
  linkExpediente: {
    valor: '',
    titulo: 'Link Expediente',
    isVisivel: true,
    uuid: uuidv4(),
  },
  ordemDia: [],
  secoesAbertura: [],
  secoesAtas: [],
  secoesEncerramento: [],
  secoesLinkExpediente: [],
  secoesTipoFinalizacao: [],
  tipoCancelamento: '',
};

export default class RoteiroPresidente {
  codRoteiroPresidente: number | null;
  codOrgao: number | null;
  reuniaoSelecionada: SelectOption | null;
  roteiro: Roteiro;
  comissaoSelecionada: SelectOption | null;

  readonly sessaoRascunho = 'Rascunho';

  constructor(
    codRoteiro: number | null,
    codOrgao: number | null,
    reuniaoSelecionada: SelectOption | null,
    comissaoSelecionada: SelectOption | null,
    roteiro: Roteiro = roteiroPadrao
  ) {
    this.codRoteiroPresidente = codRoteiro;
    this.codOrgao = codOrgao;
    this.reuniaoSelecionada = reuniaoSelecionada;
    this.roteiro = roteiro;
    this.comissaoSelecionada = comissaoSelecionada;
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
      )?.subsessao[0].proposicoes || []
    );
  }

  obterProposicoesMap(): Map<number, Proposicao> {
    const proposicoesMap = new Map<number, Proposicao>();
    this.roteiro?.ordemDia.forEach((sessao) => {
      sessao.subsessao.forEach((subsessao) => {
        subsessao.proposicoes.forEach((proposicao) => {
          proposicoesMap.set(proposicao.codProposicao, proposicao);
        });
      });
    });
    return proposicoesMap;
  }

  mergeOrdemDia(ordemDiaExterno: Sessao[]): Sessao[] {
    if (!this.roteiro?.ordemDia) {
      return [];
    }

    const proposicoesMap = this.obterProposicoesMap();

    if (!proposicoesMap.size) {
      this.roteiro.ordemDia = ordemDiaExterno;
      return this.roteiro.ordemDia;
    }

    for (const sessaoExterna of ordemDiaExterno) {
      for (const subsessao of sessaoExterna.subsessao) {
        subsessao.proposicoes.forEach((proposicaoExterna) => {
          const proposicaoExistente = proposicoesMap.get(
            proposicaoExterna.codProposicao
          );
          if (proposicaoExistente) {
            proposicaoExistente.roteiro.roteirosProcedimentais =
              proposicaoExterna.roteiro.roteirosProcedimentais;
            proposicaoExistente.procedimentais =
              proposicaoExterna.procedimentais;
            proposicaoExterna.roteiro = proposicaoExistente.roteiro;

            proposicoesMap.delete(proposicaoExterna.codProposicao);
          }
        });
      }
    }

    this.roteiro.ordemDia = ordemDiaExterno;

    if (proposicoesMap.size) {
      proposicoesMap.forEach((proposicao) => {
        if (proposicao.roteiro.adicionadaManualmente) {
          this.adicionarProposicaoRascunho(proposicao);
        }
      });
    }

    return this.roteiro.ordemDia;
  }

  obterConteudoSlide(slide: RoteiroSlide): string {
    if (!this.roteiro) {
      return '';
    }

    let conteudoSlide: string | null = '';
    conteudoSlide = this.obterConteudoSlideProcedimental(slide);

    if (conteudoSlide !== null) {
      return conteudoSlide;
    }

    conteudoSlide = this.obterConteudoSlideProposicao(slide);

    if (conteudoSlide !== null) {
      return conteudoSlide;
    }

    if (
      slide.indiceSecaoAvulsa !== null &&
      slide.indiceSecaoAvulsa !== undefined
    ) {
      return this.roteiro[slide.conteudo as TipoSecaoAvulsaRoteiro][
        slide.indiceSecaoAvulsa
      ].valor;
    }

    const campoRoteiroPresidente = this.roteiro[slide.conteudo] as SecaoRoteiro;

    if (campoRoteiroPresidente) {
      return campoRoteiroPresidente.valor;
    }

    return '';
  }

  obterConteudoSlideProcedimental(slide: RoteiroSlide): string | null {
    if (!slide.procedimentalSlide || !slide.proposicaoSlide) {
      return null;
    }

    if (!this.roteiro) {
      return '';
    }

    const {indiceSessao, indiceSubsessao, indiceProposicao} =
      slide.proposicaoSlide;

    const {tipoProcedimental, campoProcedimental, indiceProcedimental} =
      slide.procedimentalSlide;

    const proposicao =
      this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao]
        .proposicoes[indiceProposicao];

    if (tipoProcedimental === TipoProcedimental.DESTAQUE) {
      const destaque =
        proposicao.roteiro.destaquesRoteiros[indiceProcedimental];

      if (campoProcedimental == 'encaminhamento') {
        const oradoresInfo = this.construirHtmlOradores(
          proposicao.roteiro.oradores[
            tipoProcedimentalToTipoListaOrador[TipoProcedimental.DESTAQUE]
          ]?.filter((orador) => destaque?.titulo.includes(orador.nomeDestaque))
        );
        return `<strong>${destaque?.encaminhamento.valor}</strong>
                            </br>${oradoresInfo}`;
      }
      return destaque[campoProcedimental].valor;
    }

    if (proposicao.roteiro.roteirosProcedimentais) {
      if (campoProcedimental == 'encaminhamento') {
        const oradoresInfo = this.construirHtmlOradores(
          proposicao.roteiro.oradores[
            tipoProcedimentalToTipoListaOrador[tipoProcedimental]
          ]
        );
        return `<strong>${
          proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
            .encaminhamento.valor
        }</strong>
                            </br>${oradoresInfo}`;
      }
      return proposicao.roteiro.roteirosProcedimentais[tipoProcedimental][
        campoProcedimental
      ].valor;
    }

    return '';
  }

  obterConteudoSlideProposicao(slide: RoteiroSlide): string | null {
    if (!slide.proposicaoSlide || !slide.proposicaoSlide.campoOrdemDia) {
      return null;
    }
    if (!this.roteiro) {
      return '';
    }
    //Ordem do dia
    const {indiceSessao, indiceSubsessao, indiceProposicao, campoOrdemDia} =
      slide.proposicaoSlide;

    const proposicao =
      this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao]
        .proposicoes[indiceProposicao];

    if (campoOrdemDia === 'ementa') {
      return `<strong>${proposicao.nomeProposicaoExtenso}</strong>
                        </br>${proposicao.roteiro[campoOrdemDia].valor}`;
    }

    const conteudo = proposicao.roteiro[campoOrdemDia]?.valor;

    if (
      slide.indiceSecaoAvulsa !== null &&
      slide.indiceSecaoAvulsa !== undefined
    ) {
      return proposicao.roteiro.secoesAvulsas[
        campoOrdemDia as PosSecaoAvulsaoProposicao
      ][slide.indiceSecaoAvulsa].valor;
    }

    if (campoOrdemDia == 'discussao') {
      const oradoresInfo = this.construirHtmlOradores(
        proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]
      );
      return `${proposicao.roteiro.discussao.valor}</br></br>
                        ${oradoresInfo}</br>
                        ${proposicao.roteiro.encerramentoDiscussao.valor}`;
    }

    if (campoOrdemDia == 'encaminhamento') {
      const oradoresInfo = this.construirHtmlOradores(
        proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]
      );
      return `${proposicao.roteiro.encaminhamento.valor}</br></br>
                        ${oradoresInfo}</br>`;
    }

    return conteudo;
  }

  construirHtmlOradores(oradores: Orador[]): string {
    let oradoresInfo = '';
    if (oradores && oradores.length > 0) {
      oradoresInfo = this.formatarExibicaoOradores(oradores);
    }
    return oradoresInfo;
  }

  formatarExibicaoOradores(oradores: Orador[]): string {
    const oradoresAFavor = oradores.filter(
      (orador) => orador.indFavoravelProposicao
    );
    const oradoresContra = oradores.filter(
      (orador) => !orador.indFavoravelProposicao
    );

    let oradoresInfo = '<div class="oradores-table-container">';
    oradoresInfo += '<table class="oradores-table">';
    oradoresInfo +=
      '<thead><tr><th>Oradores a Favor</th><th>Chamado</th><th>Falou</th><th>Oradores Contra</th><th>Chamado</th><th>Falou</th></tr></thead>';
    oradoresInfo += '<tbody>';

    const maxLength = Math.max(oradoresAFavor.length, oradoresContra.length);
    for (let i = 0; i < maxLength; i++) {
      oradoresInfo += '<tr>';
      oradoresInfo += this.formatarOrador(oradoresAFavor[i], 'a-favor');
      oradoresInfo += this.formatarOrador(oradoresContra[i], 'contra');
      oradoresInfo += '</tr>';
    }

    oradoresInfo += '</tbody></table>';
    oradoresInfo += '</div>';
    return oradoresInfo;
  }

  formatarOrador(orador?: Orador, posicao?: string): string {
    if (!orador) {
      return '<td></td><td></td><td></td>';
    }

    let oradorInfo = `<td class="orador-info ${posicao}">${orador.nomeOradorFormatado}</td>`;
    oradorInfo += `<td class="orador-info ${posicao}">${orador.isChamado ? '✔️' : ''}</td>`;
    oradorInfo += `<td class="orador-info ${posicao}">${orador.isFalou ? '✔️' : ''}</td>`;

    return oradorInfo;
  }

  atualizarExibicaoOrador(
    idOrador: string,
    exibirApresentacao: boolean,
    jaFalou: boolean,
    chamado: boolean
  ): void {
    const proposicoes = this.obterProposicoesMap();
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
      value &&
      typeof value === 'object' &&
      'uuid' in value &&
      'valor' in value &&
      'isVisivel' in value
    );
  }

  atualizarSecaoAvulsa(
    secaoAvulsa: SecaoRoteiro,
    tipo: TipoSecaoAvulsaRoteiro
  ): void {
    if (!this.roteiro) {
      return;
    }

    const secaoExistente = this.roteiro[tipo].filter(
      (secao) => secao.uuid === secaoAvulsa.uuid
    );

    if (secaoExistente.length > 0) {
      secaoExistente[0].titulo = secaoAvulsa.titulo;
      secaoExistente[0].valor = secaoAvulsa.valor;
    } else {
      this.roteiro[tipo].push(secaoAvulsa);
    }
  }

  removerSecaoAvulsa(indexSecao: number, tipo: TipoSecaoAvulsaRoteiro): void {
    if (!this.roteiro) {
      return;
    }

    this.roteiro[tipo].splice(indexSecao, 1);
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
    const updateVisibility = (secao: SecaoRoteiro | null | undefined): void => {
      if (secao && secao.uuid === identificador) {
        secao.isVisivel = visivel;
      }
    };

    updateVisibility(this.roteiro?.abertura);
    updateVisibility(this.roteiro?.linkExpediente);
    updateVisibility(this.roteiro?.atas);
    updateVisibility(this.roteiro?.expediente);
    updateVisibility(this.roteiro?.brevesComunicacoes);
    updateVisibility(this.roteiro?.introducaoOrdemDia);
    updateVisibility(this.roteiro?.encerramento);

    this.roteiro?.secoesAbertura.forEach(updateVisibility);
    this.roteiro?.secoesAtas.forEach(updateVisibility);
    this.roteiro?.secoesEncerramento.forEach(updateVisibility);
    this.roteiro?.secoesLinkExpediente.forEach(updateVisibility);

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
              if (procedimental && procedimental.uuid === identificador) {
                procedimental.isVisivel = visivel;
                return;
              }
              updateVisibility(procedimental.anuncio);
              updateVisibility(procedimental.encaminhamento);
              updateVisibility(procedimental.orientacaoBancada);
              updateVisibility(procedimental.votacao);
            }
          );

          roteiro.destaquesRoteiros.forEach((destaque) => {
            if (destaque && destaque.uuid === identificador) {
              destaque.isVisivel = visivel;
            }
            updateVisibility(destaque.anuncio);
            updateVisibility(destaque.encaminhamento);
            updateVisibility(destaque.orientacaoBancada);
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
      roteiroProcedimental: RoteiroProcedimental
    ): void => {
      if (roteiroProcedimental) {
        addSecaoSeVisivel(roteiroProcedimental.anuncio);
        addSecaoSeVisivel(roteiroProcedimental.encaminhamento);
        addSecaoSeVisivel(roteiroProcedimental.orientacaoBancada);
        addSecaoSeVisivel(roteiroProcedimental.votacao);
      }
    };

    addSecaoSeVisivel(roteiro.abertura);
    addSecoesSeVisiveis(roteiro.secoesAbertura);
    addSecaoSeVisivel(roteiro.atas);
    addSecoesSeVisiveis(roteiro.secoesAtas);
    addSecaoSeVisivel(roteiro.brevesComunicacoes);
    addSecaoSeVisivel(roteiro.expediente);
    addSecaoSeVisivel(roteiro.linkExpediente);
    addSecaoSeVisivel(roteiro.introducaoOrdemDia);

    this.roteiro.ordemDia.forEach((sessao) => {
      sessao.subsessao.forEach((subsessao) => {
        subsessao.proposicoes.forEach((proposicao) => {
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
          addSecoesSeVisiveis(
            proposicao.roteiro.secoesAvulsas.SECOES_PARECER_DO_RELATOR
          );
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
          addSecoesSeVisiveis(proposicao.roteiro.secoesAvulsas.SECOES_BANCADA);
          addSecaoSeVisivel(proposicao.roteiro.votacao);
          addSecoesSeVisiveis(proposicao.roteiro.secoesAvulsas.SECOES_VOTACAO);
          addSecaoSeVisivel(proposicao.roteiro.redacaoFinal);
          addSecoesSeVisiveis(
            proposicao.roteiro.secoesAvulsas.SECOES_REDACAO_FINAL
          );
          proposicao.roteiro.destaquesRoteiros.forEach((destaque) => {
            addSecoesProcedimentais(destaque);
          });
        });
      });
    });

    return secoesRoteiro;
  }
}
