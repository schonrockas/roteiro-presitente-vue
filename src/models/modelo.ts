


    export interface Attrs {
        name: string;
        id: string;
        label: string;
        placeholder: string;
    }

    export interface Componente {
        tipo: string;
        id: string;
        nomePropriedade: string;
        requerido?: any;
        attrs: Attrs[];
    }

 export default class Modelo
  {

      
      constructor (public siglaTipo: string) 
      {
          //TODO
      }
     idModelo!: string;
     tipo!: string;
     codTipoProposicao!: Number;
     codTipoProposicaoAutenticador!: Number;
     titulo!: string;
     tituloResumido!: string;
     orientacaoPreenchimento!: string;
     fundamentacoes!: string[];
     indexacao!: string[];
     categoriasOrgaoDestinoPermitidas!: string[];
     componentes!: Componente[];
     textoComplementarTemplate!: string;
     categoriaOrgao!: string;
     turno!: Number;
    
    
  }