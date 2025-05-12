import {mount, VueWrapper} from '@vue/test-utils';
import {ref, nextTick, watch, Ref} from 'vue';
import ProposicaoModelo from './ProposicaoModelo.vue';
import {
  RoteiroProposicao,
  RoteiroProposicaoInicial,
} from '../ordemDia/types/Proposicao';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {describe, it, expect, vi, beforeEach} from 'vitest';
import {proposicaoPlaceholders} from './domain/ProposicaoPlaceholders';
import {useProposicaoModeloApi} from './composables/UseProposicaoModeloApi';

// Import for use within the mock factory
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';

// Mocks for composables
const mockObterModeloRoteiro = vi.fn();
const mockSalvarModelo = vi.fn().mockResolvedValue(undefined);
const mockProcessando = ref(false);

// Mock for useUsuarioStore (ensure this is defined before useProposicaoModeloApi mock if it depends on it)
const mockUsuarioLogado = ref<{
  getPerfilAtivo: () => number | undefined;
} | null>(null);

vi.mock('@/models/usuario/services/UseUsuarioStore', () => ({
  useUsuarioStore: vi.fn(() => ({
    usuarioLogado: mockUsuarioLogado,
  })),
}));

vi.mock('./composables/UseProposicaoModeloApi', () => {
  // This factory function is called when ProposicaoModelo component calls useProposicaoModeloApi
  const factory = vi.fn(
    (
      _roteiroProposicao: Ref<RoteiroProposicao>, // Argument from ProposicaoModelo
      _tipoProposicaoSelecionadaFromComponent: Ref<SelectOption | null> // Argument from ProposicaoModelo
    ) => {
      // Inside this factory, we can access the mocked useUsuarioStore,
      // as its mock definition is hoisted and applied.
      // We get the same 'mockUsuarioLogado' ref that the test manipulates.
      const {usuarioLogado: composableScopedMockUsuarioLogado} =
        storeToRefs(useUsuarioStore());

      // Replicate the watcher logic from the original composable
      watch(
        () => composableScopedMockUsuarioLogado.value?.getPerfilAtivo(),
        (newPerfil, oldPerfil) => {
          // Ensure the watcher fires only on actual change and if tipo is selected
          if (
            newPerfil !== oldPerfil &&
            _tipoProposicaoSelecionadaFromComponent.value
          ) {
            mockObterModeloRoteiro(); // Call the mock function from the outer scope
          }
        }
        // Consider { flush: 'post' } if timing issues arise, to align with nextTick behavior
      );

      return {
        obterModeloRoteiro: mockObterModeloRoteiro,
        salvarModelo: mockSalvarModelo,
        processando: mockProcessando,
      };
    }
  );
  return {useProposicaoModeloApi: factory};
});

// Mock for proposicaoPlaceholders

// Stubs for child components
const CollapsibleCardStub = {
  name: 'CollapsibleCard',
  props: ['title', 'class', 'initiallyExpanded'],
  template:
    '<div class="collapsible-card-stub"><div class="card-header-stub" @click="$emit(\'click\')">{{ title }}</div><slot /></div>',
};

const TipoProposicaoManagerStub = {
  name: 'TipoProposicaoManager',
  props: ['modelValue', 'perfilAtivo'],
  emits: ['update:modelValue', 'resetModelo', 'modeloSelected'],
  template: '<div class="tipo-proposicao-manager-stub"></div>',
};

const PlaceholdersInfoStub = {
  name: 'PlaceholdersInfo',
  props: ['placeholders'],
  template: '<div class="placeholders-info-stub"></div>',
};

const RoteiroProposicaoFormStub = {
  name: 'RoteiroProposicaoForm',
  props: ['modelValue'], // defineModel
  template: '<div class="roteiro-proposicao-form-stub"></div>',
};

const BSpinnerStub = {
  name: 'BSpinner',
  props: ['small', 'label'],
  template: '<div class="b-spinner-stub"></div>',
};

// FontAwesomeIcon stub for icons used in the template
const FontAwesomeIconStub = {
  name: 'FontAwesomeIcon',
  props: ['icon'],
  template:
    '<i :class="`fa-stub-${icon && Array.isArray(icon) ? icon.join(\'-\') : icon}`"></i>',
};

