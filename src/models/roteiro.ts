// import { state } from 'lit-shared-state';
import {TextoPadrao} from "@/models/textoPadraoEnum";
import DateUtils from "@/utils/date";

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
    export class Destino {
        categoriaOrgao: string = "";
        orgao: Orgao = new Orgao();
    }


    export type Reuniao = {
        codigo: string;
        codOrgao: string;
        titulo: string;
        numero: number;
        dataReuniao: string;
        dataReuniaoFormatada: string;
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
        Plenario = "PLEN",
        Comissao = "COM"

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

    export type RoteiroProposicao = {
        parecerDoRelator: string;
        secoesParecerDoRelator: SecaoAvulsa[];
        votacao: string;
        secoesVotacao: SecaoAvulsa[];
        anuncioVotacao: string;
        secoesAnuncioVotacao: SecaoAvulsa[];
        bancada: string;
        secoesBancada: SecaoAvulsa[];
        discussao: string;
        andamento: string;
        encerramentoDiscussao: string;
        secoesEncerramentoDiscussao: SecaoAvulsa[];
        replica: string;
        secoesReplica: SecaoAvulsa[];
        ativo: boolean;
        adicionadaManualmente: boolean;
        oradoresDiscussao?: Orador[];
        oradoresEncaminhamento?: Orador[];
    }

    export enum TipoProcedimental {
        RETIRADA_PAUTA = "RETIRADA DE PAUTA",
        ADIAMENTO_DISCUSSAO = "ADIAMENTO DA DISCUSSÃO",
        ENCERRAMENTO_DISCUSSAO = "ENCERRAMENTO DA DISCUSSÃO",
        ADIAMENTO_VOTACAO = "ADIAMENTO DA VOTAÇÃO",
        VOTACAO_NOMINAL = "VOTAÇÃO NOMINAL",
        DESTAQUE = "DESTAQUE",
        INVERSAO_PAUTA = "INVERSÃO DE PAUTA"
    }

    export type RoteiroProcedimental = {
        encaminhamento: string;
        votacao: string;
    }

    export type Procedimental = {
        idItemPastaPlenario: number;
        descricao: string;
        autor: string;
        idSituacao: number;
        descSituacao: string;
        tipo: TipoProcedimental;
        roteiro: RoteiroProcedimental;
        codArquivoAutenticado: string;
        votacoesNominal: Procedimental[];
    }

    export type SecaoAvulsa = {
        uuid: string;
        titulo: string;
        valor: string;
    }


    export enum TipoOrador{
        DISCUSSAO = "DISCUSSAO",
        ENCAMINHAMENTO = "ENCAMINHAMENTO"
    }

    export type Orador = {
        codOrgao: number,
        codProposicao: number,
        datInscricao: string,
        dataLista: string,
        dataUltimaFalaPequenoExpediente: string,
        idLista: number,
        ideCadastro: string,
        indFavoravelProposicao: boolean,
        jaFalou: boolean,
        nomeBlocoFederacao: string,
        nomeLiderenca: string,
        nomeLista: string,
        nomeOrador: string,
        nomeOradorFormatado: string,
        nomeProposicao: string,
        nomeTipoLista: TipoOrador,
        posicao: number,
        sigPartido: string,
        sigUF: string,
        situacao: string,
        textoAnuncio: string,
        exibirApresentacao?:boolean
    }

    export type OradorPorTipo = {
        TipoOrador : Orador[]
    }

    export type Proposicao = {
        nomeAutor: string;
        prefixoAutor: string;
        nomeProposicao: string;
        ementa: string;
        nomeProposicaoExtenso: string;
        ordemItem: number;
        codProposicao: number;
        sinopse: string;
        subTitulo: string;
        tituloFormatado: string;
        roteiro: RoteiroProposicao;
        procedimentais?:  Record<TipoProcedimental, Procedimental[]>;
        oradoresDiscussao?: Orador[];
        oradoresEncaminhamento?: Orador[];
    }

    export type ProcedimentalSlide = {
        codProcedimental: string;
        txtProcedimental: string;
        labelCampoProcedimental: string;
        campoProcedimental: string;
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
    }

    type RoteiroKey = keyof Roteiro;
    export default class Roteiro{
        codRoteiroPresidente: number | null | undefined = null;
        apelido : string | null = null;
        destino: Destino | null = null;
        vocativo: string | null = null;
        categoriaOrgao: CategoriaOrgao | null = null;
        reuniao: Reuniao | null = null;
        abertura: string;
        linkExpediente: string | null = null;
        atas: string;
        expediente: string;
        inversaoPautas: any[] = [];
        inversaoPautasItems: any[] = [];
        ordemDia: Sessao[] = [];
        encerramento: string;
        motivoCancelamento: string | null = null;
        tipoCancelamento : string | null = null;
        secoesAbertura: SecaoAvulsa[] = [];
        secoesAtas: SecaoAvulsa[] = [];
        secoesEncerramento: SecaoAvulsa[] = [];
        secoesLinkExpediente: SecaoAvulsa[] = [];
        visibilidadeComponentes:{ elemento: string, visivel: boolean }[] = [];
        secaoAvulsa: {[key:string] : SecaoAvulsa} = {};
       
        readonly sessaoRascunho = "Rascunho";

        constructor() {
            this.apelido = TextoPadrao.Apelido
            .replace("{dataHora}", DateUtils
                .formatarData(new Date(), 'dd/MM/yyyy hh:mm'));
            this.abertura = TextoPadrao.Abertura;
            this.atas = TextoPadrao.Atas;
            this.expediente = TextoPadrao.Expediente;
            this.encerramento = TextoPadrao.Encerramento;
        }

        buildPlenario(): void {
            const categoriaOrgao = "PLEN";

            const orgao = {
                id: 180,
                idOrgaoPai: 0,
                tipoOrgao: 4,
                nome: "Plenário",
                nomePrincipal: "Plenário",
                apelido: "PLENÁRIO",
                sigla: "PLEN",
                ativo: true,
                impremeNumeroAvulsoNaPauta: false,
                codOrgaoLegislativo: 0,
                secretario: "",
                codLocalReuniao: 0,
                recebeRequerimentos: false,
                recebeEmendas: false,
                recebeTramitacao: false,
                descricaoTipo: "",
                siglaEApelido: "PLEN - Plenário"
            };

            const destino: Destino = {
                categoriaOrgao: CategoriaOrgao.Plenario,
                orgao: orgao
            };

            this.destino = destino;
            this.categoriaOrgao = CategoriaOrgao.Plenario;
            const vocativo = this.vocativo;
            this.vocativo = "XXXX";
            this.vocativo = vocativo;
        }

        adicionarProposicaoRascunho(proposicao : Proposicao){
            let indexRascunho = this.ordemDia.findIndex(sessao => sessao.titulo === this.sessaoRascunho);

            if(indexRascunho == -1){
                indexRascunho = this.ordemDia.push({
                    titulo: this.sessaoRascunho,
                    letra: "X",
                    subsessao: []
                }) - 1;
            }

            if(!this.ordemDia[indexRascunho].subsessao.length){
                this.ordemDia[indexRascunho].subsessao.push({
                    titulo: "",
                    proposicoes: []
                });
            }

            proposicao.roteiro.adicionadaManualmente = true;

            this.ordemDia[indexRascunho].subsessao[0].proposicoes.push(proposicao);
        }

        obterProposicoesRascunho() : Proposicao[]{
            return this.ordemDia.find(sessao => sessao.titulo === this.sessaoRascunho)?.subsessao[0].proposicoes 
                    || [];
        }

        obterProposicoesMap() {
            const proposicoesMap = new Map<number, Proposicao>();
            this.ordemDia.forEach(sessao => {
                sessao.subsessao.forEach(subsessao => {
                    subsessao.proposicoes.forEach(proposicao => {
                        proposicoesMap.set(proposicao.codProposicao, proposicao);
                    });
                });
            });
            return proposicoesMap;
        }

        mergeOrdemDia(ordemDiaExterno: Sessao[]) : Sessao[]{
           const proposicoesMap = this.obterProposicoesMap();

           if(!proposicoesMap.size){
            this.ordemDia = ordemDiaExterno;
            return this.ordemDia;
           }

            for(const [indexSessaoExterna, sessaoExterna] of ordemDiaExterno.entries()){
                for(const [indexSubsessao, subsessao] of sessaoExterna.subsessao.entries()){
                    subsessao.proposicoes.forEach(proposicaoExterna => {
                        const proposicaoExistente = proposicoesMap.get(proposicaoExterna.codProposicao);
                        if(proposicaoExistente){
                            proposicaoExterna.roteiro = proposicaoExistente.roteiro;
                            //TODO corrigir merge secao avulsa
                            // if(proposicaoExistente.secaoAvulsa){
                            //     proposicaoExterna.secaoAvulsa = proposicaoExistente.secaoAvulsa;
                            // }
                            if(proposicaoExistente.procedimentais && Object.keys(proposicaoExistente.procedimentais).length > 0){
                                //TODO merge procedimentais
                                proposicaoExterna.procedimentais = proposicaoExistente.procedimentais;
                            }
                            proposicoesMap.delete(proposicaoExterna.codProposicao);
                        }
                    })
                }
            }
          

           this.ordemDia = ordemDiaExterno;

           
           if(proposicoesMap.size){
                proposicoesMap.forEach(proposicao => {
                    if(proposicao.roteiro.adicionadaManualmente){
                        this.adicionarProposicaoRascunho(proposicao);
                    }
                });
           }

           return this.ordemDia;
        }

        obterSlides(): RoteiroSlide[]{
            //TODO verificar visibilidade componentes
            let slides: RoteiroSlide[] = [];
            
            slides.push({ "titulo": "Abertura", "conteudo": 'abertura'});
            slides.push({ "titulo": "Atas", "conteudo": 'atas'});
            slides.push({ "titulo": "Expediente", "conteudo": 'expediente'});
            

            this.ordemDia.forEach((sessao, indexSessao) => {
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
                        if(proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]){
                            //TODO Inserir slide procedimental
                            for(let retiradaPauta of proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]){
                                slides.push({
                                    ... slideBase,
                                    "conteudo": 'ordemDia',
                                    proposicaoSlide: {
                                        ... proposicaoBaseSlide
                                    },
                                    procedimentalSlide: {
                                        codProcedimental: retiradaPauta.codArquivoAutenticado,
                                        txtProcedimental: retiradaPauta.descricao,
                                        labelCampoProcedimental: 'Encaminhamento',
                                        conteudo: 'encaminhamento'
                                    }
                                });
                                slides.push({
                                    ... slideBase,
                                    "conteudo": 'ordemDia',
                                    proposicaoSlide: {
                                        ... proposicaoBaseSlide
                                    },
                                    procedimentalSlide: {
                                        codProcedimental: retiradaPauta.codArquivoAutenticado,
                                        txtProcedimental: retiradaPauta.descricao,
                                        labelCampoProcedimental: 'Votação',
                                        conteudo: 'votacao'
                                    }
                                });
                            }
                        } 
                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Leitura do Parecer",
                                "campoOrdemDia": "parecerDoRelator"
                            }
                        });

                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Discussão",
                                "campoOrdemDia": "discussao",
                            }
                        });

                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Réplica do Relator",
                                "campoOrdemDia": "replica",
                            }
                        });

                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Anúncio da votação",
                                "campoOrdemDia": "anuncioVotacao"
                            }
                        });

                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Encaminhamento",
                                "campoOrdemDia": "andamento",
                            }
                        });

                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Orientação de bancada",
                                "campoOrdemDia": "bancada",
                            }
                        });

                        slides.push({ 
                            ... slideBase,
                            "conteudo": 'ordemDia',
                            proposicaoSlide: {
                                ... proposicaoBaseSlide,
                                "labelCampoOrdemDia": "Votação",
                                "campoOrdemDia": "votacao",
                            }
                        });
                    });
                });
            });
            
            slides.push({ "titulo": "Encerramento", "conteudo": 'encerramento'});

            return slides;
        }

        obterConteudoSlide(slide : RoteiroSlide): string {
            if(slide.procedimentalSlide){
                //TODO resgatar conteudo procedimental
                
            }  
            
            if(slide.proposicaoSlide && slide.proposicaoSlide.campoOrdemDia){
                //Ordem do dia
                const {indiceSessao, indiceSubsessao, 
                    indiceProposicao, campoOrdemDia} = slide.proposicaoSlide;

                const proposicao = this.ordemDia[indiceSessao]
                .subsessao[indiceSubsessao]
                .proposicoes[indiceProposicao];

                const conteudo = proposicao.roteiro[campoOrdemDia];
                
                let oradoresInfo = '';

                if(campoOrdemDia == 'discussao'){
                    let oradoresDiscussao = proposicao.roteiro.oradoresDiscussao;
                    if(oradoresDiscussao && oradoresDiscussao.length > 0){
                        oradoresInfo = this.formatarExibicaoOradores(oradoresDiscussao);
                    }
                    return `${proposicao.roteiro.discussao}</br></br>
                    ${oradoresInfo}</br>
                    ${proposicao.roteiro.encerramentoDiscussao}`;
                }

                if(campoOrdemDia == 'andamento') {
                    let oradoresEncaminhamento = proposicao.roteiro.oradoresEncaminhamento;
                    if(oradoresEncaminhamento && oradoresEncaminhamento.length > 0){
                        oradoresInfo = this.formatarExibicaoOradores(oradoresEncaminhamento);
                    }
                    return `${proposicao.roteiro.andamento}</br></br>
                            ${oradoresInfo}</br>`;
                }

                return conteudo;
            }

            return this[slide.conteudo] || "";
           
        }

        formatarExibicaoOradores(oradores : Orador[]) : string{
            let oradoresInfo = '';
            for(let orador of oradores){
                if(orador.exibirApresentacao){
                    oradoresInfo += `${orador.textoAnuncio} ${orador.jaFalou ? ':falou' : ''}`;
                    oradoresInfo += '</br>';
                }
            }
            return oradoresInfo;
        }

        atualizarExibicaoOrador(idOrador: string, exibirApresentacao: boolean, jaFalou: boolean){
            let proposicoes = this.obterProposicoesMap();
            for(let proposicao of proposicoes.values()){
                this.atualizarOrador(idOrador, exibirApresentacao, jaFalou, proposicao.roteiro.oradoresDiscussao);
                this.atualizarOrador(idOrador, exibirApresentacao, jaFalou, proposicao.roteiro.oradoresEncaminhamento);
            }
        }

        atualizarOrador(idOrador: string, exibirApresentacao: boolean, jaFalou: boolean, oradores?: Orador[] ){
            if(oradores){
                for(let orador of oradores){
                    if(orador.ideCadastro === idOrador){
                        orador.exibirApresentacao = exibirApresentacao;
                        orador.jaFalou = jaFalou;
                    }
                }
            }
        }
    }

    

