type Nullable<T> = T | undefined;

export class Grupo {
  constructor(id, titulo) {
    this.id = id;
    this.titulo = titulo;
  }
  id: Nullable<number> = undefined;
  titulo: Nullable<string> = undefined;
}

export class Item {
  id: Nullable<number> = undefined;
  uuid: string = Item.generateUniqueId();
  subTitulo: Nullable<string> = undefined;
  numero: Nullable<number> = undefined;
  nomeAutor: string = '';
  prefixoAutor: string = '';
  nomeProposicao: Nullable<string> = undefined;
  letra: Nullable<string> = undefined;
  parecer: Nullable<string> = undefined;
  relator: Nullable<string> = undefined;
  ementa: string = '';
  vista: Nullable<string> = undefined;
  andamento: Nullable<string> = undefined;
  nomeProposicaoExtenso: Nullable<string> = undefined;
  tipo: Nullable<string> = undefined;
  requerente: Nullable<string> = undefined;
  tipoRelator: Nullable<string> = undefined;
  grupo: Grupo[] = [];
  codTipoProposicao: Nullable<number> = undefined;
  ativo: boolean = true;
  reqRetirada: Nullable<number> = undefined;
  reqRetirada_Votacao: Nullable<number> = undefined;
  reqParecer: Nullable<number> = undefined;
  reqParecer_Votacao: Nullable<number> = undefined;
  reqEncerramentoDiscussao: Nullable<number> = undefined;
  reqEncerramentoDiscussao_Votacao: Nullable<number> = undefined;
  reqAdiamentoVotacao: Nullable<number> = undefined;
  reqAdiamentoVotacao_Votacao: Nullable<number> = undefined;
  reqVotacao: Nullable<number> = undefined;
  reqVotacao_Votacao: Nullable<number> = undefined;
  reqEncaminhamento: Nullable<number> = undefined;
  reqEncaminhamento_Votacao: Nullable<number> = undefined;
  codProposicao: Nullable<number> = undefined;

  static generateUniqueId(): string {
    let uuid = 'id_' + `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    return uuid.replace(/-/g, '');
  }
}

export class Subsessao {
  constructor(titulo: string = '') {
    this.titulo = titulo;
  }
  agrupavel: boolean = false;
  titulo: string = '';
  idSubsessao: Nullable<number> = undefined;
  itens: Item[] = [];
}

export default class OrdemDoDia {
  constructor(titulo: string = '', letra: string = '') {
    this.titulo = titulo;
    this.letra = letra;
  }

  titulo: string = '';
  letra: string = '';
  subsessao: Subsessao[] = [];
}

export class ModeloAndamento {
  constructor() {}

  requerimento: string =
    'PARA ENCAMINHAR A FAVOR, CONCEDO A PALAVRA AO AUTOR DO REQUERIMENTO, DEPUTADO {autor}.' +
    '\nPARA ENCAMINHAR CONTRA, CONCEDO A PALAVRA AO DEPUTADO ... ' ;

  projetoLei: string =
    'CONCEDO A PALAVRA AO RELATOR, DEPUTADO {autor} , PARA PROFERIR SEU PARECER. ' +
    'EM DISCUSSÃO O PARECER DO RELATOR. ' +
    'NÃO HAVENDO (MAIS) QUEM QUEIRA DISCUTIR, DECLARO ENCERRADA A DISCUSSÃO. ' +
    'EM VOTAÇÃO O PARECER. ' +
    'AQUELES QUE O APROVAM, PERMANEÇAM COMO SE ENCONTRAM... ' +
    'APROVADO! ';

  tvr: string =
    'PASSA-SE À APRECIAÇÃO, EM BLOCO, DOS ATOS DE OUTORGA E DE RENOVAÇÃO DE OUTORGA DE ' +
    'SERVIÇOS DE RADIODIFUSÃO SONORA E DE SONS E IMAGENS, ITENS {item} ' +
    'DA PAUTA: ';

  votacao: string =
    'EM VOTAÇÃO O <emvotacao>. AQUELES QUE O APROVAM PERMANEÇAM COMO SE ' +
    'ENCONTRAM...\n APROVADO.';

  discussao: string =
    'EM DISCUSSÃO O PARECER DO RELATOR {nomeOrador} - {sigPartido} - {sigUF} ' +
    'NÃO HAVENDO (MAIS) QUEM QUEIRA DISCUTIR, DECLARO ENCERRADA A DISCUSSÃO.';

  parecer: string =
    'CONCEDO A PALAVRA AO RELATOR, DEPUTADO <txtNomeParlamentar> PARA PROFERIR SEU PARECER.';

  parecerPadrao: string = 'LIDO O PARECER PELO RELATOR.';

  bancada: string = 'PARA ORIENTAR A BANCADA, PELO PRAZO DE UM MINUTO...';
}

export const listOrdemDoDia: OrdemDoDia[] = [];
export const ordemDoDia = new OrdemDoDia();
