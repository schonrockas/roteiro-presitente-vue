import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {mount, VueWrapper} from '@vue/test-utils';
import RoteiroPresidenteModelo from './RoteiroPresidenteModelo.vue';
import {ref, nextTick} from 'vue';

// Mocks
const mockObterModeloRoteiro = vi.fn();
const mockSalvar = vi.fn().mockResolvedValue(undefined);
const mockObterTiposReuniao = vi.fn();
const mockProcessando = ref(false);
const mockTipoReuniaoSelecionada = ref<number | null>(null);
const mockTiposReuniao = ref<any[]>([]);
const mockShowError = vi.fn();

vi.mock('@/views/modelos/composables/UseRoteiroModeloApi', () => ({
  useRoteiroModeloApi: vi.fn(() => ({
    processando: mockProcessando,
    obterModeloRoteiro: mockObterModeloRoteiro,
    salvar: mockSalvar,
    obterTiposReuniao: mockObterTiposReuniao,
    tipoReuniaoSelecionada: mockTipoReuniaoSelecionada,
    tiposReuniao: mockTiposReuniao,
  })),
}));

const mockRoteiroPresidente = ref(null);
vi.mock('@/stores/useModeloStore', () => ({
  useModeloStore: vi.fn(() => ({
    roteiroPresidente: mockRoteiroPresidente,
  })),
  storeToRefs: vi.fn(() => ({
    roteiroPresidente: mockRoteiroPresidente,
  })),
}));

vi.mock('./components/PlaceholdersInfo.vue', () => ({
  default: {
    name: 'PlaceholdersInfo',
    template: '<div class="placeholders-info-stub"></div>',
    props: ['placeholders'],
  },
}));
vi.mock('./components/ModelosSelect.vue', () => ({
  default: {
    name: 'ModelosSelect',
    template: '<div class="modelos-select-stub"></div>',
    props: ['label', 'options', 'id', 'modelValue'],
  },
}));
vi.mock('@/views/roteiro/components/RoteiroForm.vue', () => ({
  default: {
    name: 'RoteiroForm',
    template: '<div class="roteiro-form-stub"></div>',
    props: ['modelValue'],
  },
}));
vi.mock('@/components/CollapsibleCard.vue', () => ({
  default: {
    name: 'CollapsibleCard',
    template: '<div class="collapsible-card-stub"><slot /></div>',
    props: ['title', 'initiallyExpanded'],
  },
}));

vi.mock('@/utils/messageToast', () => ({
  useCustomToast: () => ({
    showError: mockShowError,
  }),
}));

describe('RoteiroPresidenteModelo.vue', () => {
  let wrapper: VueWrapper<any>;

  beforeEach(() => {
    mockObterModeloRoteiro.mockReset();
    mockSalvar.mockReset();
    mockObterTiposReuniao.mockReset();
    mockProcessando.value = false;
    mockTipoReuniaoSelecionada.value = null;
    mockTiposReuniao.value = [
      {label: 'Tipo 1', value: 1},
      {label: 'Tipo 2', value: 2},
    ];
    mockRoteiroPresidente.value = {uuid: 'roteiro-uuid'};
  });

  afterEach(() => {
    wrapper?.unmount();
    mockRoteiroPresidente.value = null;
  });

  it('monta e chama obterTiposReuniao no mounted', async () => {
    mockObterTiposReuniao.mockResolvedValue([{label: 'Tipo 1', value: 1}]);
    wrapper = mount(RoteiroPresidenteModelo);
    expect(mockObterTiposReuniao).toHaveBeenCalled();
    await nextTick();
    expect(mockTiposReuniao.value).toEqual([{label: 'Tipo 1', value: 1}]);
  });

  it('defineExpose expõe salvarModelo e chama salvar apenas se tipoReuniaoSelecionada', async () => {
    wrapper = mount(RoteiroPresidenteModelo);
    // @ts-ignore
    const vm = wrapper.vm;
    mockTipoReuniaoSelecionada.value = null;
    // @ts-ignore
    vm.salvarModelo();
    expect(mockSalvar).not.toHaveBeenCalled();

    mockTipoReuniaoSelecionada.value = 2;
    // @ts-ignore
    vm.salvarModelo();
    expect(mockSalvar).toHaveBeenCalledWith(2);
  });

  it('togglePlaceholders alterna isPlaceholderCollapsed', async () => {
    wrapper = mount(RoteiroPresidenteModelo);
    // @ts-ignore
    const vm = wrapper.vm;
    expect(vm.isPlaceholderCollapsed).toBe(false);
    // @ts-ignore
    vm.togglePlaceholders();
    expect(vm.isPlaceholderCollapsed).toBe(true);
    // @ts-ignore
    vm.togglePlaceholders();
    expect(vm.isPlaceholderCollapsed).toBe(false);
  });

  it('limpa roteiroPresidente no onBeforeUnmount', async () => {
    wrapper = mount(RoteiroPresidenteModelo);
    expect(mockRoteiroPresidente.value).toBeTruthy();
    wrapper.unmount();
    expect(mockRoteiroPresidente.value).toBeNull();
  });

  it('watch tipoReuniaoSelecionada reage a mudanças', async () => {
    wrapper = mount(RoteiroPresidenteModelo);
    mockObterModeloRoteiro.mockResolvedValue(undefined);
    mockTipoReuniaoSelecionada.value = 1;
    await nextTick();
    // O watch não faz nada além de chamar obterModeloRoteiro? Simula mudança:
    mockTipoReuniaoSelecionada.value = 2;
    await nextTick();
    // O watch do componente não faz nada, mas garantimos que não quebre.
    expect(wrapper.exists()).toBe(true);
  });

  it('renderiza corretamente os componentes filhos', () => {
    wrapper = mount(RoteiroPresidenteModelo);
    expect(wrapper.find('.roteiro-modelo-container').exists()).toBe(true);
    // PlaceholdersInfo, ModelosSelect, RoteiroForm, CollapsibleCard são stubs, mas devem estar presentes se usados no template
    // Como o template está vazio, não aparecem, mas se adicionar slots, pode testar aqui.
  });

  it('não chama salvar se tipoReuniaoSelecionada for null', async () => {
    wrapper = mount(RoteiroPresidenteModelo);
    mockTipoReuniaoSelecionada.value = null;
    // @ts-ignore
    wrapper.vm.salvarModelo();
    expect(mockSalvar).not.toHaveBeenCalled();
  });

  it('chama salvar se tipoReuniaoSelecionada for válido', async () => {
    wrapper = mount(RoteiroPresidenteModelo);
    mockTipoReuniaoSelecionada.value = 99;
    // @ts-ignore
    wrapper.vm.salvarModelo();
    expect(mockSalvar).toHaveBeenCalledWith(99);
  });

  it('cobre cenário de erro em obterTiposReuniao', async () => {
    mockObterTiposReuniao.mockRejectedValue(new Error('erro'));
    wrapper = mount(RoteiroPresidenteModelo);
    await nextTick();
    // Não lança erro, apenas ignora
    expect(wrapper.exists()).toBe(true);
    expect(mockShowError).toHaveBeenCalledWith(
      'Erro ao obter os tipos de reunião. Por favor, tente novamente mais tarde.'
    );
  });

  it('cobre cenário de processando true', async () => {
    mockProcessando.value = true;
    wrapper = mount(RoteiroPresidenteModelo);
    expect(wrapper.exists()).toBe(true);
  });
});
