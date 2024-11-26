import Roteiro from './roteiro';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {PosSecaoAvulsaoProposicao, Proposicao} from '@/views/ordemDia/types/Proposicao';
import {IdsVisibilidade} from '@/core/IdsVisibilidade';

type RoteiroKey = keyof Roteiro;

export type ProcedimentalSlide = {
    txtProcedimental: string;
    labelCampoProcedimental: string;
    campoProcedimental: string;
    tipoProcedimental: TipoProcedimental;
    uuidRoteiroProcedimental: string;
    indiceProcedimental: number;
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
    uuidSecaoRoteiro: string;
}

export type RoteiroSlide = { 
    titulo: string; 
    conteudo: RoteiroKey;
    proposicaoSlide?: ProposicaoSlide;
    procedimentalSlide?: ProcedimentalSlide;
    indiceSecaoAvulsa?: number;
    uuidSecaoAvulsa?: string;
    
}



class SlideFactory {
    slides: RoteiroSlide[];

    constructor(){
        this.slides = [];
    }

    buildSlides(roteiro: Roteiro): RoteiroSlide[]{
        this.slides = [];

        if(roteiro.recuperarVisibilidade('abertura')){
            this.slides.push({ "titulo": "Abertura", "conteudo": 'abertura'});
        }
        
        if(roteiro.secoesAbertura){
            for(const [index, secoesAbertura] of roteiro.secoesAbertura.entries()){
                if(roteiro.recuperarVisibilidade(secoesAbertura.uuid)){
                    this.slides.push({
                        "titulo": secoesAbertura.titulo, 
                        "conteudo": 'secoesAbertura', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoAvulsa: secoesAbertura.uuid
                    });
                }
                
            }
        }
        
        if(roteiro.recuperarVisibilidade('atas')){
            this.slides.push({ "titulo": "Atas", "conteudo": 'atas'});
        }

        if(roteiro.secoesAtas){
            for(const [index, secoesAtas] of roteiro.secoesAtas.entries()){
                if(roteiro.recuperarVisibilidade(secoesAtas.uuid)){
                    this.slides.push({
                        "titulo": secoesAtas.titulo, 
                        "conteudo": 'secoesAtas', "indiceSecaoAvulsa": index, 
                        uuidSecaoAvulsa: secoesAtas.uuid
                    });
                }
            }
        }

        //TODO Verificar quando for roteiro de comissão.
        // if(roteiro.recuperarVisibilidade('expediente')){
        //     this.slides.push({ "titulo": "Expediente", "conteudo": 'expediente'});
        // }

        //TODO Verificar quando for roteiro de plenário.
        if(roteiro.recuperarVisibilidade('brevesComunicacoes')){
            this.slides.push({ "titulo": "Breves Comunicações", "conteudo": 'brevesComunicacoes'});
        }

        if(roteiro.recuperarVisibilidade('introducaoOrdemDia')){
            this.slides.push({ "titulo": "Introdução Ordem do Dia", "conteudo": 'introducaoOrdemDia'});
        }

        if(roteiro.secoesLinkExpediente){
            for(const [index, secao] of roteiro.secoesLinkExpediente.entries()){
                if(roteiro.recuperarVisibilidade(secao.uuid)){
                    this.slides.push({
                        "titulo": secao.titulo, 
                        "conteudo": 'secoesLinkExpediente', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoAvulsa: secao.uuid
                    });
                }
            }
        }
        
        this.buildOrdemDiaSlides(roteiro);
        
        if(roteiro.recuperarVisibilidade('encerramento')){
            this.slides.push({ "titulo": "Encerramento", "conteudo": 'encerramento'});
        }

        if(roteiro.secoesEncerramento){
            for(const [index, secao] of roteiro.secoesEncerramento.entries()){
                if(roteiro.recuperarVisibilidade(secao.uuid)){
                    this.slides.push({
                        "titulo": secao.titulo, 
                        "conteudo": 'secoesEncerramento', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoAvulsa: secao.uuid
                    });
                }
            }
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
                    if(proposicao.roteiro.isVisivel){
                        
                        let proposicaoBaseSlide= {
                            ... slideOrdemDiaBase,
                            "nomeProposicao": `ITEM ${proposicao.ordemItem} - ${proposicao.nomeProposicao}`,
                            "ementa": proposicao.sinopse, 
                            "indiceProposicao": indexProposicao,
                            "codProposicao": proposicao.codProposicao
                        }

                        if(proposicao.roteiro.ementa.isVisivel){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Ementa",
                                    "campoOrdemDia": "ementa",
                                    uuidSecaoRoteiro: proposicao.roteiro.ementa.uuid
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.RETIRADA_PAUTA);

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_EMENTA, slideBase, proposicaoBaseSlide);


                        if(proposicao.roteiro.parecerDoRelator.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Leitura do Parecer",
                                    "campoOrdemDia": "parecerDoRelator",
                                    uuidSecaoRoteiro: proposicao.roteiro.parecerDoRelator.uuid

                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR, slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_DISCUSSAO);

        
                        if(proposicao.roteiro.discussao.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Discussão",
                                    "campoOrdemDia": "discussao",
                                    uuidSecaoRoteiro: proposicao.roteiro.discussao.uuid
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO, slideBase, proposicaoBaseSlide);

                        //TODO incluir quando for comissão.
                        // if(roteiro.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'replica'))){
                        //     this.slides.push({
                        //         ... slideBase,
                        //         "conteudo": 'ordemDia',
                        //         proposicaoSlide: {
                        //             ... proposicaoBaseSlide,
                        //             "labelCampoOrdemDia": "Réplica do Relator",
                        //             "campoOrdemDia": "replica",
                        //         }
                        //     });
                        // }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_REPLICA, slideBase, proposicaoBaseSlide);

                        if(proposicao.roteiro.anuncioVotacao.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Anúncio da votação",
                                    "campoOrdemDia": "anuncioVotacao",
                                    uuidSecaoRoteiro: proposicao.roteiro.anuncioVotacao.uuid
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO, slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_VOTACAO);

                        if(proposicao.roteiro.encaminhamento.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Encaminhamento",
                                    "campoOrdemDia": "encaminhamento",
                                    uuidSecaoRoteiro: proposicao.roteiro.encaminhamento.uuid
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO, slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL);

                        if(proposicao.roteiro.bancada.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Orientação de bancada",
                                    "campoOrdemDia": "bancada",
                                    uuidSecaoRoteiro: proposicao.roteiro.bancada.uuid
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_BANCADA, slideBase, proposicaoBaseSlide);

                        if(proposicao.roteiro.votacao.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Votação",
                                    "campoOrdemDia": "votacao",
                                    uuidSecaoRoteiro: proposicao.roteiro.votacao.uuid
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_VOTACAO, slideBase, proposicaoBaseSlide);

                        this.buildSlidesDestaques(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.DESTAQUE);

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL, slideBase, proposicaoBaseSlide);

                        if(proposicao.roteiro.redacaoFinal.isVisivel){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Redação Final",
                                    "campoOrdemDia": "redacaoFinal",
                                    uuidSecaoRoteiro: proposicao.roteiro.redacaoFinal.uuid
                                }
                            });
                        }
                    }
                });
            });
        });
    }

    buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide,
            proposicao: Proposicao, tipoProcedimental: TipoProcedimental){
        if(proposicao.roteiro.roteirosProcedimentais
            && proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
            && roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid))){

            const procedimentalSlideBase = {
                tipoProcedimental: tipoProcedimental,
                uuidRoteiroProcedimental: proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid
            }

            if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid, 'anuncio'))){
                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ...proposicaoBaseSlide
                    },
                    procedimentalSlide: {
                        ...procedimentalSlideBase,
                        labelCampoProcedimental: 'Anúncio',
                        campoProcedimental: 'anuncio'
                    }
                });
            }

            if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid, 'encaminhamento'))){
                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ...proposicaoBaseSlide
                    },
                    procedimentalSlide: {
                        ...procedimentalSlideBase,
                        labelCampoProcedimental: 'Encaminhamento',
                        campoProcedimental: 'encaminhamento'
                    }
                });
            }

            if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid, 'orientacaoBancada'))){
                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ...proposicaoBaseSlide
                    },
                    procedimentalSlide: {
                        ...procedimentalSlideBase,
                        labelCampoProcedimental: 'Orientação de Bancada',
                        campoProcedimental: 'orientacaoBancada'
                    }
                });
            }

            if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid, 'votacao'))) {

                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ...proposicaoBaseSlide
                    },
                    procedimentalSlide: {
                        ...procedimentalSlideBase,
                        labelCampoProcedimental: 'Votação',
                        campoProcedimental: 'votacao'
                    }
                });
            }

        }
    }

    buildSlidesDestaques(roteiro, slideBase, proposicaoBaseSlide,
                              proposicao: Proposicao, tipoProcedimental: TipoProcedimental){
        if(proposicao.procedimentais && proposicao.procedimentais[tipoProcedimental]){
            for(const [index, procedimental] of proposicao.procedimentais[tipoProcedimental].entries()){

                const procedimentalSlideBase = {
                    txtProcedimental: procedimental.descricao,
                    indiceProcedimental: index,
                    tipoProcedimental: tipoProcedimental,
                    codProcedimental: procedimental.codArquivoAutenticado,
                    uuidRoteiroProcedimental: procedimental.roteiro.uuid
                }

                if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'anuncio'))){
                    this.slides.push({
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide
                        },
                        procedimentalSlide: {
                            ... procedimentalSlideBase,
                            labelCampoProcedimental: 'Anúncio',
                            campoProcedimental: 'anuncio'
                        }
                    });

                    if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'encaminhamento'))) {
                        this.slides.push({
                            ...slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ...proposicaoBaseSlide
                            },
                            procedimentalSlide: {
                                ...procedimentalSlideBase,
                                labelCampoProcedimental: 'Encaminhamento',
                                campoProcedimental: 'encaminhamento'
                            }
                        });
                    }

                    if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'orientacaoBancada'))) {
                        this.slides.push({
                            ...slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ...proposicaoBaseSlide
                            },
                            procedimentalSlide: {
                                ...procedimentalSlideBase,
                                labelCampoProcedimental: 'Orientação de Bancada',
                                campoProcedimental: 'orientacaoBancada'
                            }
                        });
                    }

                    if(roteiro.recuperarVisibilidade(IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'votacao'))){
                        this.slides.push({
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide
                            },
                            procedimentalSlide: {
                                ... procedimentalSlideBase,
                                labelCampoProcedimental: 'Votação',
                                campoProcedimental: 'votacao'
                            }
                        });
                    }
                }

            }
        }
    }

    incluirSecaoAvulsaOrdemDia(proposicao: Proposicao, campoSecaoAvulsa: PosSecaoAvulsaoProposicao, slideBase, proposicaoBaseSlide){
        if(proposicao.roteiro.secoesAvulsas[campoSecaoAvulsa]){
            for(const [index, secoes] of proposicao.roteiro.secoesAvulsas[campoSecaoAvulsa].entries()){
                if(secoes.isVisivel){
                    this.slides.push({
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        indiceSecaoAvulsa: index,
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": secoes.titulo,
                            campoOrdemDia: campoSecaoAvulsa,
                            uuidSecaoRoteiro: secoes.uuid
                        }
                    });
                }
            }
        }
    }
    
}


export const slideFactory = new SlideFactory();