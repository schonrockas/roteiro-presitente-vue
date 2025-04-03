import {SelectOption} from '@/components/AutocompleteAsync.vue';

export type OrgaoPerfil = {
  codOrgao: number;
  nome: string;
  sigla: string;
};

export type Perfil = {
  opcoesOrgaos: OrgaoPerfil[];
  isPlenario;
  isComissaoPermanente;
  isComissaoTemporaria;
};

export interface IUsuario {
  perfilAtivo: number;
  getPonto(): string;
  setPonto(ponto: string): void;
  getNome(): string;
  setNome(nome: string): void;
  getEmail(): string;
  setEmail(email: string): void;
  nomeUsuarioFormatado(): string;
  getPerfilAtivo(): number;
  getPerfilAtivoLabel(): string;
  setPerfilAtivo(perfil: number): void;
  getPerfil(): Perfil;
  getOpcoesPerfis(): SelectOption[];
}

export class Usuario implements IUsuario {
  private ponto: string;
  private nome: string;
  private email: string;
  public perfilAtivo: number;
  private perfil: Perfil;

  static readonly COD_MESA_PLEN = 4;

  constructor(ponto: string, nome: string, email: string, perfil: Perfil) {
    this.ponto = ponto;
    this.nome = nome;
    this.email = email;
    this.perfil = perfil;
    this.perfilAtivo =
      perfil.opcoesOrgaos.length > 0 ? perfil.opcoesOrgaos[0]?.codOrgao : 0;
  }

  getPonto(): string {
    return this.ponto;
  }

  setPonto(ponto: string): void {
    this.ponto = ponto;
  }

  getNome(): string {
    return this.nome;
  }

  setNome(nome: string): void {
    this.nome = nome;
  }

  getEmail(): string {
    return this.email;
  }

  setEmail(email: string): void {
    this.email = email;
  }

  nomeUsuarioFormatado(): string {
    return `${this.getNome()} ( ${this.getPonto()} )`;
  }

  getPerfilAtivo(): number {
    return this.perfilAtivo;
  }

  getPerfilAtivoLabel(): string {
    return (
      this.perfil.opcoesOrgaos.find(
        (orgao) => orgao.codOrgao == this.getPerfilAtivo()
      )?.nome || ''
    );
  }

  setPerfilAtivo(perfil: number): void {
    this.perfilAtivo = perfil;
  }

  getPerfil(): Perfil {
    return this.perfil;
  }

  getOpcoesPerfis(): SelectOption[] {
    return this.perfil.opcoesOrgaos.map((perfil) => ({
      value: perfil.codOrgao.toString(),
      text: perfil.sigla,
    }));
  }
}
