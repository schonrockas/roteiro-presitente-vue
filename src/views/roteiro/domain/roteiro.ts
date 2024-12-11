import DateUtils from '@/utils/date';
import {RoteiroSlide} from '@/views/roteiro/domain/slideFactory';
import {PosSecaoAvulsaoProposicao, Proposicao} from '@/views/ordemDia/types/Proposicao';
import {RoteiroProcedimental, TipoProcedimental, tipoProcedimentalToTipoListaOrador} from '@/views/ordemDia/types/Procedimental';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {v4 as uuidv4} from 'uuid';
import { useCustomToast } from '@/utils/messageToast';
import OrdemDia from '@/views/ordemDia/OrdemDia.vue';
import { SelectOption } from '@/components/AutocompleteAsync.vue';
import axios from '@/plugins/axios';

const msg = useCustomToast();

export class Orgao {
            id: number | undefined;
            idOrgaoPai: number | undefined;
            tipoOrgao: number | undefined;
            nome: string | undefined;
            nomePrincipal: string = "";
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
    }

    export interface Autor {
        ideCadastro:number
        nomeParlamentar: string  | undefined;
        partidoAtual: string  | undefined;
        uf: string  | undefined;
        nomePartidoUf: string  | undefined;
        cargo: string | undefined;
        label: string  | undefined;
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
        Comissao = 1

    }

    export enum TipoEncerramento {
        Encerramento = "Encerramento",
        Cancelamento = "Cancelamento"
    }

    export type Sessao = {
        titulo: string;
        letra: string;
        subsessao: Subsessao[];
    }

    export type Subsessao = {
        titulo: string;
        proposicoes: Proposicao[];
    }

    export type TipoListaOradorKeys = keyof typeof TipoListaOrador;

    export enum SituacaoOrador {
        CHAMADO = "chamado",
        FALOU = "falou",
        INSCRITO = ""
    }



    export type TipoSecaoAvulsaRoteiro = 'secoesAbertura' | 'secoesAtas' 
                | 'secoesEncerramento' | 'secoesLinkExpediente';

    export type VisibilidadeComponente = {
        elemento: string;
        visivel: boolean;
    }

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
    }

    export const roteiroPadrao : Roteiro = {
        version: 1.0,
        apelido: {
            valor: 'Apelido (substituir)',
            titulo: 'Apelido',
            isVisivel: true,
            uuid: uuidv4()
        },
        abertura: {
            valor: '',
            titulo: 'Abertura',
            isVisivel: true,
            uuid: uuidv4()
        },
        atas: {
            valor: '',
            titulo: 'Atas',
            isVisivel: true,
            uuid: uuidv4()
        },
        encerramento: {
            valor: '',
            titulo: 'Encerramento',
            isVisivel: true,
            uuid: uuidv4()
        },
        expediente: {
            valor: '',
            titulo: 'Expediente',
            isVisivel: true,
            uuid: uuidv4()
        },
        introducaoOrdemDia: {
            valor: '',
            titulo: 'Introdução Ordem do Dia',
            isVisivel: true,
            uuid: uuidv4()
        },
        brevesComunicacoes: {
            valor: '',
            titulo: 'Breves Comunicações',
            isVisivel: true,
            uuid: uuidv4()
        },
        linkExpediente: {
            valor: '',
            titulo: 'Link Expediente',
            isVisivel: true,
            uuid: uuidv4()
        },
        ordemDia: [],
        secoesAbertura: [],
        secoesAtas: [],
        secoesEncerramento: [],
        secoesLinkExpediente: [],
        secoesTipoFinalizacao: [],
        tipoCancelamento: ""
    };

    export default class RoteiroPresidente{
        codRoteiroPresidente: number | null;
        codOrgao: number | null;
        reuniaoSelecionada: SelectOption | null;
        roteiro: Roteiro;

       
        readonly sessaoRascunho = "Rascunho";

        constructor(codRoteiro: number | null, codOrgao: number | null, reuniaoSelecionada: SelectOption | null, roteiro: Roteiro = roteiroPadrao){ 
            this.codRoteiroPresidente = codRoteiro;
            this.codOrgao = codOrgao;
            this.reuniaoSelecionada = reuniaoSelecionada;
            this.roteiro = roteiro;
            // this.codRoteiroPresidente = null;
            // this.codOrgao = null;
            // this.reuniaoSelecionada = null;
            
            // this.apelido = {valor:  TextoPadrao.Apelido.replace("{dataHora}", DateUtils
            //     .formatarData(new Date(), 'dd/MM/yyyy hh:mm')), titulo: 'Apelido', isVisivel: true, uuid: uuidv4()};
            // this.abertura = {valor: TextoPadrao.Abertura, titulo: 'Abertura', isVisivel: true, uuid: uuidv4()};
            // this.atas = {valor: TextoPadrao.Atas, titulo: 'atas', isVisivel: true, uuid: uuidv4()};
            // this.expediente = {valor: TextoPadrao.Expediente, titulo: 'expediente', isVisivel: true, uuid: uuidv4()};
            // this.encerramento = {valor: TextoPadrao.Encerramento, titulo: 'encerramento', isVisivel: true, uuid: uuidv4()};
            // this.brevesComunicacoes = {valor: TextoPadrao.BrevesComunicacoes, titulo: 'brevesComunicacoes', isVisivel: true, uuid: uuidv4()};
            // this.introducaoOrdemDia = {valor: TextoPadrao.Introducao, titulo: 'introducaoOrdemDia', isVisivel: true, uuid: uuidv4()};
        }

        // buildPlenario(): void {
        //     const categoriaOrgao = "PLEN";
        //
        //     const orgao = {
        //         id: 180,
        //         idOrgaoPai: 0,
        //         tipoOrgao: 4,
        //         nome: "Plenário",
        //         nomePrincipal: "Plenário",
        //         apelido: "PLENÁRIO",
        //         sigla: "PLEN",
        //         ativo: true,
        //         impremeNumeroAvulsoNaPauta: false,
        //         codOrgaoLegislativo: 0,
        //         secretario: "",
        //         codLocalReuniao: 0,
        //         recebeRequerimentos: false,
        //         recebeEmendas: false,
        //         recebeTramitacao: false,
        //         descricaoTipo: "",
        //         siglaEApelido: "PLEN - Plenário"
        //     };
        //
        //     const destino: Destino = {
        //         categoriaOrgao: CategoriaOrgao.Plenario,
        //         orgao: orgao
        //     };
        //
        //     this.destino = destino;
        //     this.categoriaOrgao = CategoriaOrgao.Plenario;
        //     const vocativo = this.vocativo;
        //     this.vocativo = "XXXX";
        //     this.vocativo = vocativo;
        // }

        adicionarProposicaoRascunho(proposicao : Proposicao){
            if(!this.roteiro?.ordemDia){
                return;
            }
            let indexRascunho = this.roteiro.ordemDia.findIndex(sessao => sessao.titulo === this.sessaoRascunho);

            if(indexRascunho == -1){
                indexRascunho = this.roteiro.ordemDia.push({
                    titulo: this.sessaoRascunho,
                    letra: "X",
                    subsessao: []
                }) - 1;
            }

            if(!this.roteiro.ordemDia[indexRascunho].subsessao.length){
                this.roteiro.ordemDia[indexRascunho].subsessao.push({
                    titulo: "",
                    proposicoes: []
                });
            }
            const proposicoes = this.roteiro.ordemDia[indexRascunho].subsessao[0].proposicoes;

            const jaAdicionada = proposicoes.some(
                p => p.codProposicao === proposicao.codProposicao 
            );
        
            if (jaAdicionada) {
                throw new Error(`A proposição ${proposicao.nomeProposicaoExtenso} já foi adicionada.`);
            }

            proposicao.roteiro.adicionadaManualmente = true;

            this.roteiro.ordemDia[indexRascunho].subsessao[0].proposicoes.push(proposicao);
        }

        obterProposicoesRascunho() : Proposicao[]{
            return this.roteiro?.ordemDia?.find(sessao => sessao.titulo === this.sessaoRascunho)?.subsessao[0].proposicoes 
                    || [];
        }

        obterProposicoesMap() {
            const proposicoesMap = new Map<number, Proposicao>();
            this.roteiro?.ordemDia.forEach(sessao => {
                sessao.subsessao.forEach(subsessao => {
                    subsessao.proposicoes.forEach(proposicao => {
                        proposicoesMap.set(proposicao.codProposicao, proposicao);
                    });
                });
            });
            return proposicoesMap;
        }

        mergeOrdemDia(ordemDiaExterno: Sessao[]) : Sessao[]{
            if(!this.roteiro?.ordemDia){
                return [];
            }

           const proposicoesMap = this.obterProposicoesMap();

           if(!proposicoesMap.size){
            this.roteiro.ordemDia = ordemDiaExterno;
            return this.roteiro.ordemDia;
           }

            for(const [indexSessaoExterna, sessaoExterna] of ordemDiaExterno.entries()){
                for(const [indexSubsessao, subsessao] of sessaoExterna.subsessao.entries()){
                    subsessao.proposicoes.forEach(proposicaoExterna => {
                        const proposicaoExistente = proposicoesMap.get(proposicaoExterna.codProposicao);
                        if(proposicaoExistente){
                            proposicaoExistente.roteiro.roteirosProcedimentais = proposicaoExterna.roteiro.roteirosProcedimentais;
                            proposicaoExistente.procedimentais = proposicaoExterna.procedimentais;
                            proposicaoExterna.roteiro = proposicaoExistente.roteiro;
                            //TODO corrigir merge secao avulsa
                            // if(proposicaoExistente.secaoAvulsa){
                            //     proposicaoExterna.secaoAvulsa = proposicaoExistente.secaoAvulsa;
                            // }

                            proposicoesMap.delete(proposicaoExterna.codProposicao);
                        }
                    })
                }
            }
          

           this.roteiro.ordemDia = ordemDiaExterno;

           
           if(proposicoesMap.size){
                proposicoesMap.forEach(proposicao => {
                    if(proposicao.roteiro.adicionadaManualmente){
                        this.adicionarProposicaoRascunho(proposicao);
                    }
                });
           }

           return this.roteiro.ordemDia;
        }

        async obterConteudoSlide(slide : RoteiroSlide): Promise<string> {
            if(!this.roteiro){
                return "";
            }

            let conteudoSlide: string | null = "";
            
            
            if (slide.proposicaoSlide) {
                const { indiceSessao, indiceSubsessao, indiceProposicao } = slide.proposicaoSlide;
                const proposicao = this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao].proposicoes[indiceProposicao];
                await this.atualizarOradores(proposicao);
                console.log("schonrock", "proposicao", proposicao);
            }

            conteudoSlide = await this.obterConteudoSlideProcedimental(slide);
    
            if (conteudoSlide !== null) {
                return conteudoSlide;
            }
    
            conteudoSlide = await this.obterConteudoSlideProposicao(slide);
    
            if (conteudoSlide !== null) {
                return conteudoSlide;
            }

            if(slide.indiceSecaoAvulsa !== null && slide.indiceSecaoAvulsa !== undefined){
                return this.roteiro[slide.conteudo as TipoSecaoAvulsaRoteiro][slide.indiceSecaoAvulsa].valor;
            }

            const campoRoteiroPresidente= this.roteiro[slide.conteudo] as SecaoRoteiro;

            if(campoRoteiroPresidente){
                return campoRoteiroPresidente.valor;
            }
    
            return "";
        }

        obterConteudoSlideProcedimental(slide : RoteiroSlide) : string | null{
            if(!slide.procedimentalSlide || !slide.proposicaoSlide) {
                return null;
            }

            if(!this.roteiro){
                return "";
            }

            const {indiceSessao, indiceSubsessao, indiceProposicao} = slide.proposicaoSlide;

            const {tipoProcedimental, campoProcedimental, indiceProcedimental} = slide.procedimentalSlide;

            const proposicao = this.roteiro.ordemDia[indiceSessao].subsessao[indiceSubsessao].proposicoes[indiceProposicao];

            if(tipoProcedimental === TipoProcedimental.DESTAQUE){
                const destaque = proposicao.roteiro.destaquesRoteiros[indiceProcedimental];

                if(campoProcedimental == 'encaminhamento'){
                    const oradoresInfo = this.construirHtmlOradores(
                      proposicao.roteiro.oradores[tipoProcedimentalToTipoListaOrador[TipoProcedimental.DESTAQUE]]?.filter(orador => destaque?.titulo.includes(orador.nomeDestaque))
                    );
                    return `<strong>${destaque?.encaminhamento.valor}</strong>
                            </br>${oradoresInfo}`;
                }
                return destaque[campoProcedimental].valor;
            }

            if(proposicao.roteiro.roteirosProcedimentais){
                if(campoProcedimental == 'encaminhamento'){
                    const oradoresInfo = this.construirHtmlOradores(
                      proposicao.roteiro.oradores[tipoProcedimentalToTipoListaOrador[tipoProcedimental]]
                    );
                    return `<strong>${proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
                      .encaminhamento.valor}</strong>
                            </br>${oradoresInfo}`;
                }
                return proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
                  [campoProcedimental].valor;
            }

            return "";
        }

        obterConteudoSlideProposicao(slide : RoteiroSlide): string | null{
            if(!slide.proposicaoSlide || !slide.proposicaoSlide.campoOrdemDia){
                return null;
            }
            if(!this.roteiro){
                return "";
            }
            //Ordem do dia
            const {indiceSessao, indiceSubsessao, indiceProposicao, campoOrdemDia} = slide.proposicaoSlide;

            const proposicao = this.roteiro.ordemDia[indiceSessao]
              .subsessao[indiceSubsessao]
              .proposicoes[indiceProposicao];


            if(campoOrdemDia === 'ementa'){
                return `<strong>${proposicao.nomeProposicaoExtenso}</strong>
                        </br>${proposicao.roteiro[campoOrdemDia].valor}`;
            }

            const conteudo = proposicao.roteiro[campoOrdemDia]?.valor;

            if(slide.indiceSecaoAvulsa !== null && slide.indiceSecaoAvulsa !== undefined){
                return proposicao.roteiro.secoesAvulsas[campoOrdemDia as PosSecaoAvulsaoProposicao]
                  [slide.indiceSecaoAvulsa].valor;
            }

            let oradoresInfo = '';

            if(campoOrdemDia == 'discussao'){
                const oradoresInfo = this.construirHtmlOradores(proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]);
                return `${proposicao.roteiro.discussao.valor}</br></br>
                        ${oradoresInfo}</br>
                        ${proposicao.roteiro.encerramentoDiscussao.valor}`;
            }

            if(campoOrdemDia == 'encaminhamento') {
                const oradoresInfo = this.construirHtmlOradores(proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]);
                return `${proposicao.roteiro.encaminhamento.valor}</br></br>
                        ${oradoresInfo}</br>`;
            }


            return conteudo;

        }

        construirHtmlOradores(oradores: Orador[]): string {
            let oradoresInfo = '';
            if(oradores &&  oradores.length > 0){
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

        atualizarExibicaoOrador(idOrador: string, exibirApresentacao: boolean, jaFalou: boolean, chamado: boolean){
            let proposicoes = this.obterProposicoesMap();
            for(let proposicao of proposicoes.values()){
                this.atualizarOrador(idOrador, exibirApresentacao, jaFalou, chamado, Object.values(proposicao.roteiro.oradores).flat());
            }
        }

        atualizarOrador(idOrador: string, exibirApresentacao: boolean, jaFalou: boolean, chamado: boolean, oradores?: Orador[]){
            if(oradores){
                for(let orador of oradores){
                    if(orador.ideCadastro === idOrador){
                        orador.exibirApresentacao = exibirApresentacao;
                        orador.isFalou = jaFalou;
                        orador.isChamado = chamado;
                    }
                }
            }
        }

        isSecaoRoteiro(value: any): value is SecaoRoteiro {
            return value && typeof value === "object"
              && "uuid" in value
              && "valor" in value
              && "isVisivel" in value;
        }

        atualizarSecaoAvulsa(secaoAvulsa: SecaoRoteiro, tipo:TipoSecaoAvulsaRoteiro){
            if(!this.roteiro){
               return;
            }

            const secaoExistente = this.roteiro[tipo].filter(secao => secao.uuid === secaoAvulsa.uuid);

            if(secaoExistente.length > 0){
                secaoExistente[0].titulo = secaoAvulsa.titulo;
                secaoExistente[0].valor = secaoAvulsa.valor;
            } else {
                this.roteiro[tipo].push(secaoAvulsa);
            }
        }

        removerSecaoAvulsa(indexSecao: number, tipo: TipoSecaoAvulsaRoteiro){
            if(!this.roteiro){
                return;
             }

            this.roteiro[tipo].splice(indexSecao, 1);
        }

        atualizarSecaoRoteiro(identificador: string, valor: string){
            if(!this.roteiro){
                return;
             }

            const updateSecaoRoteiro = (secao: SecaoRoteiro | null) => {
                if (secao && secao.uuid === identificador) {
                    secao.valor = valor;
                }
            };
    
            for (const key in this.roteiro) {
                if (this.roteiro.hasOwnProperty(key)) {
                    const value = this.roteiro[key];
                    if (this.isSecaoRoteiro(value)) {
                        updateSecaoRoteiro(value);
                    }
                }
            }
        }

        setVisibilidadeComponente(identificador: string, visivel: boolean) {
            
            const updateVisibility = (secao: SecaoRoteiro | null | undefined) => {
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

                this.roteiro?.ordemDia.forEach(sessao => {
                    sessao.subsessao.forEach(subsessao => {
                        subsessao.proposicoes.forEach(proposicao => {
                            const roteiro = proposicao.roteiro;
                            if(roteiro && roteiro.uuid === identificador){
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

                            Object.values(roteiro.secoesAvulsas).forEach(secoes => {
                                secoes.forEach(updateVisibility);
                            });

                            Object.values(roteiro.roteirosProcedimentais).forEach((procedimental: RoteiroProcedimental) => {
                                if(procedimental && procedimental.uuid === identificador){
                                    procedimental.isVisivel = visivel;
                                    return;
                                }
                                updateVisibility(procedimental.anuncio);
                                updateVisibility(procedimental.encaminhamento);
                                updateVisibility(procedimental.orientacaoBancada);
                                updateVisibility(procedimental.votacao);
                            });

                            roteiro.destaquesRoteiros.forEach(destaque => {
                                if(destaque && destaque.uuid === identificador){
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

        async atualizarOradores(proposicao: Proposicao) {
            try {
                const { data } = await axios.get(`/v1/oradores/orgao/180/proposicao/${proposicao.codProposicao}`);
                proposicao.roteiro.oradores = data;
            } catch (error) {
                console.error('Erro ao atualizar oradores:', error);
            } finally {
            }
        }
    }



