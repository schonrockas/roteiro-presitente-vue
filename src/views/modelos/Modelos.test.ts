import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {mount, shallowMount, flushPromises} from '@vue/test-utils';
import {createTestingPinia} from '@pinia/testing';
import Modelos from './Modelos.vue';
import {useModeloStore} from '@/stores/useModeloStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {TIPOS_MODELO} from './domain/Modelos';
import {nextTick, ref, reactive} from 'vue'; // Import ref and reactive

// --- Mocks ---
vi.mock('@/stores/useModeloStore');
vi.mock('@/models/usuario/services/UseUsuarioStore');

// Mock child components
const ModelosSelectMock = {
  name: 'ModelosSelect',
  props: ['modelValue', 'options', 'label', 'id'],
  emits: ['update:modelValue', 'change'],
  template:
    '<select :value="modelValue" @change="$emit(\'update:modelValue\', $event.target.value)"><option v-for="option in options" :key="option.value || \'null-key\'" :value="option.value">{{ option.text }}</option></select>',
};

const ProposicaoModeloMock = {
  name: 'ProposicaoModelo',
  template: '<div class="proposicao-modelo-mock"></div>',
  props: ['modelValue'],
  methods: {salvarModelo: vi.fn()},
  expose: ['salvarModelo'],
};

const RoteiroPresidenteModeloMock = {
  name: 'RoteiroPresidenteModelo',
  template: '<div class="roteiro-presidente-modelo-mock"></div>',
  methods: {salvarModelo: vi.fn()},
  expose: ['salvarModelo'],
};

vi.mock('vue-material-design-icons/ContentSave.vue', () => ({
  default: {name: 'SaveIcon', template: '<span class="save-icon-mock"></span>'},
}));

let mockModeloStoreHookResult: any;
let mockUsuarioStoreHookResult: any;

const $resetMock = vi.fn();

