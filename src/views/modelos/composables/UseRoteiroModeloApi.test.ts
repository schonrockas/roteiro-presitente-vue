import {ref, nextTick} from 'vue';
import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {useRoteiroModeloApi} from './UseRoteiroModeloApi';
import roteiroService from '@/views/roteiro/service/roteiroService';
import {CategoriaOrgao} from '@/views/roteiro/domain/roteiro';
import axios, {tratarErroPadrao} from '@/plugins/axios';

const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();
const mockGetPerfilAtivo = vi.fn();
const mockUsuarioLogado = ref<{
  getPerfilAtivo: () => number | undefined;
} | null>({
  getPerfilAtivo: mockGetPerfilAtivo,
});

vi.mock('@/plugins/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
  tratarErroPadrao: vi.fn((e) => e?.message || 'erro padrão'),
}));

vi.mock('@/utils/messageToast', () => ({
  useCustomToast: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
  }),
}));

vi.mock('@/models/usuario/services/UseUsuarioStore', () => ({
  useUsuarioStore: vi.fn(() => ({
    usuarioLogado: mockUsuarioLogado,
  })),
}));

vi.mock('pinia', async (importOriginal) => {
  return {
    ...(await importOriginal()),
    storeToRefs: () => ({
      usuarioLogado: mockUsuarioLogado,
    }),
  };
});

vi.mock('@/views/roteiro/service/roteiroService', () => ({
  default: {
    obterRoteiroOrgao: vi.fn(),
  },
}));

describe('useRoteiroModeloApi', () => {
  let roteiroModelo;
  let api;

  beforeEach(() => {
    roteiroModelo = ref<any>(null);
    mockShowSuccess.mockReset();
    mockShowError.mockReset();
    vi.mocked(axios.get).mockReset();
    vi.mocked(axios.post).mockReset();
    vi.mocked(tratarErroPadrao).mockReset();
    mockUsuarioLogado.value = {getPerfilAtivo: mockGetPerfilAtivo};
    mockGetPerfilAtivo.mockReturnValue(123);
    vi.mocked(roteiroService.obterRoteiroOrgao).mockReset();
    api = useRoteiroModeloApi(roteiroModelo);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('processando inicia como false', () => {
    expect(api.processando.value).toBe(false);
  });

  it('processando é true durante operações assíncronas', async () => {
    let resolveFn;
    vi.mocked(roteiroService.obterRoteiroOrgao).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFn = resolve;
        })
    );
    const promise = api.obterModeloRoteiro(1);
    expect(api.processando.value).toBe(true);
    resolveFn({roteiro: {uuid: 'x'}});
    await promise;
    expect(api.processando.value).toBe(false);
  });

  it('usa tratarErroPadrao para mensagens de erro', async () => {
    vi.mocked(roteiroService.obterRoteiroOrgao).mockRejectedValue({
      message: 'msg',
    });
    vi.mocked(tratarErroPadrao).mockReturnValue('msg');
    await api.obterModeloRoteiro(1);
    expect(mockShowError).toHaveBeenCalledWith('msg');
  });

  it('obterModeloRoteiro chama roteiroService.obterRoteiroOrgao e atualiza roteiroModelo', async () => {
    const fakeRoteiro = {roteiro: {uuid: 'abc', valor: 'novo'}};
    vi.mocked(roteiroService.obterRoteiroOrgao).mockResolvedValue(fakeRoteiro);
    await api.obterModeloRoteiro(456);
    expect(api.processando.value).toBe(false);
    expect(roteiroService.obterRoteiroOrgao).toHaveBeenCalledWith(123, 456);
    expect(roteiroModelo.value).toEqual(fakeRoteiro.roteiro);
  });

  it('obterModeloRoteiro usa CategoriaOrgao.Plenario se getPerfilAtivo retornar undefined', async () => {
    mockGetPerfilAtivo.mockReturnValueOnce(undefined);
    const fakeRoteiro = {roteiro: {uuid: 'def', valor: 'padrao'}};
    vi.mocked(roteiroService.obterRoteiroOrgao).mockResolvedValue(fakeRoteiro);
    await api.obterModeloRoteiro();
    expect(roteiroService.obterRoteiroOrgao).toHaveBeenCalledWith(
      CategoriaOrgao.Plenario,
      undefined
    );
    expect(roteiroModelo.value).toEqual(fakeRoteiro.roteiro);
  });

  it('obterModeloRoteiro lida com erro e chama showError', async () => {
    const error = new Error('fail');
    vi.mocked(roteiroService.obterRoteiroOrgao).mockRejectedValue(error);
    vi.mocked(tratarErroPadrao).mockReturnValue('fail');
    await api.obterModeloRoteiro(789);
    expect(mockShowError).toHaveBeenCalledWith('fail');
    expect(api.processando.value).toBe(false);
  });

  it('salvar faz POST e mostra sucesso', async () => {
    vi.mocked(axios.post).mockResolvedValue({});
    roteiroModelo.value = {uuid: 'abc', valor: 'salvar'};
    await api.salvar(321);
    expect(axios.post).toHaveBeenCalledWith(
      '/v1/modelo/orgao/123',
      roteiroModelo.value,
      {params: {codTipoReuniao: 321}}
    );
    expect(mockShowSuccess).toHaveBeenCalledWith('Modelo salvo com sucesso.');
    expect(api.processando.value).toBe(false);
  });

  it('salvar lida com erro e chama showError', async () => {
    vi.mocked(axios.post).mockRejectedValue(new Error('erro ao salvar'));
    roteiroModelo.value = {uuid: 'abc', valor: 'salvar'};
    vi.mocked(tratarErroPadrao).mockReturnValue('erro ao salvar');
    await api.salvar(321);
    expect(mockShowError).toHaveBeenCalledWith('erro ao salvar');
    expect(api.processando.value).toBe(false);
  });

  it('obterTiposReuniao faz GET e resolve dados', async () => {
    vi.mocked(axios.get).mockResolvedValue({data: [{value: '1', text: 'A'}]});
    const result = await api.obterTiposReuniao();
    expect(axios.get).toHaveBeenCalledWith(
      '/v1/reunioes/123/tipoReuniao/selectOptions'
    );
    expect(result).toEqual([{value: '1', text: 'A'}]);
  });

  it('obterTiposReuniao rejeita em caso de erro', async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error('erro get'));
    await expect(api.obterTiposReuniao()).rejects.toThrow('erro get');
  });

  it('watch em usuarioLogado chama obterTiposReuniao e reseta tipoReuniaoSelecionada', async () => {
    vi.mocked(axios.get).mockResolvedValue({data: [{value: '2', text: 'B'}]});
    mockGetPerfilAtivo.mockReturnValue(999);
    // trigger watch
    mockUsuarioLogado.value = {getPerfilAtivo: () => 999};
    await nextTick();
    // aguarda chamada assíncrona do watch
    await new Promise((r) => setTimeout(r, 0));
    expect(api.tiposReuniao.value).toEqual([{value: '2', text: 'B'}]);
    expect(api.tipoReuniaoSelecionada.value).toBe(null);
  });
});
