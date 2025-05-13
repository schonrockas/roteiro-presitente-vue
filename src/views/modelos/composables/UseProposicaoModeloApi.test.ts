import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {ref, nextTick} from 'vue';
import {useProposicaoModeloApi} from './UseProposicaoModeloApi';
import axios from '@/plugins/axios';
import {tratarErroPadrao} from '../../../plugins/axios';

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

describe('useProposicaoModeloApi', () => {
  let roteiroProposicao;
  let tipoProposicaoSelecionada;
  let api;

  beforeEach(() => {
    roteiroProposicao = ref<any>({uuid: 'abc', valor: 'old'});
    tipoProposicaoSelecionada = ref<any>(null);
    mockShowSuccess.mockReset();
    mockShowError.mockReset();
    vi.mocked(axios.get).mockReset();
    vi.mocked(axios.post).mockReset();
    vi.mocked(tratarErroPadrao).mockReset();
    mockUsuarioLogado.value = {getPerfilAtivo: mockGetPerfilAtivo};
    mockGetPerfilAtivo.mockReturnValue(123);
    api = useProposicaoModeloApi(roteiroProposicao, tipoProposicaoSelecionada);
  });

  afterEach(() => {
    api.stopWatch();
    vi.clearAllMocks();
  });

  it('processando inicia como false', () => {
    expect(api.processando.value).toBe(false);
  });

  it('obterModeloRoteiro não faz nada se tipoProposicaoSelecionada for null', async () => {
    tipoProposicaoSelecionada.value = null;
    await api.obterModeloRoteiro();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('obterModeloRoteiro faz GET e atualiza roteiroProposicao', async () => {
    tipoProposicaoSelecionada.value = 'TIPO1';
    vi.mocked(axios.get).mockResolvedValue({
      data: {uuid: 'novo', valor: 'novoValor'},
    });
    await api.obterModeloRoteiro();
    expect(axios.get).toHaveBeenCalledWith(
      '/v1/modelo/orgao/123/tipoProposicao/TIPO1'
    );
    expect(roteiroProposicao.value).toEqual({uuid: 'novo', valor: 'novoValor'});
    expect(api.processando.value).toBe(false);
  });

  it('obterModeloRoteiro lida com erro e chama showError', async () => {
    tipoProposicaoSelecionada.value = 'TIPO2';
    const error = new Error('erro get');
    vi.mocked(axios.get).mockRejectedValue(error);
    vi.mocked(tratarErroPadrao).mockReturnValue('erro get');
    await api.obterModeloRoteiro();
    expect(mockShowError).toHaveBeenCalledWith('erro get');
    expect(api.processando.value).toBe(false);
  });

  it('salvarModelo não faz nada e mostra erro se tipoProposicaoSelecionada for null', async () => {
    tipoProposicaoSelecionada.value = null;
    await api.salvarModelo();
    expect(axios.post).not.toHaveBeenCalled();
    expect(mockShowError).toHaveBeenCalledWith(
      'Selecione um tipo de proposição primeiro.'
    );
  });

  it('salvarModelo faz POST e mostra sucesso', async () => {
    tipoProposicaoSelecionada.value = 'TIPO3';
    vi.mocked(axios.post).mockResolvedValue({});
    await api.salvarModelo();
    expect(axios.post).toHaveBeenCalledWith(
      '/v1/modelo/orgao/123/tipoProposicao/TIPO3',
      roteiroProposicao.value
    );
    expect(mockShowSuccess).toHaveBeenCalledWith('Modelo salvo com sucesso.');
    expect(api.processando.value).toBe(false);
  });

  it('salvarModelo lida com erro e chama showError', async () => {
    tipoProposicaoSelecionada.value = 'TIPO4';
    const error = new Error('erro post');
    vi.mocked(axios.post).mockRejectedValue(error);
    vi.mocked(tratarErroPadrao).mockReturnValue('erro post');
    await api.salvarModelo();
    expect(mockShowError).toHaveBeenCalledWith('erro post');
    expect(api.processando.value).toBe(false);
  });

  it('watch em usuarioLogado chama obterModeloRoteiro se tipoProposicaoSelecionada existir', async () => {
    tipoProposicaoSelecionada.value = 'TIPO5';
    vi.mocked(axios.get).mockResolvedValue({data: {uuid: 'w', valor: 'z'}});
    // Altere o valor do ref para disparar o watch
    mockUsuarioLogado.value = {getPerfilAtivo: () => 456};
    await nextTick();
    expect(axios.get).toHaveBeenCalledWith(
      '/v1/modelo/orgao/456/tipoProposicao/TIPO5'
    );
    expect(roteiroProposicao.value).toEqual({uuid: 'w', valor: 'z'});
  });

  it('watch em usuarioLogado não chama obterModeloRoteiro se tipoProposicaoSelecionada for null', async () => {
    tipoProposicaoSelecionada.value = null;
    mockUsuarioLogado.value = {getPerfilAtivo: () => 789};
    await nextTick();
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('processando é true durante operações assíncronas', async () => {
    tipoProposicaoSelecionada.value = 'TIPO6';
    let resolveGet;
    vi.mocked(axios.get).mockImplementation(
      () => new Promise((resolve) => (resolveGet = resolve))
    );
    const promise = api.obterModeloRoteiro();
    expect(api.processando.value).toBe(true);
    resolveGet({data: {uuid: 'a', valor: 'b'}});
    await promise;
    expect(api.processando.value).toBe(false);

    let resolvePost;
    vi.mocked(axios.post).mockImplementation(
      () => new Promise((resolve) => (resolvePost = resolve))
    );
    const promise2 = api.salvarModelo();
    expect(api.processando.value).toBe(true);
    resolvePost({});
    await promise2;
    expect(api.processando.value).toBe(false);
  });

  it('usa tratarErroPadrao para mensagens de erro', async () => {
    tipoProposicaoSelecionada.value = 'TIPO7';
    vi.mocked(tratarErroPadrao).mockReturnValue('mensagem tratada');
    vi.mocked(axios.get).mockRejectedValue(new Error('erro get'));
    await api.obterModeloRoteiro();
    expect(mockShowError).toHaveBeenCalledWith('mensagem tratada');
    vi.mocked(axios.post).mockRejectedValue(new Error('erro post'));
    await api.salvarModelo();
    expect(mockShowError).toHaveBeenCalledWith('mensagem tratada');
  });
});
