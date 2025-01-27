import {Usuario} from '../negocio/Usuario';
import {jwtDecode} from 'jwt-decode';
import ComissoesService from './ComissoesService';
import pldClient from '@/plugins/pldClient';

export type UsuarioConfig = {
  lastRoute: {
    route: string;
  };
  codOrgaoFluxo: number;
  codPastaFluxo: string;
  scrollBarraPastas: number;
  tabIndexPainelDetalhe: number;
  retornoBusca: {
    id: number;
    titulo: string;
    origem: string;
  };
};

export type OrgaisPerfisResponse = {
  orgaos: number[];
  perfis: string[];
  configuracoes: UsuarioConfig;
};

export interface DecodedToken {
  exp: number;
  iat: number;
  auth_time: number;
  jti: string;
  iss: string;
  sub: string;
  typ: string;
  azp: string;
  session_state: string;
  acr: string;
  allowed_origins: string[];
  scope: string;
  sid: string;
  email_verified: boolean;
  name: string;
  preferred_username: string;
  given_name: string;
  family_name: string;
  email: string;
}

export default {
  // buscarUsuarioAutenticado() {
  //   return axios.get(`${import.meta.env.VITE_API_PLD}/usuario-autenticado`);
  // },
  async criarUsuario(token: string): Promise<Usuario> {
    //TODO criar usuário e setar na store ou devolver usuário?
    try {
      const decodedToken = jwtDecode<DecodedToken>(token);
      const ponto = decodedToken.preferred_username;
      const perfisOrgaoResponse = await this.buscarUsuarioSileg(ponto);
      const comissoes = await ComissoesService.obterComissoes(
        perfisOrgaoResponse.orgaos
      );

      return new Usuario(
        decodedToken.preferred_username,
        decodedToken.name,
        decodedToken.email,
        perfisOrgaoResponse.orgaos,
        comissoes
      );
    } catch (error) {
      console.error(error);
      throw new Error('Erro ao tentar construir usuário logado');
    }
  },
  buscarUsuarioSileg(ponto: string): Promise<OrgaisPerfisResponse> {
    return new Promise((resolve, reject) => {
      pldClient
        .get<OrgaisPerfisResponse>(
          `/servico-sileg/usuarios/${ponto}/orgaos-e-perfis`
        )
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },
  // buscarOrgaosDoUsuario() {
  //   return axios.get(
  //     `${import.meta.env.VITE_API_PLD}/usuario-autenticado/orgaos`
  //   );
  // },
  // refreshUsuarioAutenticado() {
  //   return axios.patch(
  //     `${import.meta.env.VITE_API_PLD}/usuario-autenticado/refresh`
  //   );
  // },
  // salvarConfiguracaoDeUsuario(configuracao: any) {
  //   return axios.put(
  //     `${import.meta.env.VITE_PLD_SILEG_API}/configuracoes-usuario`,
  //     configuracao,
  //     {headers: {'Content-Type': 'text/plain'}}
  //   );
  // },
};
