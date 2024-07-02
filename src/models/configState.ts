import { StringUtils } from '@4us-dev/utils';
// import { state } from 'lit-shared-state';
import { APP_VERSION } from '../../build';

export class Encerramento {
  txtTitulo: string = '';
  nomParlamentarPresidente: string = '';
  datReuniao: any | '';
  txtTema: string = '';
}
// @state()
export default class ConfigState {
  constructor() {}

  inversaoPautas: any[] | undefined = undefined;
  openAbertura: string | undefined = undefined;
  ordemDiaRequerimentos: any[] | undefined = undefined;
  listaOpcao: any[] | undefined = undefined;
  disabledSalvarRoteiro: boolean = true;
  existsDataDb: boolean = false;
  visibleLoading: boolean = false;
  loadOrdemDoDia: boolean = false;
  fromDatabase: boolean = false;
  codOrgao : number | undefined = undefined;
  codReuniao : number | undefined = undefined;
  alteracoes : number = 0
  encerramento: Encerramento = new Encerramento();
  version : string = APP_VERSION;
  loadTVR : boolean = false;
  tipoCancelamento: string | undefined = undefined;
  motivoCancelamento: string | undefined = undefined;
  nomeCampoFinal: string | undefined = undefined;
  parecer: any | undefined = undefined;
  codigosProposicoes: any[] | undefined = undefined;
  tramitacoes: any[] | undefined = undefined;
  options: { tratamento: string; selected: boolean; }[] | undefined;
  pastas: any[] | undefined = undefined;
  //novo SIMPRO será usado para todos os órgaaos no futuro
  pastasPplen: any[] | undefined = undefined;
  displayOrgao: String = 'none';
  origemBy : string | undefined = undefined;

  public hideAbertura() {
    this.openAbertura = 'none';
  }

  public disableSalvarRoteiro() {
    this.disabledSalvarRoteiro = true;
  }

  public enableSalvarRoteiro() {
    this.disabledSalvarRoteiro = false;
  }

  public loading() {
    this.visibleLoading = true;
  }

  public notLoading() {
    this.visibleLoading = false;
  }

  get offline () : boolean
  {
    return (new StringUtils().isEmpty(sessionStorage.getItem('offline')) ? false : true);
  }

  set offline(offline : boolean){
      if (offline){
        sessionStorage.setItem('offline', '1')
      } else {
        sessionStorage.removeItem('offline');
      }
  }
}
export const configState = new ConfigState();
