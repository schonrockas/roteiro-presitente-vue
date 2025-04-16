import {mount, flushPromises} from '@vue/test-utils';
import {describe, it, expect, vi, beforeEach} from 'vitest';
import Roteiros from './Roteiros.vue';
import roteiroService from './service/roteiroService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useRouter} from 'vue-router';
import {CategoriaOrgao} from './domain/roteiro';
import {ref} from 'vue';

vi.mock('./service/roteiroService');
vi.mock('@/models/usuario/services/UseUsuarioStore');
vi.mock('vue-router', () => ({
  useRouter: vi.fn(),
}));
vi.mock('../../utils/messageToast', () => ({
  useCustomToast: () => ({
    showSuccess: vi.fn(),
    showError: vi.fn(),
  }),
}));
vi.mock('bootstrap-vue-next', async () => {
  const actual = await vi.importActual('bootstrap-vue-next');
  return {
    ...actual,
    useModalController: () => ({
      confirm: vi.fn().mockResolvedValue(true),
    }),
  };
});

const mockRouter = {push: vi.fn()};
vi.mocked(useRouter).mockReturnValue(mockRouter);

const mockUsuarioStore = {
  usuarioLogado: ref({
    getPerfilAtivo: vi.fn(() => 1),
    perfilAtivo: 1,
  }),
};

const inputStub = {
  template: '<input v-bind="$attrs" v-on="$listeners" />',
};

const formStub = {
  template: '<form><slot /></form>',
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(useUsuarioStore).mockReturnValue(mockUsuarioStore);
});

