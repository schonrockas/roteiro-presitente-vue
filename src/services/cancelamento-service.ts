import { configState } from '../formManager/models/configState';
import modeloService from './modelo-service';


export default {

  async getCancelamento(codOrgao: any, codReuniao: any) {
  
    let dados;
    dados = await modeloService.getReunioes(codOrgao)
    if (dados != null) {
      dados.map((pautas) => {
        if (pautas.codEstadoReuniao == 2 && pautas.codReuniao == codReuniao) {
          configState.encerramento = pautas;
                    
        }

      })
    }
    return dados;
  }
}
