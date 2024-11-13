export enum TextoPadrao {
    Apelido = "Novo Roteiro {dataHora} (Clique para editar)",
    Abertura = 
            "A LISTA DE PRESENÇA REGISTRA O COMPARECIMENTO DE _ SENHORAS DEPUTADAS E SENHORES DEPUTADOS.  \n\n" +
            "ESTÁ ABERTA A SESSÃO. \n\n" +
            "SOB A PROTEÇÃO DE DEUS E EM NOME DO POVO BRASILEIRO INICIAMOS OS NOSSOS TRABALHOS. \n",
    Atas = "EM APRECIAÇÃO A ATA DA {numReuniao}º {tituloReuniao} REALIZADA EM {dataReuniao}h. " +
        "NOS TERMOS DO PARÁGRAFO ÚNICO DO ART 5º DO ATO DA MESA Nº 123, DE 2020, FICA DISPENSADA A LEITURA DA ATA DA SESSÃO ANTERIOR. ",
    Expediente = "INFORMO AO PLENÁRIO QUE A RELAÇÃO COMPLETA DO EXPEDIENTE SE ENCONTRA PUBLICADA NA PÁGINA DA COMISSÃO. POR ESSE MOTIVO, DEIXO DE LER O EXPEDIENTE.",
    Encerramento = "NADA MAIS HAVENDO A TRATAR, DECLARO ENCERRADA A PRESENTE REUNIÃO E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}.",
    BrevesComunicacoes = "PASSA-SE ÀS BREVES COMUNICAÇÕES. ",
    Introducao = "A LISTA DE PRESENÇA REGISTRA O COMPARECIMENTO DE ______ SENHORAS DEPUTADAS E SENHORES DEPUTADOS. \n\n " +
      "PASSA-SE À ORDEM DO DIA. "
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

export enum TextoVotacao {
    Nominal = "A PRESIDÊNCIA SOLICITA ÀS SENHORAS DEPUTADAS E AOS SENHORES DEPUTADOS QUE REGISTREM SEUS VOTOS NO SISTEMA ELETRÔNICO DE VOTAÇÃO.\n\n" +
      "ESTÁ INICIADA A VOTAÇÃO.",
    Simbolica = "EM VOTAÇÃO. \n\n" +
      "AQUELES QUE FOREM PELA APROVAÇÃO PERMANEÇAM COMO SE ACHAM."
}