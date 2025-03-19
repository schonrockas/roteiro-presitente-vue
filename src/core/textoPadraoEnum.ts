export enum MotivoCancelamento {
  FaltaQuorum = 'Falta de Quórum',
  AberturaOrdemDia = 'Abertura de Ordem do dia',
  Outros = 'Outros',
  Padrao = 'Padrão',
}

export const TextoCancelamento = {
  [MotivoCancelamento.FaltaQuorum]:
    'EM VIRTUDE DA FALTA DE QUÓRUM, INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}.',
  [MotivoCancelamento.AberturaOrdemDia]:
    'EM VIRTUDE DA ABERTURA DA ORDEM DO DIA, INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}.',
  [MotivoCancelamento.Outros]:
    'EM VIRTUDE DE , INFORMO QUE A PRESENTE REUNIÃO DEIXA DE SER REALIZADA E CONVOCO: {txtTitulo} PARA {datReuniao} COM O TEMA {txtTema}.',
  [MotivoCancelamento.Padrao]: 'TESTE',
};

export enum TextoVotacao {
  Nominal = 'A PRESIDÊNCIA SOLICITA ÀS SENHORAS DEPUTADAS E AOS SENHORES DEPUTADOS QUE REGISTREM SEUS VOTOS NO SISTEMA ELETRÔNICO DE VOTAÇÃO.\n\n' +
    'ESTÁ INICIADA A VOTAÇÃO.',
  Simbolica = 'EM VOTAÇÃO. \n\n' +
    'AQUELES QUE FOREM PELA APROVAÇÃO PERMANEÇAM COMO SE ACHAM.',
}
