import {mount} from '@vue/test-utils';
import {describe, it, expect, vi, beforeEach} from 'vitest';
import SeletorReuniao from './SeletorReuniao.vue';

// filepath: /home/vhsn/IdeaProjects/roteiro-presidente/roteiro-presidente-vue/src/views/roteiro/components/SeletorReuniao.test.ts

const mockEmit = vi.fn();
const mockOption = {value: '1', text: 'Reunião 1'};

vi.mock('@/components/AutocompleteAsync.vue', () => ({
  default: {
    name: 'AutocompleteAsync',
    template: '<div class="autocomplete-mock"></div>',
    props: ['modelValue', 'apiUrl'],
    emits: ['selecionado'],
  },
}));

describe('SeletorReuniao.vue', () => {
  beforeEach(() => {
    mockEmit.mockClear();
  });

  it('deve renderizar AutocompleteAsync corretamente', () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 123,
        modelValue: null,
      },
    });
    expect(wrapper.findComponent({name: 'AutocompleteAsync'}).exists()).toBe(
      true
    );
    expect(wrapper.text()).toContain('Sessão/Reunião');
  });

  it('deve passar api-url correto para AutocompleteAsync', () => {
    const codOrgao = 456;
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao,
        modelValue: null,
      },
    });
    const auto = wrapper.findComponent({name: 'AutocompleteAsync'});
    expect(auto.props('apiUrl')).toBe(`/v1/reunioes/${codOrgao}/selectOptions`);
  });

  it('deve emitir atualizarReuniao ao selecionar reunião', async () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 789,
        modelValue: null,
        onAtualizarReuniao: mockEmit,
      },
    });
    await wrapper
      .findComponent({name: 'AutocompleteAsync'})
      .vm.$emit('selecionado');
    expect(mockEmit).toHaveBeenCalled();
  });

  it('deve atualizar o v-model corretamente', async () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 1,
        modelValue: null,
      },
    });
    await wrapper.setProps({modelValue: mockOption});
    expect(wrapper.vm.reuniaoOption).toEqual(mockOption);
  });

  it('deve lidar com edge case: valor inicial nulo', () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 2,
        modelValue: null,
      },
    });
    expect(wrapper.vm.reuniaoOption).toBe(null);
  });

  it('deve lidar com edge case: troca de valor', async () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 3,
        modelValue: null,
      },
    });
    await wrapper.setProps({modelValue: mockOption});
    expect(wrapper.vm.reuniaoOption).toEqual(mockOption);
    await wrapper.setProps({modelValue: null});
    expect(wrapper.vm.reuniaoOption).toBe(null);
  });

  it('deve atualizar api-url se codOrgao mudar', async () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 10,
        modelValue: null,
      },
    });
    const auto = wrapper.findComponent({name: 'AutocompleteAsync'});
    expect(auto.props('apiUrl')).toBe('/v1/reunioes/10/selectOptions');
    await wrapper.setProps({codOrgao: 20});
    // O componente AutocompleteAsync é mockado, então precisamos verificar se a prop mudou
    expect(
      wrapper.findComponent({name: 'AutocompleteAsync'}).props('apiUrl')
    ).toBe('/v1/reunioes/20/selectOptions');
  });

  it('deve renderizar corretamente mesmo com codOrgao nulo', () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: null,
        modelValue: null,
      },
    });
    expect(wrapper.findComponent({name: 'AutocompleteAsync'}).exists()).toBe(
      true
    );
    expect(
      wrapper.findComponent({name: 'AutocompleteAsync'}).props('apiUrl')
    ).toBe('/v1/reunioes/null/selectOptions');
  });

  it('deve renderizar corretamente com diferentes tipos de modelValue', async () => {
    const wrapper = mount(SeletorReuniao, {
      props: {
        codOrgao: 5,
        modelValue: null,
      },
    });
    await wrapper.setProps({modelValue: {value: 'abc', text: 'Reunião ABC'}});
    expect(wrapper.vm.reuniaoOption).toEqual({
      value: 'abc',
      text: 'Reunião ABC',
    });
    await wrapper.setProps({modelValue: undefined});
    expect(wrapper.vm.reuniaoOption).toBe(undefined);
  });
});
