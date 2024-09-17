import Roteiro, { Procedimental, Proposicao, TipoProcedimental } from "./roteiro";
type RoteiroKey = keyof Roteiro;

export type VotacaoNominalSlide = {
    txtProcedimental: string;
    labelCampoProcedimental: string;
    campoProcedimental: string;
    indiceProcedimental: number;
    tipoProcedimental: TipoProcedimental.VOTACAO_NOMINAL_PROCEDIMENTAL;
    indiceProcedimentalPai: number;
    txtProcedimentalPai: string;
    tipoProcedimentalPai: TipoProcedimental;
    codProcedimental: string;
    codProcedimentalVotacaoNominal: string;
}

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
    
}

export type RoteiroSlide = { 
    titulo: string; 
    conteudo: RoteiroKey;
    proposicaoSlide?: ProposicaoSlide;
    procedimentalSlide?: ProcedimentalSlide;
    votacaoNominalSlide?: VotacaoNominalSlide;
    
}

class SlideFactory {
    slides: RoteiroSlide[];

    constructor(){
        this.slides = [];
    }

    buildSlides(roteiro: Roteiro): RoteiroSlide[]{
        //TODO verificar visibilidade componentes                
        this.slides.push({ "titulo": "Abertura", "conteudo": 'abertura'});
        this.slides.push({ "titulo": "Atas", "conteudo": 'atas'});
        this.slides.push({ "titulo": "Expediente", "conteudo": 'expediente'});
        
        this.buildOrdemDiaSlides(roteiro);
        
        
        this.slides.push({ "titulo": "Encerramento", "conteudo": 'encerramento'});
    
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
                    let proposicaoBaseSlide= {
                        ... slideOrdemDiaBase,
                        "nomeProposicao": `ITEM ${proposicao.ordemItem} - ${proposicao.nomeProposicao}`,
                        "ementa": proposicao.sinopse, 
                        "indiceProposicao": indexProposicao,
                        "codProposicao": proposicao.codProposicao
                    }

                    this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.RETIRADA_PAUTA);
                    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Leitura do Parecer",
                            "campoOrdemDia": "parecerDoRelator"
                        }
                    });

                    this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_DISCUSSAO);

    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Discussão",
                            "campoOrdemDia": "discussao",
                        }
                    });
    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Réplica do Relator",
                            "campoOrdemDia": "replica",
                        }
                    });
    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Anúncio da votação",
                            "campoOrdemDia": "anuncioVotacao"
                        }
                    });

                    this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.ADIAMENTO_VOTACAO);

    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Encaminhamento",
                            "campoOrdemDia": "andamento",
                        }
                    });

                    this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.VOTACAO_NOMINAL);

    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Orientação de bancada",
                            "campoOrdemDia": "bancada",
                        }
                    });
    
                    this.slides.push({ 
                        ... slideBase,
                        "conteudo": 'ordemDia',
                        proposicaoSlide: {
                            ... proposicaoBaseSlide,
                            "labelCampoOrdemDia": "Votação",
                            "campoOrdemDia": "votacao",
                        }
                    });

                    this.buildProcedimentaisSlides(slideBase, proposicaoBaseSlide, proposicao, TipoProcedimental.DESTAQUE);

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
                        labelCampoProcedimental: 'Votação',
                        campoProcedimental: 'votacao'
                    }
                });

                this.buildVotacaoNominalProcedimental(slideBase, proposicaoBaseSlide, procedimental, index);
            }
        }
    }

    buildVotacaoNominalProcedimental(slideBase, proposicaoBaseSlide, 
        procedimental : Procedimental, indexProcedimentalPai: number){

        if(procedimental.votacoesNominal && procedimental.votacoesNominal.length > 0){
            for(const [indexVotNominal, votacaoNominal] of procedimental.votacoesNominal.entries()){
                const procedimentalSlideBase = {
                    txtProcedimental: votacaoNominal.descricao,
                    tipoProcedimentalPai: procedimental.tipo,
                    txtProcedimentalPai: procedimental.descricao,
                    indiceProcedimentalPai: indexProcedimentalPai,
                    codProcedimental: procedimental.codArquivoAutenticado,
                    codProcedimentalVotacaoNominal: votacaoNominal.codArquivoAutenticado
                }

                this.slides.push({
                    ... slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ... proposicaoBaseSlide
                    },
                    votacaoNominalSlide: {
                        ... procedimentalSlideBase,
                        tipoProcedimental: TipoProcedimental.VOTACAO_NOMINAL_PROCEDIMENTAL,
                        labelCampoProcedimental: 'Encaminhamento',
                        campoProcedimental: 'encaminhamento',
                        indiceProcedimental: indexVotNominal
                    }
                });

                this.slides.push({
                    ... slideBase,
                    "conteudo": 'ordemDia',
                    proposicaoSlide: {
                        ... proposicaoBaseSlide
                    },
                    votacaoNominalSlide: {
                        ... procedimentalSlideBase,
                        tipoProcedimental: TipoProcedimental.VOTACAO_NOMINAL_PROCEDIMENTAL,
                        labelCampoProcedimental: 'Votação',
                        campoProcedimental: 'votacao',
                        indiceProcedimental: indexVotNominal
                    }
                });
            }
        }
    }
    
}


export const slideFactory = new SlideFactory();