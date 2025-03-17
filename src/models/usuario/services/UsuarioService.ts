// import AuthService from '@/auth/AuthService';
import axios from '@/plugins/axios';
import {Perfil, Usuario} from '../negocio/Usuario';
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
    const ponto = oidcUser.profile.preferred_username || '';
    const perfilUsuario = await this.obterPerfilUsuario(ponto);

    return new Usuario(
      ponto,
      oidcUser.profile.name || '',
      oidcUser.profile.email || '',
      perfilUsuario
    );
  },
  obterPerfilUsuario(ponto: string): Promise<Perfil> {
    return new Promise((resolve, reject) => {
      axios
        .get<Perfil>(`/v1/public/perfil/${ponto}`)
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },
};
