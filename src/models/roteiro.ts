// import { state } from 'lit-shared-state';
import {TextoPadrao} from "@/models/textoPadraoEnum";
import DateUtils from "@/utils/date";
import { ref } from 'vue';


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

    // export interface Proposicao {
    //     id: number;
    //     siglaProposicao: string;
    //     numero: number;
    //     ano: number;
    //     titulo: string;
    //     ementa: string;
    //     incluirEmentaNoRequerimento: boolean;
    // }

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
        Encerramento = "encerramento",
        Cancelamento = "cancelamento"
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
        votacao: string;
        anuncioVotacao: string;
        bancada: string;
        discussao: string;
        andamento: string;
        replica: string;
        ativo: boolean;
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
    }

    export type Proposicao = {
        subTitulo: string;
        nomeAutor: string;
        prefixoAutor: string;
        nomeProposicao: string;
        ementa: string;
        nomeProposicaoExtenso: string;
        ordemItem: number;
        codProposicao: number;
        sinopse: string;
        subtituloFormatado: string;
        tituloFormatado: string;
        roteiro: RoteiroProposicao;
        procedimentais?: {[key:string] : Procedimental[]}
    }
    export default class Roteiro{
        codRoteiroPresidente: number | null | undefined = null;
        apelido : string | null = null;
        // idModelo: string | null = null;
        codTipoProposicao: number | null = null;
        // codTipoProposicaoAutenticador:number | null = null;
        // tituloDocumento: string | null = null;
        // numRequerimento: number | null = null;
        // fundamentacao: string | null = null;
        destino: Destino | null = null;
        vocativo: string | null = null;
        // dispositivos: string | null = null;
        // proposicao: Proposicao | null = null;
        // justificacao: string | null = null;
        // autoria: Autoria | null = null;
        // numItem: number | null = null;
        // convidados: any[] = [];
        // textoRequerimento: string | null = null;
        categoriaOrgao: CategoriaOrgao | null = null;
        // ementa: string | null = null;
        reuniao: Reuniao | null = null;
        // turno: number | null = null;
        // retornoSenado: string | null = null;
        // valueOrgao: string | null = null;
        // limpaReuniao: string | null = null;
        // limpaProposicao: string | null = null;
        abertura: string;
        // aberturaAtualizada: string | null = null;
        linkExpediente: string | null = null;
        atas: string;
        // atasAtualizada: string | null = null;
        linkDoc: string;
        // titleInversaoPauta: string | null = null;
        // endTitleInversaoPauta: string | null = null;
        inversaoPautas: any[] = [];
        inversaoPautasItems: any[] = [];
        ordemDia: Sessao[] = [];
        encerramento: string;
        motivoCancelamento: string | null = null;
        // alteracoes : number | null = null;
        tipoCancelamento : string | null = null;
        visibilidadeComponentes = ref(new Map<string, boolean>());

        constructor() {
            this.apelido = TextoPadrao.Apelido
            .replace("{dataHora}", DateUtils
                .formatarData(new Date(), 'dd/MM/yyyy hh:mm'));
            this.abertura = TextoPadrao.Abertura;
            this.atas = TextoPadrao.Atas;
            this.linkDoc = TextoPadrao.Expediente;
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
    }

    

