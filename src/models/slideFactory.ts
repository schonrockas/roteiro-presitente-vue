import Roteiro, {TipoSecaoAvulsaOrdemDia} from './roteiro';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {Proposicao} from '@/views/ordemDia/models/Proposicao';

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
                    if(roteiro.recuperarVisibilidade('proposicao-'+proposicao.codProposicao)){
                        
                        let proposicaoBaseSlide= {
                            ... slideOrdemDiaBase,
                            "nomeProposicao": `ITEM ${proposicao.ordemItem} - ${proposicao.nomeProposicao}`,
                            "ementa": proposicao.sinopse, 
                            "indiceProposicao": indexProposicao,
                            "codProposicao": proposicao.codProposicao
                        }

                        if(roteiro.recuperarVisibilidade('ementa-' + proposicao.codProposicao)){
                            this.slides.push({
                                ... slideBase,
                                "conteudo": 'ordemDia',
                                proposicaoSlide: {
                                    ... proposicaoBaseSlide,
                                    "labelCampoOrdemDia": "Ementa",
                                    "campoOrdemDia": "ementa"
                                }
                            });
                        }

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.RETIRADA_PAUTA);

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesEmenta', slideBase, proposicaoBaseSlide);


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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesParecerDoRelator', slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_DISCUSSAO);

        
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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesEncerramentoDiscussao', slideBase, proposicaoBaseSlide);
        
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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesReplica', slideBase, proposicaoBaseSlide);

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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesAnuncioVotacao', slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_VOTACAO);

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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesEncaminhamento', slideBase, proposicaoBaseSlide);

                        this.buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL);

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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesBancada', slideBase, proposicaoBaseSlide);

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

                        this.incluirSecaoAvulsaOrdemDia(roteiro, proposicao, 'secoesVotacao', slideBase, proposicaoBaseSlide);

                        this.buildSlidesDestaques(roteiro, slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.DESTAQUE);
                    }
                });
            });
        });
    }

    buildProcedimentaisSlides(roteiro, slideBase, proposicaoBaseSlide,
            proposicao: Proposicao, tipoProcedimental: TipoProcedimental){
        if(proposicao.roteiro.roteirosProcedimentais
            && proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
            && roteiro.recuperarVisibilidade(proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid)){

            const procedimentalSlideBase = {
                tipoProcedimental: tipoProcedimental,
                uuidRoteiroProcedimental: proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid
            }

            if(roteiro.recuperarVisibilidade(`encaminhamento-${proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid}`)) {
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

            if(roteiro.recuperarVisibilidade(`votacao-${proposicao.roteiro.roteirosProcedimentais[tipoProcedimental].uuid}`)) {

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

                if(roteiro.recuperarVisibilidade(`${procedimental.codArquivoAutenticado}`)){
                    this.slides.push({
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide
                        },
                        procedimentalSlide: {
                            ... procedimentalSlideBase,
                            labelCampoProcedimental: 'Ementa',
                            campoProcedimental: 'ementa'
                        }
                    });

                    if(roteiro.recuperarVisibilidade(`encaminhamento-${procedimental.codArquivoAutenticado}`)) {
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

                    if(roteiro.recuperarVisibilidade(`votacao-${procedimental.codArquivoAutenticado}`)){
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

    incluirSecaoAvulsaOrdemDia(roteiro: Roteiro,proposicao: Proposicao, campoSecaoAvulsa: TipoSecaoAvulsaOrdemDia, slideBase, proposicaoBaseSlide){
        if(proposicao.roteiro[campoSecaoAvulsa]){
            for(const [index, secoes] of proposicao.roteiro[campoSecaoAvulsa].entries()){
                if(roteiro.recuperarVisibilidade(secoes.uuid)){
                    this.slides.push({
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        indiceSecaoAvulsa: index,
                        uuidSecaoAvulsa: secoes.uuid,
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