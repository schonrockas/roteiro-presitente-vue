export enum TextoPadrao {
    Apelido = "Novo Roteiro {dataHora} (Clique para editar)",
    Abertura = "HAVENDO NÚMERO REGIMENTAL, DECLARO ABERTA A {titulo} DO(A) {nomePrincipal}",
    Atas = "EM APRECIAÇÃO A ATA DA {numReuniao}º {tituloReuniao} REALIZADA EM {dataReuniao}h. " +
        "INFORMO QUE A LEITURA DA ATA ESTÁ DISPENSADA, NOS TERMOS DO PARÁGRAFO ÚNICO DO ARTIGO 5º DO ATO DA MESA Nº 123 DE 2020. " +
        "EM VOTAÇÃO A ATA. " +
        "AQUELES QUE A APROVAM PERMANEÇAM COMO SE ENCONTRAM" + "\n" +
        "APROVADA.",
    Expediente = "INFORMO AO PLENÁRIO QUE A RELAÇÃO COMPLETA DO EXPEDIENTE SE ENCONTRA PUBLICADA NA PÁGINA DA COMISSÃO. POR ESSE MOTIVO, DEIXO DE LER O EXPEDIENTE.",
    Encerramento = "NADA MAIS HAVENDO A TRATAR, DECLARO ENCERRADA A PRESENTE REUNIÃO E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}."
}

export enum MotivoCancelamento {
    FaltaQuorum = "Falta de Quórum",
    AberturaOrdemDia = "Abertura de Ordem do dia",
    Outros = "Outros"
}

export const TextoCancelamento = {
    [MotivoCancelamento.FaltaQuorum]: "EM VIRTUDE DA FALTA DE QUÓRUM, INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}.",
    [MotivoCancelamento.AberturaOrdemDia]: "EM VIRTUDE DA ABERTURA DA ORDEM DO DIA, INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}.",
    [MotivoCancelamento.Outros]: "EM VIRTUDE DE , INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}."
}