beforeEach(() => {
  $resetMock.mockClear();

  // Define the default structure for the store hooks' return values
  // This will be used by (useModeloStore as any).mockReturnValue(...) etc.
  mockModeloStoreHookResult = {
    roteiroProposicao: reactive({text: 'initial proposicao'}), // Consistent with useModeloStore
    roteiroPresidente: ref(null), // Consistent with useModeloStore
    $reset: $resetMock,
  };

  const mockUser = {
    nome: 'Usuário Teste',
    // Ensure this method matches what's called in Modelos.vue template
    getPerfilAtivoLabel: vi.fn().mockReturnValue('PERFIL_TESTE_LABEL'),
  };
  mockUsuarioStoreHookResult = {
    usuarioLogado: ref(mockUser), // usuarioLogado is a ref containing the mock user
    logout: vi.fn(),
    setUsuario: vi.fn(),
  };

  // Set the mocks for the composable store hooks
  (useModeloStore as any).mockReturnValue(mockModeloStoreHookResult);
  (useUsuarioStore as any).mockReturnValue(mockUsuarioStoreHookResult);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('Modelos.vue', () => {
  // getWrapper now uses the mocks defined in beforeEach
  const getWrapper = (mountFn = shallowMount, props = {}, options = {}) => {
    // The mocks for useModeloStore and useUsuarioStore are already set in beforeEach.
    // If a specific test needs to override them, it should re-mock
    // (useUsuarioStore as any).mockReturnValue(...) before calling getWrapper or mount.

    return mountFn(Modelos, {
      global: {
        plugins: [createTestingPinia({createSpy: vi.fn})],
        stubs: {
          ModelosSelect: ModelosSelectMock,
          ProposicaoModelo: ProposicaoModeloMock,
          RoteiroPresidenteModelo: RoteiroPresidenteModeloMock,
          SaveIcon: true, // Stub for the icon component
        },
        ...options.global,
      },
      props,
      ...options,
    });
  };

  it('renderiza corretamente o título e perfil quando o usuário está logado', async () => {
    // beforeEach sets up a logged-in user by default
    const wrapper = getWrapper(mount); // Use mount for full rendering cycle
    await flushPromises(); // Wait for DOM updates and async operations

    const labelModelos = wrapper.find('#label-modelos');
    expect(labelModelos.exists()).toBe(true);
    expect(labelModelos.text()).toBe('Cadastrar / Editar Modelos');

    const labelPerfilUsuario = wrapper.find('#label-perfil-usuario');
    expect(labelPerfilUsuario.exists()).toBe(true);
    expect(labelPerfilUsuario.text()).toBe('PERFIL_TESTE_LABEL'); // Corrected expected text

    // Verify that the mocked method on the user object was called
    expect(
      mockUsuarioStoreHookResult.usuarioLogado.value.getPerfilAtivoLabel
    ).toHaveBeenCalled();
  });

  it('não renderiza o container principal se não houver usuário logado', async () => {
    // For this test, specifically mock useUsuarioStore to return a null user
    (useUsuarioStore as any).mockReturnValue({
      ...mockUsuarioStoreHookResult, // spread other parts if any (like logout, setUsuario)
      usuarioLogado: ref(null), // Override usuarioLogado to be a ref containing null
    });
    // useModeloStore is already mocked in beforeEach, ensure it's suitable or re-mock if needed

    const wrapper = getWrapper(mount);
    await flushPromises();

    expect(wrapper.find('.modelos-container').exists()).toBe(false);
  });

  it('chama $reset da store ao desmontar o componente', () => {
    const wrapper = getWrapper();
    wrapper.unmount();
    expect($resetMock).toHaveBeenCalledTimes(1);
  });

  describe('Watchers e Interações com tipoModeloSelecionado', () => {
    it('chama $reset quando tipoModeloSelecionado muda de null para um valor', async () => {
      const wrapper = getWrapper(mount);
      const vm = wrapper.vm as any;
      expect(vm.tipoModeloSelecionado).toBeNull();
      $resetMock.mockClear(); // Clear any calls from onUnmounted if mount caused it

      vm.tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
      await flushPromises(); // Allow watcher to trigger

      expect($resetMock).toHaveBeenCalledTimes(1);
    });

    it('chama $reset quando tipoModeloSelecionado muda de um valor para outro', async () => {
      const wrapper = getWrapper(mount);
      const vm = wrapper.vm as any;
      vm.tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
      await flushPromises();
      $resetMock.mockClear();

      vm.tipoModeloSelecionado = TIPOS_MODELO.ROTEIRO_PRESIDENTE.value;
      await flushPromises();

      expect($resetMock).toHaveBeenCalledTimes(1);
    });

    it('não chama $reset quando tipoModeloSelecionado é setado para o mesmo valor', async () => {
      const wrapper = getWrapper(mount);
      const vm = wrapper.vm as any;
      vm.tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
      await flushPromises();
      $resetMock.mockClear();

      vm.tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value; // Set to same value
      await flushPromises();

      expect($resetMock).not.toHaveBeenCalled();
    });
  });

  describe('ModelosSelect Component', () => {
    it('renderiza ModelosSelect com as props corretas', async () => {
      const wrapper = getWrapper(mount);
      await flushPromises();
      const modelosSelect = wrapper.findComponent(ModelosSelectMock);
      expect(modelosSelect.exists()).toBe(true);
      expect(modelosSelect.props('label')).toBe('Selecione o tipo de modelo:'); // Corrected label
      expect(modelosSelect.props('id')).toBe('tipo-modelo');
      const expectedOptions = [
        {
          text: TIPOS_MODELO.ROTEIRO_PRESIDENTE.text,
          value: TIPOS_MODELO.ROTEIRO_PRESIDENTE.value,
        },
        {
          text: TIPOS_MODELO.PROPOSICAO.text,
          value: TIPOS_MODELO.PROPOSICAO.value,
        },
      ];
      expect(modelosSelect.props('options')).toEqual(expectedOptions);
    });

    it('atualiza tipoModeloSelecionado quando ModelosSelect emite update:modelValue', async () => {
      const wrapper = getWrapper(mount);
      await flushPromises();
      const modelosSelect = wrapper.findComponent(ModelosSelectMock);

      await modelosSelect.vm.$emit(
        'update:modelValue',
        TIPOS_MODELO.PROPOSICAO.value
      );
      await flushPromises();

      expect((wrapper.vm as any).tipoModeloSelecionado).toBe(
        TIPOS_MODELO.PROPOSICAO.value
      );
    });
  });

  describe('Conditional Rendering of Forms', () => {
    it('não renderiza ProposicaoModelo nem RoteiroPresidenteModelo quando tipoModeloSelecionado é null', async () => {
      const wrapper = getWrapper(mount);
      (wrapper.vm as any).tipoModeloSelecionado = null;
      await nextTick(); // or flushPromises
      expect(wrapper.findComponent(ProposicaoModeloMock).exists()).toBe(false);
      expect(wrapper.findComponent(RoteiroPresidenteModeloMock).exists()).toBe(
        false
      );
    });

    it('renderiza ProposicaoModelo quando tipoModeloSelecionado é PROPOSICAO', async () => {
      const wrapper = getWrapper(mount);
      (wrapper.vm as any).tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
      await nextTick();
      expect(wrapper.findComponent(ProposicaoModeloMock).exists()).toBe(true);
      expect(wrapper.findComponent(RoteiroPresidenteModeloMock).exists()).toBe(
        false
      );
    });

    it('renderiza RoteiroPresidenteModelo quando tipoModeloSelecionado é ROTEIRO_PRESIDENTE', async () => {
      const wrapper = getWrapper(mount);
      (wrapper.vm as any).tipoModeloSelecionado =
        TIPOS_MODELO.ROTEIRO_PRESIDENTE.value;
      await nextTick();
      expect(wrapper.findComponent(RoteiroPresidenteModeloMock).exists()).toBe(
        true
      );
      expect(wrapper.findComponent(ProposicaoModeloMock).exists()).toBe(false);
    });
  });

  describe('salvarModelo Method and Button', () => {
    const mockProposicaoSalvar = vi.fn();
    const mockRoteiroSalvar = vi.fn();

    beforeEach(() => {
      // This beforeEach is nested, specific to this describe block
      mockProposicaoSalvar.mockClear();
      mockRoteiroSalvar.mockClear();
      // Re-assign methods to mocks as they might be component instances
      // This assumes ProposicaoModeloMock and RoteiroPresidenteModeloMock are simple objects
      // If they were classes or more complex, this might need adjustment.
      // For simple stubs with methods, this is okay.
      ProposicaoModeloMock.methods.salvarModelo = mockProposicaoSalvar;
      RoteiroPresidenteModeloMock.methods.salvarModelo = mockRoteiroSalvar;
    });

    it('botão Salvar está presente e habilitado quando tipoModeloSelecionado não é null e usuário logado', async () => {
      const wrapper = getWrapper(mount);
      (wrapper.vm as any).tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
      await flushPromises();
      const salvarButton = wrapper.find('button.btn-success'); // Class from component
      expect(salvarButton.exists()).toBe(true);
      expect(salvarButton.attributes('disabled')).toBeUndefined();
    });

    it('botão Salvar não existe se não houver usuário logado', async () => {
      (useUsuarioStore as any).mockReturnValue({
        ...mockUsuarioStoreHookResult,
        usuarioLogado: ref(null),
      });
      const wrapper = getWrapper(mount);
      await flushPromises();
      const salvarButton = wrapper.find('button.btn-success');
      expect(salvarButton.exists()).toBe(false);
    });

    it('salvarModelo chama salvarModelo do ProposicaoModelo se este estiver visível e ref estiver setado', async () => {
      const wrapper = getWrapper(mount);
      const vm = wrapper.vm as any;
      vm.tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
      await flushPromises(); // Para renderizar ProposicaoModelo e popular o ref
      vm.proposicaoModeloForm = {value: {salvarModelo: mockProposicaoSalvar}};

      vm.salvarModelo();
      expect(mockProposicaoSalvar).toHaveBeenCalled();
      expect(mockRoteiroSalvar).not.toHaveBeenCalled();
    });

    it('salvarModelo chama salvarModelo do RoteiroPresidenteModelo se este estiver visível e ref estiver setado', async () => {
      const wrapper = getWrapper(mount);
      const vm = wrapper.vm as any;
      vm.tipoModeloSelecionado = TIPOS_MODELO.ROTEIRO_PRESIDENTE.value;
      await flushPromises();

      vm.roteiroModeloForm = {value: {salvarModelo: mockRoteiroSalvar}};

      vm.salvarModelo();
      expect(mockRoteiroSalvar).toHaveBeenCalled();
      expect(mockProposicaoSalvar).not.toHaveBeenCalled();
    });

    it('salvarModelo não chama nenhum método se nenhum form estiver visível/selecionado (refs are null)', async () => {
      const wrapper = getWrapper(mount);
      const vm = wrapper.vm as any;
      vm.tipoModeloSelecionado = null; // No form should be visible
      await flushPromises();
      vm.salvarModelo();
      expect(mockProposicaoSalvar).not.toHaveBeenCalled();
      expect(mockRoteiroSalvar).not.toHaveBeenCalled();
    });
  });

  it('possui refs indefinidos (proposicaoModeloForm e roteiroModeloForm) quando não houver tipo modelo selecionado.', async () => {
    const wrapper = getWrapper(mount);
    await flushPromises();

    expect((wrapper.vm as any).proposicaoModeloForm).toBeNull();
    expect((wrapper.vm as any).roteiroModeloForm).toBeNull();
  });

  it('possui ref proposicaoModeloForm definido quando tipo modelo proposicaoModelo for selecionado.', async () => {
    const wrapper = getWrapper(mount);
    const vm = wrapper.vm as any;
    vm.tipoModeloSelecionado = TIPOS_MODELO.PROPOSICAO.value;
    vm.proposicaoModeloForm = {value: {salvarModelo: vi.fn()}};
    vm.roteiroModeloForm = {value: {salvarModelo: vi.fn()}};
    await flushPromises(); // Para renderizar ProposicaoModelo e popular o ref
    expect((wrapper.vm as any).proposicaoModeloForm).toBeDefined();
    expect((wrapper.vm as any).roteiroModeloForm).toBeNull();
  });

  it('possui ref roteiroModeloForm definido quando tipo modelo ROTEIRO_PRESIDENTE for selecionado.', async () => {
    const wrapper = getWrapper(mount);
    const vm = wrapper.vm as any;
    vm.tipoModeloSelecionado = TIPOS_MODELO.ROTEIRO_PRESIDENTE.value;
    vm.proposicaoModeloForm = {value: {salvarModelo: vi.fn()}};
    vm.roteiroModeloForm = {value: {salvarModelo: vi.fn()}};
    await flushPromises(); // Para renderizar ProposicaoModelo e popular o ref
    expect((wrapper.vm as any).proposicaoModeloForm).toBeNull();
    expect((wrapper.vm as any).roteiroModeloForm).toBeDefined();
  });

  it('tipoModeloSelecionado inicial é null', () => {
    const wrapper = getWrapper(); // Can be shallowMount for this
    expect((wrapper.vm as any).tipoModeloSelecionado).toBeNull();
  });
});
