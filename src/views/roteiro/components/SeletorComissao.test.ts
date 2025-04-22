import {mount} from '@vue/test-utils';
import {describe, it, expect, vi, beforeEach} from 'vitest';
import SeletorComissao from './SeletorComissao.vue';
import {CategoriaOrgao} from '../domain/roteiro';

const mockEmit = vi.fn();
const mockOption = {value: '1', text: 'Comissão 1'};

vi.mock('@/components/AutocompleteAsync.vue', () => ({
  default: {
    name: 'AutocompleteAsync',
    template: '<div class="autocomplete-mock"></div>',
    props: ['modelValue', 'apiUrl'],
    emits: ['selecionado'],
  },
}));

describe('SeletorComissao.vue', () => {
  beforeEach(() => {
    mockEmit.mockClear();
  });

  it('deve renderizar AutocompleteAsync quando perfilAtivo for ComissaoTemporaria', () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.ComissaoTemporaria,
        modelValue: null,
      },
    });
    expect(wrapper.findComponent({name: 'AutocompleteAsync'}).exists()).toBe(
      true
    );
    expect(wrapper.text()).toContain('Comissão');
  });

  it('não deve renderizar nada se perfilAtivo não for ComissaoTemporaria', () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.Plenario,
        modelValue: null,
      },
    });
    expect(wrapper.findComponent({name: 'AutocompleteAsync'}).exists()).toBe(
      false
    );
  });

  it('não deve renderizar nada se perfilAtivo não for ComissaoTemporaria', () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.Comissao,
        modelValue: null,
      },
    });
    expect(wrapper.findComponent({name: 'AutocompleteAsync'}).exists()).toBe(
      false
    );
  });

  it('deve emitir comissaoSelecionada ao selecionar comissão', async () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.ComissaoTemporaria,
        modelValue: null,
        onComissaoSelecionada: mockEmit,
      },
    });
    await wrapper
      .findComponent({name: 'AutocompleteAsync'})
      .vm.$emit('selecionado');
    expect(mockEmit).toHaveBeenCalled();
  });

  it('deve atualizar o v-model corretamente', async () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.ComissaoTemporaria,
        modelValue: null,
      },
    });
    await wrapper.setProps({modelValue: mockOption});
    expect(wrapper.vm.opcaoSelecionada).toEqual(mockOption);
  });

  it('deve passar api-url corretamente para AutocompleteAsync', () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.ComissaoTemporaria,
        modelValue: null,
      },
    });
    const auto = wrapper.findComponent({name: 'AutocompleteAsync'});
    expect(auto.props('apiUrl')).toBe(
      '/v1/orgaos/comissoes-temporarias/selectOptions'
    );
  });

  it('deve lidar com edge case: valor inicial nulo', () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.ComissaoTemporaria,
        modelValue: null,
      },
    });
    expect(wrapper.vm.opcaoSelecionada).toBe(null);
  });

  it('deve lidar com edge case: troca de valor', async () => {
    const wrapper = mount(SeletorComissao, {
      props: {
        perfilAtivo: CategoriaOrgao.ComissaoTemporaria,
        modelValue: null,
      },
    });
    await wrapper.setProps({modelValue: mockOption});
    expect(wrapper.vm.opcaoSelecionada).toEqual(mockOption);
    await wrapper.setProps({modelValue: null});
    expect(wrapper.vm.opcaoSelecionada).toBe(null);
  });
});
