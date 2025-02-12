import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {CategoriaOrgao} from '@/views/roteiro/domain/roteiro';

export const Perfil = {
  PLENARIO: {id: CategoriaOrgao.Plenario, nome: 'Plenário'},
  COMISSAO: {id: CategoriaOrgao.Comissao, nome: 'Comissão'},
  COMISSAO_TEMPORARIA: {
    id: CategoriaOrgao.ComissaoTemporaria,
    nome: 'Comissão Temporária',
  },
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
  getComissoesPermanentes(): SelectOption[];
  nomeUsuarioFormatado(): string;
  getPerfis(): Perfil[];
  getPerfilAtivo(): number;
  setPerfilAtivo(perfil: number): void;
  getOpcoesPerfis(): SelectOption[];
}

export class Usuario implements IUsuario {
  private ponto: string;
  private nome: string;
  private email: string;
  private comissoesPermanentes: SelectOption[];
  public perfilAtivo: number;
  private perfis: Perfil[];

  static readonly COD_MESA_PLEN = 4;

  constructor(
    ponto: string,
    nome: string,
    email: string,
    comissoesPermanentes: SelectOption[],
    perfis: Perfil[]
  ) {
    this.ponto = ponto;
    this.nome = nome;
    this.email = email;
    this.perfis = perfis;
    this.perfilAtivo = perfis[0].id;
    this.comissoesPermanentes = comissoesPermanentes;
  }

  static criarUsuario(
    ponto: string,
    nome: string,
    email: string,
    codOrgaos: number[],
    comissoes: SelectOption[],
    perfisSileg: string[]
  ): Usuario {
    const perfis: Perfil[] = [];

    if (
      codOrgaos.includes(Usuario.COD_MESA_PLEN) ||
      codOrgaos.includes(CategoriaOrgao.Plenario)
    ) {
      perfis.push(Perfil.PLENARIO);
    }

    if (comissoes.length > 0) {
      perfis.push(Perfil.COMISSAO);
    }

    if (perfisSileg.includes('PLD_GERENCIAR_QUALQUER_TEMPORARIA')) {
      perfis.push(Perfil['Comissão temporária']);
    }

    return new Usuario(ponto, nome, email, comissoes, perfis);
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

  getComissoesPermanentes(): SelectOption[] {
    return this.comissoesPermanentes;
  }

  nomeUsuarioFormatado(): string {
    return `${this.getNome()} ( ${this.getPonto()} )`;
  }

  getPerfilAtivo(): number {
    return this.perfilAtivo;
  }

  getPerfilAtivoLabel(): string {
    return (
      this.perfis.find((perfil) => perfil.id === this.perfilAtivo)?.nome || ''
    );
  }

  setPerfilAtivo(perfil: number): void {
    this.perfilAtivo = perfil;
  }

  getPerfis(): Perfil[] {
    return this.perfis;
  }

  getOpcoesPerfis(): SelectOption[] {
    return this.perfis.map((perfil) => ({
      value: perfil.id,
      text: perfil.nome,
    }));
  }
}
