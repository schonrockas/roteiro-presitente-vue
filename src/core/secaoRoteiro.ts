import {TipoListaOrador} from '@/views/orador/types/Orador';

export type SecaoRoteiro = {
  uuid: string;
  titulo: string;
  valor: string;
  isVisivel: boolean;
  tipoListaOrador?: TipoListaOrador;
};
