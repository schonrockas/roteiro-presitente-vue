// import { state } from 'lit-shared-state';
import {TextoPadrao} from '@/models/textoPadraoEnum';
import DateUtils from '@/utils/date';
import {RoteiroSlide} from './slideFactory';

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

    export type TipoSecaoAvulsaOrdemDia = 'secoesParecerDoRelator' | 'secoesVotacao'
                                        | 'secoesAnuncioVotacao' | 'secoesBancada' 
                                        | 'secoesEncerramentoDiscussao' | 'secoesReplica'
                                        | 'secoesEncaminhamento' | 'secoesEmenta';

    export type RoteiroProcedimental = {
        uuid: string;
        encaminhamento: string;
        votacao: string;
    }

    export type RoteiroProposicao = {
        parecerDoRelator: string;
        votacao: string;
        anuncioVotacao: string;
        bancada: string;
        discussao: string;
        andamento: string;
        encerramentoDiscussao: string;
        replica: string;
        oradoresDiscussao?: Orador[];
        oradoresEncaminhamento?: Orador[];
        adicionadaManualmente: boolean;
        secoesReplica: SecaoAvulsa[];
        secoesAnuncioVotacao: SecaoAvulsa[];
        secoesVotacao: SecaoAvulsa[];
        secoesBancada: SecaoAvulsa[];
        secoesParecerDoRelator: SecaoAvulsa[];
        secoesEncerramentoDiscussao: SecaoAvulsa[];
        secoesEncaminhamento: SecaoAvulsa[];
        secoesEmenta: SecaoAvulsa[];
        roteirosProcedimentais:  Record<TipoProcedimental, RoteiroProcedimental>;
    }

    export enum TipoProcedimental {
        RETIRADA_PAUTA = "RETIRADA DE PAUTA",
        VOTACAO_NOMINAL_RETIRADA_PAUTA = "VOTAÇÃO NOMINAL RETIRADA DE PAUTA",
        VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO= "VOTAÇÃO NOMINAL ADIAMENTO DE DISCUSSÃO",
        ADIAMENTO_DISCUSSAO = "ADIAMENTO DA DISCUSSÃO",
        ENCERRAMENTO_DISCUSSAO = "ENCERRAMENTO DA DISCUSSÃO",
        VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO = "VOTAÇÃO NOMINAL ENCERRAMENTO DE DISCUSSÃO",
        VOTACAO_NOMINAL_ADIAMENTO_VOTACAO = "VOTAÇÃO NOMINAL ADIAMENTO DE VOTAÇÃO",
        ADIAMENTO_VOTACAO = "ADIAMENTO DA VOTAÇÃO",
        VOTACAO_NOMINAL = "VOTAÇÃO NOMINAL",
        DESTAQUE = "DESTAQUE",
        VOTACAO_NOMINAL_DESTAQUE = "VOTAÇÃO NOMINAL DE DESTAQUE"
    }


    export type Procedimental = {
        idItemPastaPlenario: number;
        descricao: string;
        autor: string;
        idSituacao: number;
        descSituacao: string;
        tipo: TipoProcedimental;
        codArquivoAutenticado: string;
        labelDestaque: string;
        descricaoDestaque: string;
        roteiro: RoteiroProcedimental;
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

    export type TipoSecaoAvulsaRoteiro = 'secoesAbertura' | 'secoesAtas' 
                | 'secoesEncerramento' | 'secoesLinkExpediente';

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
                            proposicaoExistente.roteiro.roteirosProcedimentais = proposicaoExterna.roteiro.roteirosProcedimentais;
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

        obterConteudoSlide(slide : RoteiroSlide): string {
            if(slide.procedimentalSlide && slide.proposicaoSlide){
                const {indiceSessao, indiceSubsessao, 
                    indiceProposicao} = slide.proposicaoSlide;

                const {tipoProcedimental, campoProcedimental, indiceProcedimental} = slide.procedimentalSlide;

                const proposicao = this.ordemDia[indiceSessao]
                    .subsessao[indiceSubsessao]
                    .proposicoes[indiceProposicao];

                if(tipoProcedimental === TipoProcedimental.DESTAQUE){
                    const destaque = proposicao.procedimentais?.DESTAQUE[indiceProcedimental];
                    if(campoProcedimental == 'ementa'){
                        return `<strong>${destaque?.labelDestaque}</strong></br>${destaque?.descricao}`;
                    }
                    return destaque?.roteiro[campoProcedimental];
                }

                if(proposicao.roteiro.roteirosProcedimentais){
                    return proposicao.roteiro.roteirosProcedimentais[tipoProcedimental][campoProcedimental];
                }
               
                return "";
            }  
            
            if(slide.proposicaoSlide && slide.proposicaoSlide.campoOrdemDia){
                //Ordem do dia
                const {indiceSessao, indiceSubsessao, 
                    indiceProposicao, campoOrdemDia} = slide.proposicaoSlide;

                const proposicao = this.ordemDia[indiceSessao]
                .subsessao[indiceSubsessao]
                .proposicoes[indiceProposicao];

                if(campoOrdemDia === 'parecerDoRelator'){
                    return `<strong>${proposicao.nomeProposicaoExtenso}</strong>
                            </br>${proposicao.ementa}
                            </br>${proposicao.roteiro[campoOrdemDia]}`;
                }

                const conteudo = proposicao.roteiro[campoOrdemDia];

                if(slide.indiceSecaoAvulsa !== null && slide.indiceSecaoAvulsa !== undefined){
                    return proposicao.roteiro[campoOrdemDia as TipoSecaoAvulsaOrdemDia]
                            [slide.indiceSecaoAvulsa].valor;
                }
                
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

            if(slide.indiceSecaoAvulsa !== null && slide.indiceSecaoAvulsa !== undefined){
                return this[slide.conteudo as TipoSecaoAvulsaRoteiro][slide.indiceSecaoAvulsa].valor;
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

        atualizarSecaoAvulsa(secaoAvulsa: SecaoAvulsa, tipo:TipoSecaoAvulsaRoteiro){
            const secaoExistente = this[tipo].filter(secao => secao.uuid === secaoAvulsa.uuid);

            if(secaoExistente.length > 0){
                secaoExistente[0].titulo = secaoAvulsa.titulo;
                secaoExistente[0].valor = secaoAvulsa.valor;
            } else {
                this[tipo].push(secaoAvulsa);
            }
        }

        removerSecaoAvulsa(indexSecao: number, tipo: TipoSecaoAvulsaRoteiro){
            this[tipo].splice(indexSecao, 1);
        }

        recuperarVisibilidade(identificador: string): boolean {
            const componente = this.visibilidadeComponentes.find(c => c.elemento === identificador);
            return componente ? componente.visivel : true;
        }

        setVisibilidadeComponente(identificador: string, visivel: boolean) {
            const componente = this.visibilidadeComponentes.find(c => c.elemento === identificador);
            if (componente) {
                componente.visivel = visivel;
            } else {
                this.visibilidadeComponentes.push({ elemento: identificador, visivel: visivel });
            }
        }

        getVisibilidadeComponente(identificador: string): boolean {
            const componente = this.visibilidadeComponentes.find(c => c.elemento === identificador);
            return componente ? componente.visivel : true;
        }
    }

    

