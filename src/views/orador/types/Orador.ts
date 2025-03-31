export enum SituacaoOrador {
  CHAMADO = 'chamado',
  FALOU = 'falou',
  INSCRITO = '',
}

export enum TipoListaOrador {
  DISCUSSAO = 'Discussão',
  ENCAMINHAMENTO = 'Encaminhamento',
  RETIRADA_PAUTA = 'REQUERIMENTO DE RETIRADA DE PAUTA',
  VOTACAO_NOMINAL_RETIRADA_PAUTA = 'VOTAÇÃO NOMINAL DE REQUERIMENTO DE RETIRADA DE PAUTA',
  ADIAMENTO_DISCUSSAO = 'REQUERIMENTO DE ADIAMENTO DE DISCUSSÃO',
  VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO = 'VOTAÇÃO NOMINAL DE REQUERIMENTO DE ADIAMENTO DE DISCUSSÃO',
  ENCERRAMENTO_DISCUSSAO = 'REQUERIMENTO DE ENCERRAMENTO DE DISCUSSÃO',
  VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO = 'VOTAÇÃO NOMINAL DE ENCERRAMENTO DE DISCUSSÃO',
  ADIAMENTO_VOTACAO = 'REQUERIMENTO DE ADIAMENTO DE VOTAÇÃO',
  VOTACAO_NOMINAL_ADIAMENTO_VOTACAO = 'VOTAÇÃO NOMINAL DE REQUERIMENTO DE ADIAMENTO DE VOTAÇÃO',
  VOTACAO_NOMINAL_MERITO = 'REQUERIMENTO DE VOTAÇÃO NOMINAL DO MÉRITO',
  VOTACAO_NOMINAL_DESTAQUE = 'REQUERIMENTO DE VOTAÇÃO NOMINAL DE DESTAQUE',
  DESTAQUES = 'DESTAQUES E EMENDAS AGLUTINATIVAS',
  QUEBRA_INTERSTICIO = 'QUEBRA DE INTERSTÍCIO',
  ALTERACAO_ORDEM_TRABALHO = 'ALTERAÇÃO DA ORDEM DOS TRABALHOS',
  VOTACAO_NOMINAL_EXTRA_PAUTA = 'EXTRA PAUTA',
}

export type TipoListaOradorKeys = keyof typeof TipoListaOrador;

export type Orador = {
  nomeTipoLista: TipoListaOrador;
  posicao: number;
  datInscricao: string;
  ideCadastro: string;
  nomeOrador: string;
  situacao: SituacaoOrador;
  sigPartido: string;
  nomeBlocoFederacao: string;
  sigUF: string;
  nomeLideranca: string;
  indFavoravelProposicao: boolean;
  dataUltimaFalaPequenoExpediente: string;
  codProposicao: number;
  nomeProposicao: string;
  nomeDestaque: string;
  exibirApresentacao: boolean;
  isChamado: boolean;
  isFalou: boolean;
  nomeOradorFormatado: string;
  tipoLista: string;
  isFavoravel: boolean;
};
