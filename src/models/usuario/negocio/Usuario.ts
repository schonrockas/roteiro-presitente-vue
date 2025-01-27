import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {CategoriaOrgao} from '@/views/roteiro/domain/roteiro';

export interface IUsuario {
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
}

export class Usuario implements IUsuario {
  private ponto: string;
  private nome: string;
  private email: string;
  private codOrgaos: number[];
  private fromPlenario: boolean;
  private comissoes: SelectOption[];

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
}