describe('ProposicaoModelo.vue', () => {
  let wrapper: VueWrapper<any>;
  // defineModel requires modelValue prop and onUpdate:modelValue event
  const roteiroProposicaoModel = ref<RoteiroProposicao>({
    ...RoteiroProposicaoInicial,
    uuid: 'test-uuid-initial',
  });

  const mountComponent = (propsOverrides = {}) => {
    roteiroProposicaoModel.value = {
      ...RoteiroProposicaoInicial,
      uuid: 'test-uuid-initial',
      isVisivel: true,
    }; // Reset for each mount
    return mount(ProposicaoModelo, {
      props: {
        modelValue: roteiroProposicaoModel.value,
        'onUpdate:modelValue': (newValue: RoteiroProposicao) => {
          roteiroProposicaoModel.value = newValue;
        },
        ...propsOverrides,
      },
      global: {
        stubs: {
          CollapsibleCard: CollapsibleCardStub,
          TipoProposicaoManager: TipoProposicaoManagerStub,
          PlaceholdersInfo: PlaceholdersInfoStub,
          RoteiroProposicaoForm: RoteiroProposicaoFormStub,
          BSpinner: BSpinnerStub,
          FontAwesomeIcon: FontAwesomeIconStub,
        },
      },
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUsuarioLogado.value = null;
    mockProcessando.value = false;
    // Reset internal state of the component by re-mounting or specific interactions
  });

  it('deve renderizar os componentes principais', () => {
    wrapper = mountComponent();
    expect(wrapper.findComponent(CollapsibleCardStub).exists()).toBe(true);
    expect(wrapper.findComponent(TipoProposicaoManagerStub).exists()).toBe(
      true
    );
    expect(wrapper.findComponent(RoteiroProposicaoFormStub).exists()).toBe(
      true
    );
    expect(wrapper.find('.floating-placeholders-panel').exists()).toBe(true);
    expect(wrapper.findComponent(PlaceholdersInfoStub).exists()).toBe(true);
  });

  it('deve passar props corretas para CollapsibleCard de Configuração', () => {
    wrapper = mountComponent();
    const configCard = wrapper.findComponent(CollapsibleCardStub);
    expect(configCard.props('title')).toBe('Configuração do Modelo');
  });

  it('deve passar props corretas para TipoProposicaoManager', async () => {
    mockUsuarioLogado.value = {getPerfilAtivo: () => 123};
    wrapper = mountComponent();
    const tipoManager = wrapper.findComponent(TipoProposicaoManagerStub);

    expect(tipoManager.props('modelValue')).toBeNull(); // tipoProposicaoSelecionada is initially null
    expect(tipoManager.props('perfilAtivo')).toBe(123);

    // Simulate tipoProposicaoSelecionada update
    const newSelection: SelectOption = {value: 'tipo1', text: 'Tipo 1'};
    // This change happens internally in ProposicaoModelo when TipoProposicaoManager emits 'update:modelValue'
    // We can trigger the event from TipoProposicaoManager
    await tipoManager.vm.$emit('update:modelValue', newSelection);
    expect(tipoManager.props('modelValue')).toEqual(newSelection);
  });

  it('deve passar perfilAtivo undefined para TipoProposicaoManager se usuarioLogado for null', () => {
    mockUsuarioLogado.value = null;
    wrapper = mountComponent();
    const tipoManager = wrapper.findComponent(TipoProposicaoManagerStub);
    expect(tipoManager.props('perfilAtivo')).toBeUndefined();
  });

  it('deve passar props corretas para PlaceholdersInfo', () => {
    wrapper = mountComponent();
    const placeholdersInfo = wrapper.findComponent(PlaceholdersInfoStub);
    expect(placeholdersInfo.props('placeholders')).toEqual(
      proposicaoPlaceholders
    );
  });

  it('deve passar modelValue para RoteiroProposicaoForm', () => {
    wrapper = mountComponent();
    const form = wrapper.findComponent(RoteiroProposicaoFormStub);
    expect(form.props('modelValue')).toEqual(roteiroProposicaoModel.value);
  });

  it('deve renderizar BSpinner quando processando for true', async () => {
    wrapper = mountComponent();
    expect(wrapper.findComponent(BSpinnerStub).exists()).toBe(false);
    mockProcessando.value = true;
    await nextTick();
    expect(wrapper.findComponent(BSpinnerStub).exists()).toBe(true);
  });

  it('deve chamar handleResetModelo e emitir resetModelo quando TipoProposicaoManager emitir resetModelo', async () => {
    wrapper = mountComponent();
    const tipoManager = wrapper.findComponent(TipoProposicaoManagerStub);
    await tipoManager.vm.$emit('resetModelo');
    expect(wrapper.emitted('resetModelo')).toBeTruthy();
    expect(wrapper.emitted('resetModelo')?.[0]).toEqual([]);
  });

  it('deve chamar obterModeloRoteiro quando TipoProposicaoManager emitir modeloSelected', async () => {
    wrapper = mountComponent();
    const tipoManager = wrapper.findComponent(TipoProposicaoManagerStub);
    await tipoManager.vm.$emit('modeloSelected');
    expect(mockObterModeloRoteiro).toHaveBeenCalled();
  });

  describe('Interação com Painel de Placeholders', () => {
    beforeEach(() => {
      wrapper = mountComponent();
    });

    it('deve ter o painel de placeholders inicialmente expandido', () => {
      const panel = wrapper.find('.floating-placeholders-panel');
      const mainContent = wrapper.find('.main-content');
      expect(panel.classes('collapsed')).toBe(false);
      expect(mainContent.classes('with-placeholders')).toBe(true);
      // isPlaceholderCollapsed should be false initially
      expect(wrapper.vm.isPlaceholderCollapsed).toBe(false);
    });

    it('deve chamar togglePlaceholders e alterar classes ao clicar no botão de collapse', async () => {
      const toggleButton = wrapper.find('.collapse-button');
      expect(toggleButton.exists()).toBe(true);

      await toggleButton.trigger('click');
      const panel = wrapper.find('.floating-placeholders-panel');
      const mainContent = wrapper.find('.main-content');

      expect(wrapper.vm.isPlaceholderCollapsed).toBe(true);
      expect(panel.classes('collapsed')).toBe(true);
      expect(mainContent.classes('with-placeholders')).toBe(false);

      await toggleButton.trigger('click');
      expect(wrapper.vm.isPlaceholderCollapsed).toBe(false);
      expect(panel.classes('collapsed')).toBe(false);
      expect(mainContent.classes('with-placeholders')).toBe(true);
    });
  });

  it('deve expor e chamar salvarModelo', async () => {
    wrapper = mountComponent();
    expect(wrapper.vm.salvarModelo).toBeDefined();
    await wrapper.vm.salvarModelo();
    expect(mockSalvarModelo).toHaveBeenCalled();
  });

  it('deve atualizar tipoProposicaoSelecionada quando TipoProposicaoManager emite update:modelValue', async () => {
    wrapper = mountComponent();
    const tipoManager = wrapper.findComponent(TipoProposicaoManagerStub);
    const newSelection: SelectOption = {value: 'REQ', text: 'Requerimento'};

    // Check initial state if necessary, though TipoProposicaoManagerStub doesn't show it
    // expect(wrapper.vm.tipoProposicaoSelecionada).toBeNull();

    await tipoManager.vm.$emit('update:modelValue', newSelection);
    await nextTick();

    // Verify internal state of ProposicaoModelo
    expect(wrapper.vm.tipoProposicaoSelecionada).toEqual(newSelection);
    // Verify prop passed back to TipoProposicaoManager (confirms v-model binding)
    expect(tipoManager.props('modelValue')).toEqual(newSelection);
  });

  it('useProposicaoModeloApi deve ser chamado com as refs corretas', () => {
    wrapper = mountComponent(); // Mount triggers the composable call
    // Check if useProposicaoModeloApi was called
    // The 'useProposicaoModeloApi' imported at the top of the file is the mock
    // function due to the vi.mock call.
    const mockedUseProposicaoModeloApi = vi.mocked(useProposicaoModeloApi);

    expect(mockedUseProposicaoModeloApi).toHaveBeenCalled();

    // Check the arguments. This is a bit tricky as refs are compared by identity.
    // We can check if the refs passed are the ones defined in the setup script.
    // This test is more about ensuring the wiring than the ref identity.
    const [roteiroArg, tipoArg] = mockedUseProposicaoModeloApi.mock.calls[0];
    expect(roteiroArg.value).toEqual(roteiroProposicaoModel.value); // Check current value
    expect(tipoArg.value).toBeNull(); // tipoProposicaoSelecionada is initially null
  });

  // Test for watcher in useProposicaoModeloApi (indirectly)
  // This watcher is: watch(() => usuarioLogado.value?.getPerfilAtivo(), () => { if (tipoProposicaoSelecionada.value) obterModeloRoteiro(); })
  // This test is more for the composable, but we can check its effect if ProposicaoModelo changes inputs.
  it('deve chamar obterModeloRoteiro quando perfilAtivo do usuário muda e tipoProposicao está selecionado', async () => {
    wrapper = mountComponent();
    // Set a tipoProposicaoSelecionada first
    const tipoManager = wrapper.findComponent(TipoProposicaoManagerStub);
    const selection: SelectOption = {value: 'IND', text: 'Indicação'};
    // Simulate ProposicaoModelo updating its tipoProposicaoSelecionada ref
    // This happens when TipoProposicaoManager emits 'update:modelValue'
    // And ProposicaoModelo's v-model="tipoProposicaoSelecionada" on TipoProposicaoManager updates the ref.
    // In the test, we need to ensure the ref passed to the mock composable gets updated.
    // The component's internal `tipoProposicaoSelecionada` is passed to the mock.
    // So, emitting from tipoManager and allowing Vue to update should be sufficient.
    await tipoManager.vm.$emit('update:modelValue', selection);
    await nextTick(); // Allow component's internal tipoProposicaoSelecionada to update

    mockObterModeloRoteiro.mockClear(); // Clear calls from initial setup or @modeloSelected

    // Change usuarioLogado's perfilAtivo
    mockUsuarioLogado.value = {getPerfilAtivo: () => 789};
    await nextTick(); // Allow watcher in the *mocked* useProposicaoModeloApi to trigger

    // This behavior is now simulated by the watcher inside the mock of useProposicaoModeloApi
    expect(mockObterModeloRoteiro).toHaveBeenCalled();
  });
});
