import { useRoteiroStore } from "@/stores/useRoteiroStore";
import Roteiro, { Procedimental, Proposicao, TipoProcedimental } from "./roteiro";
type RoteiroKey = keyof Roteiro;

export type ProcedimentalSlide = {
    txtProcedimental: string;
    labelCampoProcedimental: string;
    campoProcedimental: string;
    indiceProcedimental: number;
    tipoProcedimental: TipoProcedimental;
    codProcedimental: number;
}

export type ProposicaoSlide = {
    indiceSessao: number;
    indiceSubsessao:number;
    indiceProposicao:number;
    tituloSessao: string;
    tituloSubsessao: string;
    codProposicao: number;
    nomeProposicao: string;
    ementa: string; 
    labelCampoOrdemDia?: string;
    campoOrdemDia?: string;
    indiceSecaoAvulsa?: number;
}

export type RoteiroSlide = { 
    titulo: string; 
    conteudo: RoteiroKey;
    proposicaoSlide?: ProposicaoSlide;
    procedimentalSlide?: ProcedimentalSlide;
    indiceSecaoAvulsa?: number;
    
}



class SlideFactory {
    slides: RoteiroSlide[];

    constructor(){
        this.slides = [];
    }

    buildSlides(roteiro: Roteiro): RoteiroSlide[]{
       
        if(roteiro.recuperarVisibilidade('abertura')){
            this.slides.push({ "titulo": "Abertura", "conteudo": 'abertura'});
        }
        
        for(const [index, secoesAbertura] of roteiro.secoesAbertura.entries()){
            this.slides.push({"titulo": secoesAbertura.titulo, "conteudo": 'secoesAbertura', "indiceSecaoAvulsa": index});
        }
        
        if(roteiro.recuperarVisibilidade('atas')){
            this.slides.push({ "titulo": "Atas", "conteudo": 'atas'});
        }

        for(const [index, secoesAtas] of roteiro.secoesAtas.entries()){
            this.slides.push({"titulo": secoesAtas.titulo, 
                "conteudo": 'secoesAtas', "indiceSecaoAvulsa": index});
        }

        if(roteiro.recuperarVisibilidade('expediente')){
            this.slides.push({ "titulo": "Expediente", "conteudo": 'expediente'});
        }

        for(const [index, secao] of roteiro.secoesLinkExpediente.entries()){
            this.slides.push({"titulo": secao.titulo, "conteudo": 'secoesLinkExpediente', "indiceSecaoAvulsa": index});
        }
        
        this.buildOrdemDiaSlides(roteiro);
        
        if(roteiro.recuperarVisibilidade('encerramento')){
            this.slides.push({ "titulo": "Encerramento", "conteudo": 'encerramento'});
        }
        
        return this.slides;
    }

    buildOrdemDiaSlides(roteiro: Roteiro) {
        roteiro.ordemDia.forEach((sessao, indexSessao) => {
            sessao.subsessao.forEach((subsessao, indexSubsessao) => {
                const slideBase = {
                    "titulo": "Ordem do Dia"
                }
                const slideOrdemDiaBase = {
                    "tituloSessao": `${sessao.letra} - ${sessao.titulo}`,
                    "tituloSubsessao": subsessao.titulo,
                    "indiceSessao": indexSessao, 
                    "indiceSubsessao": indexSubsessao,
                }
                subsessao.proposicoes.forEach((proposicao, indexProposicao) => {
                    if(roteiro.recuperarVisibilidade('proposicao-'+proposicao.codProposicao)){
                        
                        let proposicaoBaseSlide= {
                            ... slideOrdemDiaBase,
                            "nomeProposicao": `ITEM ${proposicao.ordemItem} - ${proposicao.nomeProposicao}`,
                            "ementa": proposicao.sinopse, 
                            "indiceProposicao": indexProposicao,
                            "codProposicao": proposicao.codProposicao
                        }

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.RETIRADA_PAUTA);
                        
                        if(roteiro.recuperarVisibilidade('parecerDoRelator-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Leitura do Parecer",
                                    "campoOrdemDia": "parecerDoRelator"
                                }
                            });
                        }

                        for(const [index, secoes] of proposicao.roteiro.secoesParecerDoRelator.entries()){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": secoes.titulo,
                                    campoOrdemDia: "secoesParecerDoRelator",
                                    indiceSecaoAvulsa: index
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_DISCUSSAO);

        
                        if(roteiro.recuperarVisibilidade('discussao-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Discussão",
                                    "campoOrdemDia": "discussao",
                                }
                            });
                        }

                        for(const [index, secoes] of proposicao.roteiro.secoesEncerramentoDiscussao.entries()){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": secoes.titulo,
                                    campoOrdemDia: "secoesEncerramentoDiscussao",
                                    indiceSecaoAvulsa: index
                                }
                            });
                        }
        
                        if(roteiro.recuperarVisibilidade('replica-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Réplica do Relator",
                                    "campoOrdemDia": "replica",
                                }
                            });
                        }

                        for(const [index, secoes] of proposicao.roteiro.secoesReplica.entries()){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": secoes.titulo,
                                    campoOrdemDia: "secoesReplica",
                                    indiceSecaoAvulsa: index
                                }
                            });
                        }
        
                        if(roteiro.recuperarVisibilidade('anuncioVotacao-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Anúncio da votação",
                                    "campoOrdemDia": "anuncioVotacao"
                                }
                            });
                        }

                        for(const [index, secoes] of proposicao.roteiro.secoesAnuncioVotacao.entries()){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": secoes.titulo,
                                    campoOrdemDia: "secoesAnuncioVotacao",
                                    indiceSecaoAvulsa: index
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_VOTACAO);

                        if(roteiro.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Encaminhamento",
                                    "campoOrdemDia": "andamento",
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL);

                        if(roteiro.recuperarVisibilidade('orientacaoBancada-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Orientação de bancada",
                                    "campoOrdemDia": "bancada",
                                }
                            });
                        }
        
                        if(roteiro.recuperarVisibilidade('votacao-' + proposicao.codProposicao)){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Votação",
                                    "campoOrdemDia": "votacao",
                                }
                            });
                        }

                        for(const [index, secoes] of proposicao.roteiro.secoesVotacao.entries()){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": secoes.titulo,
                                    campoOrdemDia: "secoesVotacao",
                                    indiceSecaoAvulsa: index
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.DESTAQUE);
                    }
                });
            });
        });
    }

    buildProcedimentaisSlides(slideBase, proposicaoBaseSlide,
            proposicao: Proposicao, tipoProcedimental: TipoProcedimental){
        if(proposicao.procedimentais && proposicao.procedimentais[tipoProcedimental]){
            for(const [index, procedimental] of proposicao.procedimentais[tipoProcedimental].entries()){
        
                const procedimentalSlideBase = {
                    txtProcedimental: procedimental.descricao,
                    indiceProcedimental: index,
                    tipoProcedimental: tipoProcedimental,
                    codProcedimental: procedimental.codArquivoAutenticado
                }

                this.slides.push({
                    ... slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ... proposicaoBaseSlide
                    },
                    procedimentalSlide: {
                        ... procedimentalSlideBase,
                        labelCampoProcedimental: 'Encaminhamento',
                        campoProcedimental: 'encaminhamento'
                    }
                });

                this.slides.push({
                    ... slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ... proposicaoBaseSlide
                    },
                    procedimentalSlide: {
                        ... procedimentalSlideBase,
                        labelCampoProcedimental: procedimental.labelVotacao,
                        campoProcedimental: 'votacao'
                    }
                });
            }
        }
    }
    
}


export const slideFactory = new SlideFactory();