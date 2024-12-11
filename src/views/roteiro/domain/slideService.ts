import { RoteiroSlide } from '@/views/roteiro/domain/slideFactory';
import { Proposicao, PosSecaoAvulsaoProposicao } from '@/views/ordemDia/types/Proposicao';
import { TipoProcedimental, tipoProcedimentalToTipoListaOrador } from '@/views/ordemDia/types/Procedimental';
import { Orador, TipoListaOrador } from '@/views/orador/types/Orador';
import { SecaoRoteiro } from '@/core/secaoRoteiro';
import { TipoSecaoAvulsaRoteiro } from '@/views/roteiro/domain/roteiro';
import axios from '@/plugins/axios';

export default class SlideService {
  constructor(private roteiro: any) {}

  async obterConteudoSlide(slide: RoteiroSlide): Promise<string> {
    let conteudoSlide: string | null = "";
    
    if (slide.proposicaoSlide) {
      const { indiceSessao, indiceSubsessao, indiceProposicao } = slide.proposicaoSlide;
      const proposicao = this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao].proposicoes[indiceProposicao];
      await this.atualizarOradores(proposicao);
    }

    conteudoSlide = this.obterConteudoSlideProcedimental(slide);

    if (conteudoSlide !== null) {
      return conteudoSlide;
    }

    conteudoSlide = this.obterConteudoSlideProposicao(slide);

    if (conteudoSlide !== null) {
      return conteudoSlide;
    }

    if (slide.indiceSecaoAvulsa !== null && slide.indiceSecaoAvulsa !== undefined) {
      return this.roteiro[slide.conteudo as TipoSecaoAvulsaRoteiro][slide.indiceSecaoAvulsa].valor;
    }

    const campoRoteiroPresidente = this.roteiro[slide.conteudo] as SecaoRoteiro;

    if (campoRoteiroPresidente) {
      return campoRoteiroPresidente.valor;
    }

    return "";
  }

  async atualizarOradores(proposicao: Proposicao) {
    try {
      const { data } = await axios.get(`/v1/oradores/orgao/180/proposicao/${proposicao.codProposicao}`);
      proposicao.roteiro.oradores = data;
    } catch (error) {
      console.error('Erro ao atualizar oradores:', error);
    }
  }

  obterConteudoSlideProcedimental(slide: RoteiroSlide): string | null {
    if (!slide.procedimentalSlide || !slide.proposicaoSlide) {
      return null;
    }

    const { indiceSessao, indiceSubsessao, indiceProposicao } = slide.proposicaoSlide;
    const { tipoProcedimental, campoProcedimental, indiceProcedimental } = slide.procedimentalSlide;
    const proposicao = this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao].proposicoes[indiceProposicao];

    if (tipoProcedimental === TipoProcedimental.DESTAQUE) {
      const destaque = proposicao.roteiro.destaquesRoteiros[indiceProcedimental];

      if (campoProcedimental == 'encaminhamento') {
        const oradoresInfo = this.construirHtmlOradores(
          proposicao.roteiro.oradores[tipoProcedimentalToTipoListaOrador[TipoProcedimental.DESTAQUE]]?.filter(orador => destaque?.titulo.includes(orador.nomeDestaque))
        );
        return `<strong>${destaque?.encaminhamento.valor}</strong>
                </br>${oradoresInfo}`;
      }
      return destaque[campoProcedimental].valor;
    }

    if (proposicao.roteiro.roteirosProcedimentais) {
      if (campoProcedimental == 'encaminhamento') {
        const oradoresInfo = this.construirHtmlOradores(
          proposicao.roteiro.oradores[tipoProcedimentalToTipoListaOrador[tipoProcedimental]]
        );
        return `<strong>${proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].encaminhamento.valor}</strong>
                </br>${oradoresInfo}`;
      }
      return proposicao.roteiro.roteirosProcedimentais[tipoProcedimental][campoProcedimental].valor;
    }

    return "";
  }

  obterConteudoSlideProposicao(slide: RoteiroSlide): string | null {
    if (!slide.proposicaoSlide || !slide.proposicaoSlide.campoOrdemDia) {
      return null;
    }

    const { indiceSessao, indiceSubsessao, indiceProposicao, campoOrdemDia } = slide.proposicaoSlide;
    const proposicao = this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao].proposicoes[indiceProposicao];

    if (campoOrdemDia === 'ementa') {
      return `<strong>${proposicao.nomeProposicaoExtenso}</strong>
              </br>${proposicao.roteiro[campoOrdemDia].valor}`;
    }

    const conteudo = proposicao.roteiro[campoOrdemDia]?.valor;

    if (slide.indiceSecaoAvulsa !== null && slide.indiceSecaoAvulsa !== undefined) {
      return proposicao.roteiro.secoesAvulsas[campoOrdemDia as PosSecaoAvulsaoProposicao][slide.indiceSecaoAvulsa].valor;
    }

    if (campoOrdemDia == 'discussao') {
      const oradoresInfo = this.construirHtmlOradores(proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]);
      return `${proposicao.roteiro.discussao.valor}</br></br>
              ${oradoresInfo}</br>
              ${proposicao.roteiro.encerramentoDiscussao.valor}`;
    }

    if (campoOrdemDia == 'encaminhamento') {
      const oradoresInfo = this.construirHtmlOradores(proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]);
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
    let oradoresAFavor = oradores.filter(orador => orador.indFavoravelProposicao);
    let oradoresContra = oradores.filter(orador => !orador.indFavoravelProposicao);

    let oradoresInfo = '<div class="oradores-table-container">';
    oradoresInfo += '<table class="oradores-table">';
    oradoresInfo += '<thead><tr><th>Oradores a Favor</th><th>Chamado</th><th>Falou</th><th>Oradores Contra</th><th>Chamado</th><th>Falou</th></tr></thead>';
    oradoresInfo += '<tbody>';

    let maxLength = Math.max(oradoresAFavor.length, oradoresContra.length);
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
}