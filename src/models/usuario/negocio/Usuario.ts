import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {CategoriaOrgao} from '@/views/roteiro/domain/roteiro';

export const Perfil = {
  PLENARIO: CategoriaOrgao.Plenario,
  COMISSAO: CategoriaOrgao.Comissao,
  USER: 0,
} as const;

export type Perfil = (typeof Perfil)[keyof typeof Perfil];
export interface IUsuario {
  perfilAtivo: number;
  getPonto(): string;
  setPonto(ponto: string): void;
  getNome(): string;
  setNome(nome: string): void;
  getEmail(): string;
  setEmail(email: string): void;
  getCodOrgaos(): number[];
  setCodOrgaos(codOrgaos: number[]): void;
  isPlenario(): boolean;
  getComissoes(): SelectOption[];
  isComissao(): boolean;
  nomeUsuarioFormatado(): string;
  getPerfilAtivo(): Perfil;
  setPerfilAtivo(perfil: Perfil): void;
  getOpcoesPerfis(): SelectOption[];
}

export class Usuario implements IUsuario {
  private ponto: string;
  private nome: string;
  private email: string;
  private codOrgaos: number[];
  private fromPlenario: boolean;
  private comissoes: SelectOption[];
  public perfilAtivo: number;

  readonly COD_MESA_PLEN = 4;

  constructor(
    ponto: string,
    nome: string,
    email: string,
    codOrgaos: number[],
    comissoes: SelectOption[]
  ) {
    this.ponto = ponto;
    this.nome = nome;
    this.email = email;
    this.codOrgaos = codOrgaos;
    this.fromPlenario =
      this.codOrgaos.includes(this.COD_MESA_PLEN) ||
      this.codOrgaos.includes(CategoriaOrgao.Plenario);
    this.comissoes = comissoes;
    if (this.fromPlenario) {
      this.perfilAtivo = Perfil.PLENARIO;
    } else if (this.isComissao()) {
      this.perfilAtivo = Perfil.COMISSAO;
    } else {
      this.perfilAtivo = Perfil.USER;
    }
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

  getCodOrgaos(): number[] {
    return this.codOrgaos;
  }

  setCodOrgaos(codOrgaos: number[]): void {
    this.codOrgaos = codOrgaos;
  }

  isPlenario(): boolean {
    return this.fromPlenario;
  }

  getComissoes(): SelectOption[] {
    return this.comissoes;
  }

  isComissao(): boolean {
    return this.comissoes.length > 0;
  }

  nomeUsuarioFormatado(): string {
    return `${this.getNome()} ( ${this.getPonto()} )`;
  }

  getPerfilAtivo(): number {
    return this.perfilAtivo;
  }

  setPerfilAtivo(perfil: Perfil): void {
    this.perfilAtivo = perfil;
  }

  getOpcoesPerfis(): SelectOption[] {
    const perfis: SelectOption[] = [];
    if (this.isPlenario()) {
      perfis.push({text: 'Plenário', value: Perfil.PLENARIO.toString()});
    }
    if (this.isComissao()) {
      perfis.push({text: 'Comissão', value: Perfil.COMISSAO.toString()});
    }
    return perfis;
  }
}
