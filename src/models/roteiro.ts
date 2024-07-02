// import { state } from 'lit-shared-state';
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


    export class Reuniao {
        codReuniao: number | undefined;
        codOrgao: number | undefined;
        txtTitulo: string = "";
        numReuniao: string = "";
        datReuniao: string ="";
    }

    export interface Proposicao {
        id: number;
        siglaProposicao: string;
        numero: number;
        ano: number;
        titulo: string;
        ementa: string;
        incluirEmentaNoRequerimento: boolean;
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

    export interface Conf {
        header: string;
        property: string;
        hidden?: boolean;
      }

  
    // @state()
    export default class Roteiro
    {
        constructor () {}
        apelido : string | undefined = undefined;
        idModelo: string | undefined =undefined ;
        codTipoProposicao: number| undefined=undefined;
        codTipoProposicaoAutenticador:number| undefined=undefined;
        tituloDocumento: string  | undefined =undefined;
        numRequerimento: number| undefined=undefined;
        fundamentacao: string | undefined=undefined;
        destino: Destino = new Destino();
        vocativo: string| undefined=undefined;
        dispositivos: string| undefined=undefined;
        proposicao: Proposicao| undefined=undefined;
        justificacao: string| undefined=undefined;
        autoria: Autoria| undefined=undefined;
        numItem: number| undefined =undefined;
        convidados: any[]| undefined=undefined;
        textoRequerimento: string| undefined=undefined;
        categoriaOrgao: string| undefined=undefined;
        ementa: string| undefined=undefined;
        reuniao: Reuniao = new Reuniao;
        turno: number| undefined=undefined;
        retornoSenado: string| undefined=undefined;
        valueOrgao: string| undefined=undefined;
        limpaReuniao: string| undefined=undefined;
        limpaProposicao: string| undefined=undefined;
        abertura: string| undefined = "";
        aberturaAtualizada: string| undefined = "";
        linkExpediente: string| undefined=undefined;
        atas: string| undefined=undefined;
        atasAtualizada: string| undefined = "";
        linkDoc: string| undefined=undefined;   
        titleInversaoPauta: string| undefined=undefined;
        endTitleInversaoPauta: string| undefined=undefined;
        inversaoPautas: any[]| undefined=undefined;
        inversaoPautasItems: any[]| undefined=undefined;
        ordemDoDia: any[]| undefined=undefined;
        encerramento: string| undefined=undefined;
        motivoCancelamento: string| undefined=undefined;
        alteracoes : number = 0;
        tipoCancelamento : string| undefined=undefined;
        isWebSocket: boolean | undefined=undefined;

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
                categoriaOrgao: categoriaOrgao,
                orgao: orgao
            };
    
            this.destino = destino;
            this.categoriaOrgao = categoriaOrgao;
            const vocativo = this.vocativo;
            this.vocativo = "XXXX";
            this.vocativo = vocativo;
        }
    }
    export  const _roteiro = new Roteiro();