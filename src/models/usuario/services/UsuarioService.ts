// import AuthService from '@/auth/AuthService';
import {Usuario} from '../negocio/Usuario';
import ComissoesService from './ComissoesService';
import pldClient from '@/plugins/pldClient';
import {User} from 'oidc-client-ts';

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
  async criarUsuario(oidcUser: User): Promise<Usuario> {
    try {
      const ponto = oidcUser.profile.preferred_username || '';
      const perfisOrgaoResponse = await this.buscarUsuarioSileg(ponto);
      const comissoesPermanentes =
        await ComissoesService.obterComissoesPermanentes(
          perfisOrgaoResponse.orgaos
        );

      return Usuario.criarUsuario(
        ponto,
        oidcUser.profile.name || '',
        oidcUser.profile.email || '',
        perfisOrgaoResponse.orgaos,
        comissoesPermanentes,
        perfisOrgaoResponse.perfis
      );
    } catch (error) {
      console.error(error);
      // AuthService.signIn();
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
};