describe('Roteiros.vue', () => {
  it('deve montar corretamente', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [],
      totalElements: 0,
    });
    const wrapper = mount(Roteiros);
    await flushPromises();
    expect(wrapper.exists()).toBe(true);
  });

  it('deve buscar roteiros ao montar', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [
        {
          codRoteiroPresidente: '1',
          apelido: 'Teste',
          codigoReuniao: 1,
          codigoOrgao: 1,
          dataCriacao: '2024-01-01',
          tipoCancelamento: '',
          limite: 1,
        },
      ],
      totalElements: 1,
    });
    const wrapper = mount(Roteiros);
    await flushPromises();
    expect(wrapper.text()).toContain('Teste');
  });

  it('deve exibir mensagem de erro se falhar ao buscar roteiros', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockRejectedValue(
      new Error('Erro')
    );
    const wrapper = mount(Roteiros);
    await flushPromises();
    expect(wrapper.text()).toContain('Nenhum roteiro encontrado.');
  });

  it('deve filtrar roteiros por apelido', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [
        {
          codRoteiroPresidente: '2',
          apelido: 'Filtrado',
          codigoReuniao: 1,
          codigoOrgao: 1,
          dataCriacao: '2024-01-01',
          tipoCancelamento: '',
          limite: 1,
        },
      ],
      totalElements: 1,
    });
    const wrapper = mount(Roteiros, {
      global: {
        stubs: {
          BFormInput: inputStub,
          BForm: formStub,
        },
      },
    });
    await flushPromises();
    const input = wrapper.find('input[placeholder="Buscar por Apelido"]');
    expect(input.exists()).toBe(true);
    await input.setValue('Filtrado');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();
    expect(wrapper.text()).toContain('Filtrado');
  });

  it('deve filtrar roteiros por data', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [
        {
          codRoteiroPresidente: '3',
          apelido: 'Data',
          codigoReuniao: 1,
          codigoOrgao: 1,
          dataCriacao: '2024-01-01',
          tipoCancelamento: '',
          limite: 1,
        },
      ],
      totalElements: 1,
    });
    const wrapper = mount(Roteiros, {
      global: {
        stubs: {
          BFormInput: inputStub,
          BForm: formStub,
        },
      },
    });
    await flushPromises();
    // Simula seleção de data
    await wrapper
      .findComponent({name: 'VueDatePicker'})
      .vm.$emit('update:modelValue', new Date());
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();
    expect(wrapper.text()).toContain('Data');
  });

  // it('deve chamar router.push ao clicar em abrir roteiro', async () => {
  //   vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
  //     content: [
  //       {
  //         codRoteiroPresidente: '4',
  //         apelido: 'Abrir',
  //         codigoReuniao: 1,
  //         codigoOrgao: 1,
  //         dataCriacao: '2024-01-01',
  //         tipoCancelamento: '',
  //         limite: 1,
  //       },
  //     ],
  //     totalElements: 1,
  //   });
  //   const wrapper = mount(Roteiros, {
  //     global: {
  //       stubs: {
  //         BFormInput: inputStub,
  //         BForm: formStub,
  //       },
  //     },
  //   });
  //   await flushPromises();
  //   await wrapper.find('button[title="Abrir"]').trigger('click');
  //   expect(mockRouter.push).toHaveBeenCalledWith('/4');
  // });

  // it('deve chamar roteiroService.duplicarRoteiro ao clicar em duplicar roteiro', async () => {
  //   vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
  //     content: [
  //       {
  //         codRoteiroPresidente: '5',
  //         apelido: 'Duplicar',
  //         codigoReuniao: 1,
  //         codigoOrgao: 1,
  //         dataCriacao: '2024-01-01',
  //         tipoCancelamento: '',
  //         limite: 1,
  //       },
  //     ],
  //     totalElements: 1,
  //   });
  //   vi.mocked(roteiroService.duplicarRoteiro).mockResolvedValue({});
  //   const wrapper = mount(Roteiros, {
  //     global: {
  //       stubs: {
  //         BFormInput: inputStub,
  //         BForm: formStub,
  //       },
  //     },
  //   });
  //   await flushPromises();
  //   await wrapper.find('button[title="Duplicar"]').trigger('click');
  //   expect(roteiroService.duplicarRoteiro).toHaveBeenCalledWith('5');
  // });

  // it('deve exibir erro ao duplicar roteiro se serviço falhar', async () => {
  //   vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
  //     content: [
  //       {
  //         codRoteiroPresidente: '6',
  //         apelido: 'DuplicarErro',
  //         codigoReuniao: 1,
  //         codigoOrgao: 1,
  //         dataCriacao: '2024-01-01',
  //         tipoCancelamento: '',
  //         limite: 1,
  //       },
  //     ],
  //     totalElements: 1,
  //   });
  //   vi.mocked(roteiroService.duplicarRoteiro).mockRejectedValue(
  //     new Error('Erro')
  //   );
  //   const wrapper = mount(Roteiros, {
  //     global: {
  //       stubs: {
  //         BFormInput: inputStub,
  //         BForm: formStub,
  //       },
  //     },
  //   });
  //   await flushPromises();
  //   await wrapper.find('button[title="Duplicar"]').trigger('click');
  //   expect(wrapper.text()).toContain('Roteiros');
  // });

  // it('deve chamar roteiroService.excluirRoteiro ao confirmar exclusão', async () => {
  //   vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
  //     content: [
  //       {
  //         codRoteiroPresidente: '7',
  //         apelido: 'Excluir',
  //         codigoReuniao: 1,
  //         codigoOrgao: 1,
  //         dataCriacao: '2024-01-01',
  //         tipoCancelamento: '',
  //         limite: 1,
  //       },
  //     ],
  //     totalElements: 1,
  //   });
  //   vi.mocked(roteiroService.excluirRoteiro).mockResolvedValue({});
  //   const wrapper = mount(Roteiros, {
  //     global: {
  //       stubs: {
  //         BFormInput: inputStub,
  //         BForm: formStub,
  //       },
  //     },
  //   });
  //   await flushPromises();
  //   await wrapper.find('button[title="Excluir"]').trigger('click');
  //   expect(roteiroService.excluirRoteiro).toHaveBeenCalledWith('7');
  // });

  // it('deve exibir erro ao excluir roteiro se serviço falhar', async () => {
  //   vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
  //     content: [
  //       {
  //         codRoteiroPresidente: '8',
  //         apelido: 'ExcluirErro',
  //         codigoReuniao: 1,
  //         codigoOrgao: 1,
  //         dataCriacao: '2024-01-01',
  //         tipoCancelamento: '',
  //         limite: 1,
  //       },
  //     ],
  //     totalElements: 1,
  //   });
  //   vi.mocked(roteiroService.excluirRoteiro).mockRejectedValue(
  //     new Error('Erro')
  //   );
  //   const wrapper = mount(Roteiros, {
  //     global: {
  //       stubs: {
  //         BFormInput: inputStub,
  //         BForm: formStub,
  //       },
  //     },
  //   });
  //   await flushPromises();
  //   await wrapper.find('button[title="Excluir"]').trigger('click');
  //   expect(wrapper.text()).toContain('Roteiros');
  // });

  // it('deve exibir erro se usuário logado for nulo ao buscar dados', async () => {
  //   vi.mocked(useUsuarioStore).mockReturnValue({usuarioLogado: null});
  //   vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
  //     content: [],
  //     totalElements: 0,
  //   });
  //   const wrapper = mount(Roteiros, {
  //     global: {
  //       stubs: {
  //         BFormInput: inputStub,
  //         BForm: formStub,
  //       },
  //     },
  //   });
  //   await flushPromises();
  //   expect(wrapper.text()).toContain('Nenhum roteiro encontrado.');
  // });

  it('deve atualizar página ao mudar paginaAtual', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [
        {
          codRoteiroPresidente: '9',
          apelido: 'Paginacao',
          codigoReuniao: 1,
          codigoOrgao: 1,
          dataCriacao: '2024-01-01',
          tipoCancelamento: '',
          limite: 1,
        },
      ],
      totalElements: 1,
    });
    const wrapper = mount(Roteiros);
    await flushPromises();
    wrapper.vm.paginaAtual = 2;
    await flushPromises();
    expect(wrapper.text()).toContain('Paginacao');
  });

  it('deve ordenar ao chamar aoOrdenar', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [
        {
          codRoteiroPresidente: '10',
          apelido: 'Ordenado',
          codigoReuniao: 1,
          codigoOrgao: 1,
          dataCriacao: '2024-01-01',
          tipoCancelamento: '',
          limite: 1,
        },
      ],
      totalElements: 1,
    });
    const wrapper = mount(Roteiros);
    await flushPromises();
    wrapper.vm.aoOrdenar({key: 'apelido', order: 'asc'});
    await flushPromises();
    expect(wrapper.text()).toContain('Ordenado');
  });

  it('deve voltar para "/" ao clicar no botão Voltar', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [],
      totalElements: 0,
    });
    const wrapper = mount(Roteiros);
    await flushPromises();
    await wrapper.find('button.menu-button.btn-primary').trigger('click');
    expect(mockRouter.push).toHaveBeenCalledWith('/');
  });

  it('deve lidar com edge case: filtro vazio e offset indefinido', async () => {
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [],
      totalElements: 0,
    });
    const wrapper = mount(Roteiros, {
      global: {
        stubs: {
          BFormInput: inputStub,
          BForm: formStub,
        },
      },
    });
    await flushPromises();
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();
    expect(wrapper.text()).toContain('Nenhum roteiro encontrado.');
  });

  it('deve lidar com edge case: usuário de comissão temporária', async () => {
    mockUsuarioStore.usuarioLogado.getPerfilAtivo = vi.fn(
      () => CategoriaOrgao.ComissaoTemporaria
    );
    vi.mocked(roteiroService.getRoteirosPaginados).mockResolvedValue({
      content: [
        {
          codRoteiroPresidente: '11',
          apelido: 'Comissão Temporária',
          codigoReuniao: 1,
          codigoOrgao: 1,
          dataCriacao: '2024-01-01',
          tipoCancelamento: '',
          limite: 1,
        },
      ],
      totalElements: 1,
    });
    const wrapper = mount(Roteiros);
    await flushPromises();
    expect(wrapper.text()).toContain('Comissão Temporária');
  });
});
