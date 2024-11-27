export enum TextoPadrao {
    Apelido = "Novo Roteiro {dataHora} (Clique para editar)",
    Abertura = 
            "A LISTA DE PRESENÇA REGISTRA O COMPARECIMENTO DE _ SENHORAS DEPUTADAS E SENHORES DEPUTADOS.  \n\n" +
            "ESTÁ ABERTA A SESSÃO. \n\n" +
            "SOB A PROTEÇÃO DE DEUS E EM NOME DO POVO BRASILEIRO INICIAMOS OS NOSSOS TRABALHOS. \n",
    Atas = "NOS TERMOS DO PARÁGRAFO ÚNICO DO ART 5º DO ATO DA MESA Nº 123, DE 2020, FICA DISPENSADA A LEITURA DA ATA DA SESSÃO ANTERIOR. ",
    Expediente = "INFORMO AO PLENÁRIO QUE A RELAÇÃO COMPLETA DO EXPEDIENTE SE ENCONTRA PUBLICADA NA PÁGINA DA COMISSÃO. POR ESSE MOTIVO, DEIXO DE LER O EXPEDIENTE.",
    Encerramento = "NADA MAIS HAVENDO A TRATAR, VOU ENCERRAR OS TRABALHOS, ANTES CONVOCANDO SESSÃO DELIBERATIVA EXTRAORDINÁRIA PARA _______, (DIA DA SEMANA), (DIA) DE (MÊS), ÀS (HORA) HORAS E (MINUTOS) MINUTOS, COM A SEGUINTE ORDEM DO DIA:\n" +
      " \n" +
      "HAVERÁ MATÉRIA SOBRE A MESA PARA DELIBERAÇÃO\n" +
      "ESTÁ ENCERRADA A SESSÃO\n",
    BrevesComunicacoes = "PASSA-SE ÀS BREVES COMUNICAÇÕES. ",
    Introducao = "A LISTA DE PRESENÇA REGISTRA O COMPARECIMENTO DE ______ SENHORAS DEPUTADAS E SENHORES DEPUTADOS. \n\n " +
      "PASSA-SE À ORDEM DO DIA. ",
    ItemProcedimentalVotacaoNominal = "REQUER A VOTAÇÃO NOMINAL DO REQUERIMENTO QUE SOLICITA A RETIRADA DE PAUTA DO {numeroProjeto} \n" + 
    "Autor: {nomeAutor}",
    NominalAdiantamentoDiscussao = "REQUER A VOTAÇÃO NOMINAL DO ADIAMENTO DE DISCUSSÃO.\n" + 
    "Autor: {nomeAutor}",
    NominalAdiantamentoVotacao = "REQUER A VOTAÇÃO NOMINAL DO ADIAMENTO DE VOTAÇÃO.\n"+ 
    "Autor: {nomeAutor}",
    RetiradaPauta = "REQUER A RETIRADA DO {numeroProjeto} DA PAUTA DA PRESENTE SESSÃO.\n"+ 
    "Autor: {nomeAutor}",
    AdiamentoDiscussao = "REQUER ADIAMENTO POR {numeroSessao} SESSÃO(ÕES) DA DISCUSSÃO DO {numeroProjeto}, CONSTANTE DA PAUTA DA PRESENTE SESSÃO.\n"+ 
    "Autor: {nomeAutor}",
    AdiamentoVotacao = "REQUER ADIAMENTO POR {numeroSessao} SESSÃO(ÕES) DA VOTAÇÃO DO {numeroProjeto}, CONSTANTE DA PAUTA DA PRESENTE SESSÃO\n" + 
    "Autor: {nomeAutor}"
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