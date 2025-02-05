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

export enum TextoVotacao {
    Nominal = "A PRESIDÊNCIA SOLICITA ÀS SENHORAS DEPUTADAS E AOS SENHORES DEPUTADOS QUE REGISTREM SEUS VOTOS NO SISTEMA ELETRÔNICO DE VOTAÇÃO.\n\n" +
      "ESTÁ INICIADA A VOTAÇÃO.",
    Simbolica = "EM VOTAÇÃO. \n\n" +
      "AQUELES QUE FOREM PELA APROVAÇÃO PERMANEÇAM COMO SE ACHAM."
}

// export enum TextoInversaoPauta {
//     padrao = "\n<p>➤ ENCONTRAM-SE SOBRE A MESA OS SEGUINTES <strong>REQUERIMENTOS DE INVERSÃO DE PAUTA</strong>:</p>\n" +
//     "{inversaoPauta}" +
//     "\n➤ SUBMETO À VOTAÇÃO, EM BLOCO, DOS REQUERIMENTOS DE INVERSÃO APRESENTADOS." +
//     "\n➤ AQUELES QUE OS APROVAM PERMANEÇAM COMO SE ENCONTRAM ..." +
//     "\n➤ APROVADAS AS INVERSÕES DE PAUTA."
// }
export enum TextoInversaoPauta {
    flesha = "=>",
    padrao = `${TextoInversaoPauta.flesha} ENCONTRAM-SE SOBRE A MESA OS SEGUINTES REQUERIMENTOS DE INVERSÃO DE PAUTA:
    \n{inversaoPauta}
    \n${TextoInversaoPauta.flesha} SUBMETO À VOTAÇÃO, EM BLOCO, DOS REQUERIMENTOS DE INVERSÃO APRESENTADOS.
    \n${TextoInversaoPauta.flesha} AQUELES QUE OS APROVAM PERMANEÇAM COMO SE ENCONTRAM ...
    \n${TextoInversaoPauta.flesha} APROVADAS AS INVERSÕES DE PAUTA.
    `
}