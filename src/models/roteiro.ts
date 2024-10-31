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

    export type TipoListaOradorKeys = keyof typeof TipoListaOrador;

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

    export enum TipoListaOrador {
        DISCUSSAO = "Discussão",
        ENCAMINHAMENTO = "Encaminhamento",
        RETIRADA_PAUTA = "REQUERIMENTO DE RETIRADA DE PAUTA",
        VOTACAO_NOMINAL_RETIRADA_PAUTA = "VOTAÇÃO NOMINAL DE REQUERIMENTO DE RETIRADA DE PAUTA",
        ADIAMENTO_DISCUSSAO = "REQUERIMENTO DE ADIAMENTO DE DISCUSSÃO",
        VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO = "VOTAÇÃO NOMINAL DE REQUERIMENTO DE ADIAMENTO DE DISCUSSÃO",
        ENCERRAMENTO_DISCUSSAO = "REQUERIMENTO DE ENCERRAMENTO DE DISCUSSÃO",
        VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO = "VOTAÇÃO NOMINAL DE ENCERRAMENTO DE DISCUSSÃO",
        ADIAMENTO_VOTACAO = "REQUERIMENTO DE ADIAMENTO DE VOTAÇÃO",
        VOTACAO_NOMINAL_ADIAMENTO_VOTACAO = "VOTAÇÃO NOMINAL DE REQUERIMENTO DE ADIAMENTO DE VOTAÇÃO",
        VOTACAO_NOMINAL_MERITO = "REQUERIMENTO DE VOTAÇÃO NOMINAL DO MÉRITO",
        VOTACAO_NOMINAL_DESTAQUE = "REQUERIMENTO DE VOTAÇÃO NOMINAL DE DESTAQUE",
        DESTAQUES = "DESTAQUES E EMENDAS AGLUTINATIVAS"
    }

    const tipoProcedimentalToTipoListaOrador: Record<TipoProcedimental, TipoListaOrador> = {
        [TipoProcedimental.RETIRADA_PAUTA]: TipoListaOrador.RETIRADA_PAUTA,
        [TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]: TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA,
        [TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]: TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO,
        [TipoProcedimental.ADIAMENTO_DISCUSSAO]: TipoListaOrador.ADIAMENTO_DISCUSSAO,
        [TipoProcedimental.ENCERRAMENTO_DISCUSSAO]: TipoListaOrador.ENCERRAMENTO_DISCUSSAO,
        [TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]: TipoListaOrador.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO,
        [TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]: TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO,
        [TipoProcedimental.ADIAMENTO_VOTACAO]: TipoListaOrador.ADIAMENTO_VOTACAO,
        [TipoProcedimental.VOTACAO_NOMINAL]: TipoListaOrador.VOTACAO_NOMINAL_MERITO,
        [TipoProcedimental.DESTAQUE]: TipoListaOrador.DESTAQUES,
        [TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]: TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE
    };

    export enum SituacaoOrador {
        CHAMADO = "chamado",
        FALOU = "falou",
        INSCRITO = ""
    }

    export type Orador = {
        nomeTipoLista: TipoListaOrador,
        posicao: number,
        datInscricao: string,
        ideCadastro: string,
        nomeOrador: string,
        situacao: SituacaoOrador,
        sigPartido: string,
        nomeBlocoFederacao: string,
        sigUF: string,
        nomeLideranca: string,
        indFavoravelProposicao: boolean,
        dataUltimaFalaPequenoExpediente: string,
        codProposicao: number,
        nomeProposicao: string,
        nomeDestaque: string,
        exibirApresentacao: boolean,
        isChamado: boolean,
        isFalou: boolean,
        nomeOradorFormatado: string
    }

    export type RoteiroProposicao = {
        parecerDoRelator: string;
        votacao: string;
        anuncioVotacao: string;
        bancada: string;
        discussao: string;
        andamento: string;
        encerramentoDiscussao: string;
        ementa: string;
        replica: string;
        oradores: Record<TipoListaOrador, Orador[]>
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
            console.log('Slide', slide);
            
            if(slide.procedimentalSlide && slide.proposicaoSlide){
                
                const {indiceSessao, indiceSubsessao, indiceProposicao} = slide.proposicaoSlide;

                const {tipoProcedimental, campoProcedimental, indiceProcedimental} = slide.procedimentalSlide;

                const proposicao = this.ordemDia[indiceSessao].subsessao[indiceSubsessao].proposicoes[indiceProposicao];

                console.log("Tipo Procedimental", tipoProcedimental);

                if(tipoProcedimental === TipoProcedimental.DESTAQUE){
                    const destaque = proposicao.procedimentais?.DESTAQUE[indiceProcedimental];
                    if(campoProcedimental == 'ementa'){
                        return `<strong>${destaque?.labelDestaque}</strong></br>${destaque?.descricao}`;
                    }
                    if(campoProcedimental == 'encaminhamento'){
                        const oradoresInfo = this.construirHtmlOradores(
                          proposicao.roteiro.oradores['DESTAQUES']
                            .filter(orador => destaque?.labelDestaque.includes(orador.nomeDestaque))
                        );
                        return `<strong>${destaque?.roteiro.encaminhamento}</strong>
                                </br>${oradoresInfo}`;
                    }
                    return destaque?.roteiro[campoProcedimental];
                }

                if(proposicao.roteiro.roteirosProcedimentais){
                    if(campoProcedimental == 'encaminhamento'){
                        const oradoresInfo = this.construirHtmlOradores(
                            proposicao.roteiro.oradores[tipoProcedimentalToTipoListaOrador[tipoProcedimental]]
                        );
                        return `<strong>${proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
                                            .encaminhamento}</strong>
                                </br>${oradoresInfo}`;
                    }
                    return proposicao.roteiro.roteirosProcedimentais[tipoProcedimental]
                            [campoProcedimental];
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

                console.log(proposicao.roteiro.oradores);
                if(campoOrdemDia == 'discussao'){
                    const oradoresInfo = this.construirHtmlOradores(proposicao.roteiro.oradores['Discussão']);
                    return `${proposicao.roteiro.discussao}</br></br>
                            ${oradoresInfo}</br>
                            ${proposicao.roteiro.encerramentoDiscussao}`;
                }
                
                if(campoOrdemDia == 'andamento') {
                    const oradoresInfo = this.construirHtmlOradores(proposicao.roteiro.oradores['Encaminhamento']);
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
            oradorInfo += `<td class="orador-info ${posicao}">${orador.isChamado ? '✔️' : '❌'}</td>`;
            oradorInfo += `<td class="orador-info ${posicao}">${orador.isFalou ? '✔️' : '❌'}</td>`;
        
            return oradorInfo;
        }

        atualizarExibicaoOrador(idOrador: string, exibirApresentacao: boolean, jaFalou: boolean, chamado: boolean){
            let proposicoes = this.obterProposicoesMap();
            for(let proposicao of proposicoes.values()){
                this.atualizarOrador(idOrador, exibirApresentacao, jaFalou, chamado, proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]);
                this.atualizarOrador(idOrador, exibirApresentacao, jaFalou, chamado, proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]);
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

    

