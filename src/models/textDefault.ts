import { StringUtils } from '@4us-dev/utils';
import ConfigState from './configState';
import Roteiro, { _roteiro } from './roteiro';
import cancelamentoService from '../../services/cancelamento-service';

export default class textDefault {
    Utils: StringUtils = new StringUtils();
    constructor() { }
    public textoAbertura: string = "HAVENDO NÚMERO REGIMENTAL, DECLARO ABERTA A {titulo} DO(A) {nomePrincipal}"
    public textoAtas: string = "EM APRECIAÇÃO A ATA DA {numReuniao}º {tituloReuniao} REALIZADA EM {dataReuniao}h. " +
        "INFORMO QUE A LEITURA DA ATA ESTÁ DISPENSADA, NOS TERMOS DO PARÁGRAFO ÚNICO DO ARTIGO 5º DO ATO DA MESA Nº 123 DE 2020. " +
        "EM VOTAÇÃO A ATA. " +
        "AQUELES QUE A APROVAM PERMANEÇAM COMO SE ENCONTRAM" + "\n" +
        "APROVADA."
    public textoExpediente: string = "INFORMO AO PLENÁRIO QUE A RELAÇÃO COMPLETA DO EXPEDIENTE SE ENCONTRA PUBLICADA NA PÁGINA DA COMISSÃO. POR ESSE MOTIVO, DEIXO DE LER O EXPEDIENTE."
    public linkExpediente: string = "Link"
    public textoEncerramento: string = "NADA MAIS HAVENDO A TRATAR, DECLARO ENCERRADA A PRESENTE REUNIÃO E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}."
    public textoCancelamentoFaltaQuorom: string = "EM VIRTUDE DA FALTA DE QUÓRUM, INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}."
    public textoCancelamentoAberturaOrdemDia: string = "EM VIRTUDE DA ABERTURA DA ORDEM DO DIA, INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}."
    public textoCancelamentoOutro: string = "EM VIRTUDE DE , INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}."
    public loadTexto(roteiro: Roteiro): textDefault {
        if (!this.Utils.isEmpty(roteiro.reuniao?.txtTitulo))
            this.textoAbertura = textDef.textoAbertura?.replace('{titulo}', roteiro.reuniao?.txtTitulo.toUpperCase())
                .replace('{nomePrincipal}', roteiro.destino?.orgao?.nomePrincipal.toUpperCase());

        if (!this.Utils.isEmpty(roteiro.reuniao?.numReuniao)){
            let dataReuniaoModificada = roteiro.reuniao?.datReuniao;
                // Removendo os segundos
                dataReuniaoModificada = dataReuniaoModificada.replace(/:\d{2}$/, '');
            this.textoAtas = textDef.textoAtas?.replace('{numReuniao}', roteiro.reuniao?.numReuniao)
                .replace('{tituloReuniao}', roteiro.reuniao?.txtTitulo.toUpperCase())
                .replace('{dataReuniao}', dataReuniaoModificada)
        }
        if (!this.Utils.isEmpty(roteiro.linkExpediente))
            this.textoExpediente = textDef.textoExpediente?.replace('{link}', roteiro.linkExpediente);

        return this;
    }

    public loadTextoByRoteiroState(roteiro: ConfigState, destino: Roteiro): textDefault {
        
        if (!this.Utils.isEmpty(roteiro.encerramento.txtTitulo)) {
            this.textoEncerramento = textDef.textoEncerramento?.replace('{txtTitulo}', roteiro.encerramento.txtTitulo?.toUpperCase())
            this.textoCancelamentoFaltaQuorom = textDef.textoCancelamentoFaltaQuorom?.replace('{txtTitulo}', roteiro.encerramento.txtTitulo?.toUpperCase())
            this.textoCancelamentoAberturaOrdemDia = textDef.textoCancelamentoAberturaOrdemDia?.replace('{txtTitulo}', roteiro.encerramento.txtTitulo?.toUpperCase())
            this.textoCancelamentoOutro = textDef.textoCancelamentoOutro?.replace('{txtTitulo}', roteiro.encerramento.txtTitulo?.toUpperCase())
        }
        if(!this.Utils.isEmpty(destino.destino?.orgao?.nomePrincipal)){
            this.textoEncerramento = textDef.textoEncerramento?.replace('{nomeOrgaoEncerramento}', destino.destino?.orgao?.nomePrincipal.toUpperCase())
            this.textoCancelamentoFaltaQuorom = textDef.textoCancelamentoFaltaQuorom?.replace('{nomeOrgaoEncerramento}', destino.destino?.orgao?.nomePrincipal.toUpperCase())
            this.textoCancelamentoAberturaOrdemDia = textDef.textoCancelamentoAberturaOrdemDia?.replace('{nomeOrgaoEncerramento}', destino.destino?.orgao?.nomePrincipal.toUpperCase())
            this.textoCancelamentoOutro = textDef.textoCancelamentoOutro?.replace('{nomeOrgaoEncerramento}', destino.destino?.orgao?.nomePrincipal.toUpperCase())
        
        }
        if(!this.Utils.isEmpty(roteiro.encerramento.nomParlamentarPresidente)){
            this.textoEncerramento = textDef.textoEncerramento?.replace('{nomParlamentarPresidente}', roteiro.encerramento.nomParlamentarPresidente.toUpperCase())
            this.textoCancelamentoFaltaQuorom = textDef.textoCancelamentoFaltaQuorom?.replace('{nomParlamentarPresidente}', roteiro.encerramento.nomParlamentarPresidente.toUpperCase())
            this.textoCancelamentoAberturaOrdemDia = textDef.textoCancelamentoAberturaOrdemDia?.replace('{nomParlamentarPresidente}', roteiro.encerramento.nomParlamentarPresidente.toUpperCase())
            this.textoCancelamentoOutro = textDef.textoCancelamentoOutro?.replace('{nomParlamentarPresidente}', roteiro.encerramento.nomParlamentarPresidente.toUpperCase())
                
        }
        if(!this.Utils.isEmpty(roteiro.encerramento.datReuniao)){
            this.textoEncerramento = textDef.textoEncerramento?.replace('{datReuniao}', roteiro.encerramento.datReuniao)
            this.textoCancelamentoFaltaQuorom = textDef.textoCancelamentoFaltaQuorom?.replace('{datReuniao}', roteiro.encerramento.datReuniao)
            this.textoCancelamentoAberturaOrdemDia = textDef.textoCancelamentoAberturaOrdemDia?.replace('{datReuniao}', roteiro.encerramento.datReuniao)
            this.textoCancelamentoOutro = textDef.textoCancelamentoOutro?.replace('{datReuniao}', roteiro.encerramento.datReuniao)
        }
        if(!this.Utils.isEmpty(roteiro.encerramento.txtTema)){
            this.textoEncerramento = textDef.textoEncerramento?.replace('{txtTema}',roteiro.encerramento.txtTema?.toUpperCase())
            this.textoCancelamentoFaltaQuorom = textDef.textoCancelamentoFaltaQuorom?.replace('{txtTema}',roteiro.encerramento.txtTema?.toUpperCase())
            this.textoCancelamentoAberturaOrdemDia = textDef.textoCancelamentoAberturaOrdemDia?.replace('{txtTema}',roteiro.encerramento.txtTema?.toUpperCase())
            this.textoCancelamentoOutro = textDef.textoCancelamentoOutro?.replace('{txtTema}',roteiro.encerramento.txtTema?.toUpperCase())
        }
           
            
        return this;
    }
}
export const textDef = new textDefault();