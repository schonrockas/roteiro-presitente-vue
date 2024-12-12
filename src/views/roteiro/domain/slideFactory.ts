import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {PosSecaoAvulsaoProposicao, Proposicao} from '@/views/ordemDia/types/Proposicao';
import RoteiroPresidente, { Roteiro } from './roteiro';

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

}

export type RoteiroSlide = { 
    titulo: string; 
    conteudo: RoteiroKey;
    proposicaoSlide?: ProposicaoSlide;
    procedimentalSlide?: ProcedimentalSlide;
    indiceSecaoAvulsa?: number;
    uuidSecaoRoteiro?: string;
}



class SlideFactory {
    slides: RoteiroSlide[];

    constructor(){
        this.slides = [];
    }

    buildSlides(roteiroPresidente: RoteiroPresidente): RoteiroSlide[]{
        this.slides = [];

        const {roteiro} = roteiroPresidente;

        if(roteiro.abertura.isVisivel){
            this.slides.push({ 
                  "titulo": roteiro.abertura.titulo, 
                  "conteudo": 'abertura',
                  uuidSecaoRoteiro: roteiro.abertura.uuid
                });
        }
        
        if(roteiro.secoesAbertura){
            for(const [index, secoesAbertura] of roteiro.secoesAbertura.entries()){
                if(secoesAbertura.isVisivel){
                    this.slides.push({
                        "titulo": secoesAbertura.titulo, 
                        "conteudo": 'secoesAbertura', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoRoteiro: secoesAbertura.uuid
                    });
                }
                
            }
        }
        
        if(roteiro.atas.isVisivel){
            this.slides.push({ 
                "titulo": roteiro.atas.titulo, 
                "conteudo": 'atas',
                uuidSecaoRoteiro: roteiro.atas.uuid
            });
        }

        if(roteiro.secoesAtas){
            for(const [index, secoesAtas] of roteiro.secoesAtas.entries()){
                if(secoesAtas.isVisivel){
                    this.slides.push({
                        "titulo": secoesAtas.titulo, 
                        "conteudo": 'secoesAtas', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoRoteiro: secoesAtas.uuid
                    });
                }
            }
        }

        //TODO Verificar quando for roteiro de comissão.
        // if(roteiro.recuperarVisibilidade('expediente')){
        //     this.slides.push({ "titulo": "Expediente", "conteudo": 'expediente'});
        // }

        //TODO Verificar quando for roteiro de plenário.
        if(roteiro.brevesComunicacoes && roteiro.brevesComunicacoes.isVisivel){
            this.slides.push({ 
                "titulo": roteiro.brevesComunicacoes.titulo, 
                "conteudo": 'brevesComunicacoes',
                uuidSecaoRoteiro: roteiro.brevesComunicacoes.uuid
            });
        }

        if(roteiro.introducaoOrdemDia && roteiro.introducaoOrdemDia.isVisivel){
            this.slides.push({ 
                "titulo": roteiro.introducaoOrdemDia.titulo, 
                "conteudo": 'introducaoOrdemDia',
                uuidSecaoRoteiro: roteiro.introducaoOrdemDia.uuid
            });
        }

        if(roteiro.secoesLinkExpediente){
            for(const [index, secao] of roteiro.secoesLinkExpediente.entries()){
                if(secao.isVisivel){
                    this.slides.push({
                        "titulo": secao.titulo, 
                        "conteudo": 'secoesLinkExpediente', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoRoteiro: secao.uuid
                    });
                }
            }
        }
        
        this.buildOrdemDiaSlides(roteiro);
        
        if(roteiro.encerramento.isVisivel){
            this.slides.push({ 
                "titulo": "Encerramento", 
                "conteudo": 'encerramento',
                uuidSecaoRoteiro: roteiro.encerramento.uuid
            });
        }

        if(roteiro.secoesEncerramento){
            for(const [index, secao] of roteiro.secoesEncerramento.entries()){
                if(secao.isVisivel){
                    this.slides.push({
                        "titulo": secao.titulo, 
                        "conteudo": 'secoesEncerramento', 
                        "indiceSecaoAvulsa": index,
                        uuidSecaoRoteiro: secao.uuid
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
                            "ementa": proposicao.roteiro.ementa.valor, 
                            "indiceProposicao": indexProposicao,
                            "codProposicao": proposicao.codProposicao
                        }

                        if(proposicao.roteiro.ementa.isVisivel){
                            this.slides.push({
                                ... slideBase,
                                uuidSecaoRoteiro: proposicao.roteiro.ementa.uuid,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Ementa",
                                    "campoOrdemDia": "ementa"
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA);

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.RETIRADA_PAUTA);

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_EMENTA, slideBase, proposicaoBaseSlide);


                        if(proposicao.roteiro.parecerDoRelator.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                uuidSecaoRoteiro: proposicao.roteiro.parecerDoRelator.uuid,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Leitura do Parecer",
                                    "campoOrdemDia": "parecerDoRelator"
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR, slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO);

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_DISCUSSAO);

        
                        if(proposicao.roteiro.discussao.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                uuidSecaoRoteiro: proposicao.roteiro.discussao.uuid,
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Discussão",
                                    "campoOrdemDia": "discussao"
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
                                uuidSecaoRoteiro: proposicao.roteiro.anuncioVotacao.uuid,
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Anúncio da votação",
                                    "campoOrdemDia": "anuncioVotacao"
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO, slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO);

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_VOTACAO);

                        if(proposicao.roteiro.encaminhamento.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                uuidSecaoRoteiro: proposicao.roteiro.encaminhamento.uuid,
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Encaminhamento",
                                    "campoOrdemDia": "encaminhamento"
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO, slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL);

                        if(proposicao.roteiro.bancada.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                uuidSecaoRoteiro: proposicao.roteiro.bancada.uuid,
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Orientação de bancada",
                                    "campoOrdemDia": "bancada"
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_BANCADA, slideBase, proposicaoBaseSlide);

                        if(proposicao.roteiro.votacao.isVisivel){
                            this.slides.push({ 
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                uuidSecaoRoteiro: proposicao.roteiro.votacao.uuid,
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Votação",
                                    "campoOrdemDia": "votacao"
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_VOTACAO, slideBase, proposicaoBaseSlide);

                        this.buildSlidesDestaques(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.DESTAQUE);

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_DESTAQUES, slideBase, proposicaoBaseSlide);

                        if(proposicao.roteiro.redacaoFinal.isVisivel){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                uuidSecaoRoteiro: proposicao.roteiro.redacaoFinal.uuid,
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Redação Final",
                                    "campoOrdemDia": "redacaoFinal"
                                }
                            });
                        }

                        this.incluirSecaoAvulsaOrdemDia(proposicao, PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL, slideBase, proposicaoBaseSlide);
                    }
                });
            });
        });
    }

    buildProcedimentaisSlides(slideBase, proposicaoBaseSlide,
            proposicao: Proposicao, tipoProcedimental: TipoProcedimental){

        if(proposicao.roteiro.roteirosProcedimentais
            && proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
            && proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].isVisivel) {

            let roteiroProcedimental = proposicao.roteiro.roteirosProcedimentais[tipoProcedimental];

            const procedimentalSlideBase = {
                tipoProcedimental: tipoProcedimental,
                uuidRoteiroProcedimental: roteiroProcedimental.uuid
            }

            if(roteiroProcedimental.anuncio.isVisivel){
                this.slides.push({
                    ...slideBase,
                    uuidSecaoRoteiro: roteiroProcedimental.anuncio.uuid,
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

            if(roteiroProcedimental.encaminhamento.isVisivel){
                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    uuidSecaoRoteiro: roteiroProcedimental.encaminhamento.uuid,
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

            if(roteiroProcedimental.orientacaoBancada.isVisivel){
                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    uuidSecaoRoteiro: roteiroProcedimental.orientacaoBancada.uuid,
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

            if(roteiroProcedimental.votacao.isVisivel) {

                this.slides.push({
                    ...slideBase,
                    "conteudo": 'ordemDia',
                    uuidSecaoRoteiro: roteiroProcedimental.votacao.uuid,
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

    buildSlidesDestaques(slideBase, proposicaoBaseSlide,
                              proposicao: Proposicao, tipoProcedimental: TipoProcedimental){
        if(proposicao.procedimentais && proposicao.procedimentais[tipoProcedimental]){
            for(const [index, roteiroProcedimental] of proposicao.roteiro.destaquesRoteiros.entries()){

                const procedimentalSlideBase = {
                    txtProcedimental: roteiroProcedimental.titulo,
                    indiceProcedimental: index,
                    tipoProcedimental: tipoProcedimental,
                    uuidRoteiroProcedimental: roteiroProcedimental.uuid
                }

                if(roteiroProcedimental.isVisivel){
                    this.slides.push({
                        ... slideBase,
                        uuidSecaoRoteiro: roteiroProcedimental.anuncio.uuid,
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

                    if(roteiroProcedimental.encaminhamento.isVisivel) {
                        this.slides.push({
                            ...slideBase,
                            "conteudo": 'ordemDia',
                            uuidSecaoRoteiro: roteiroProcedimental.encaminhamento.uuid,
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

                    if(roteiroProcedimental.orientacaoBancada.isVisivel) {
                        this.slides.push({
                            ...slideBase,
                            "conteudo": 'ordemDia',
                            uuidSecaoRoteiro: roteiroProcedimental.orientacaoBancada.uuid,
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

                    if(roteiroProcedimental.votacao.isVisivel){
                        this.slides.push({
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            uuidSecaoRoteiro: roteiroProcedimental.votacao.uuid,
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
                        uuidSecaoRoteiro: secoes.uuid,
                        "conteudo": 'ordemDia',
                        indiceSecaoAvulsa: index,
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": secoes.titulo,
                            campoOrdemDia: campoSecaoAvulsa
                        }
                    });
                }
            }
        }
    }
    
}


export const slideFactory = new SlideFactory();