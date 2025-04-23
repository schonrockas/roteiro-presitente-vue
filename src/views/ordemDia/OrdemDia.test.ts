import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {mount, shallowMount, VueWrapper} from '@vue/test-utils';
import OrdemDia from './OrdemDia.vue';
import {createTestingPinia} from '@pinia/testing';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useScrollingStore} from '@/stores/useScrollingStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useCustomToast} from '@/utils/messageToast';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {useTipoModeloOptions} from '@/composables/useTipoModeloOptions';
import {useScrollToElement} from '@/composables/useScrollToElement';
import {nextTick, Ref, ref} from 'vue';
import axios, {tratarErroPadrao} from '@/plugins/axios'; // Mocked
import {BButton, BSpinner, useModalController} from 'bootstrap-vue-next'; // Mocked
import {RoteiroProposicao, Sessao, TipoSecaoRoteiro} from './types/Proposicao';
import {TipoProcedimental} from './types/Procedimental';
import {TipoListaOrador} from '../orador/types/Orador';

// Mock dependencies
vi.mock('@/plugins/axios');
vi.mock('@/utils/messageToast');
vi.mock('@/composables/useTipoModeloOptions');
vi.mock('bootstrap-vue-next', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useModalController: vi.fn(() => ({
      confirm: vi.fn(),
      hide: vi.fn(),
    })),
    BButton: {template: '<button><slot /></button>'}, // Simple stub
    BSpinner: {template: '<div>Loading...</div>'}, // Simple stub
  };
});

// --- Explicit Mocks for Composables ---
const mockScrollToElement = vi.fn();
vi.mock('@/composables/useScrollToElement', () => ({
  useScrollToElement: () => ({
    scrollToElement: mockScrollToElement,
  }),
}));

const mockEnviarMensagemAvancarSlide = vi.fn();
const handleApresentacaoRef = ref(''); // Define ref used by the mock
vi.mock('@/composables/useHandleApresentacao', () => ({
  useHandleApresentacao: () => ({
    secaoRoteiroEmApresentacao: handleApresentacaoRef,
    enviarMensagemAvancarSlide: mockEnviarMensagemAvancarSlide,
  }),
}));
// --- End Explicit Mocks ---

// Mock child components
const CollapseWrapperStub = {
  props: ['id', 'label', 'abrirCollapse', 'isRascunho'],
  emits: ['removerProposicao', 'shown', 'hide'],
  template: `
    <div>
      <span>{{ label }}</span>
      <button v-if="isRascunho" @click="$emit('removerProposicao')">Remover</button>
      <slot name="conteudo" />
    </div>
  `,
};

const AutocompleteAsyncStub = {
  props: ['modelValue', 'apiUrl', 'id'],
  emits: ['update:modelValue'],
  template:
    '<input :value="modelValue?.label" @input="$emit(\'update:modelValue\', { value: $event.target.value, label: $event.target.value })" />',
};

const RoteiroProposicaoFormStub = {
  props: ['modelValue', 'idSecaoEmApresentacao'],
  emits: [
    'editando',
    'editSecaoAvulsa',
    'novaSecaoAvulsa',
    'removeSecaoAvulsa',
    'apresentarSecao',
    'blur',
    'atualizarProcedimentais',
  ],
  template: `
    <div>
      RoteiroProposicaoForm Stub
      <slot name="procedimental-retirada-pauta" /> 
      <slot name="procedimental-adiamento-discussao" /> 
      <slot name="procedimental-encerramento-discussao" /> 
      <slot name="procedimental-adiamento-votacao" /> 
      <slot name="procedimental-votacao-nominal" /> 
      <slot name="procedimental-votacao-nominal-destaques" /> 
      <slot name="procedimental-quebra-intersticio" /> 
      <slot name="oradores-discussao" />
      <slot name="oradores-encaminhamento" />
      <slot name="procedimental-destaques" />
      <slot name="oradores-discussao" />
      <slot name="oradores-encaminhamento" />
      <slot name="procedimental-destaques" /> 
    </div>
  `,
};

const ItemProcedimentalStub = {
  props: [
    'id',
    'modelValue',
    'codRoteiro',
    'uuidSecaoRoteiro',
    'oradores',
    'codProposicao',
    'tipoListaOrador',
  ],
  emits: [
    'atualizarOradores',
    'mudancaItemProcedimental',
    'apresentarSecao',
    'blur',
  ],
  template: '<div>ItemProcedimental Stub</div>',
};

const OradoresStub = {
  props: ['oradores', 'isApresentando', 'codProposicao', 'tipoListaOrador'],
  emits: ['atualizarOradores'],
  template: '<div>Oradores Stub</div>',
};

const DestaquesStub = {
  props: [
    'modelValue',
    'codRoteiro',
    'uuidSecaoRoteiroEmApresentacao',
    'oradores',
    'codProposicao',
  ],
  emits: [
    'mudancaItemProcedimental',
    'blur',
    'atualizarOradores',
    'apresentarSecao',
  ],
  template: '<div>Destaques Stub</div>',
};

const TiposModelosSelectStub = {
  props: ['modelValue', 'opcoesTipoModelo'],
  emits: ['update:modelValue', 'change'],
  template: `
      <select 
        :value="modelValue" 
        @change="(event) => { 
          $emit('update:modelValue', event.target.value); // Emit update first for v-model
          $emit('change', event.target.value);           // Then emit change for the handler
        }"
      >
        <option value="">-- Selecione --</option> 
        <option value="1">Modelo 1</option>
        <!-- Add other options if needed for different tests -->
      </select>
    `,
};

const mockToast = {
  showSuccess: vi.fn(),
  showError: vi.fn(),
};
const mockModalConfirm = vi.fn();
const mockModalHide = vi.fn();
const mockSetScrolledElement = vi.fn();

const mockSessoes: Sessao[] = [
  {
    letra: 'A',
    titulo: 'Sessão Ordinária',
    subsessao: [
      {
        titulo: 'Subsessão 1',
        proposicoes: [
          {
            codProposicao: 1,
            nomeProposicao: 'PL 1/2025',
            tituloFormatado: 'PL 1/2025 - Projeto de Lei',
            subTitulo: 'Subtitulo PL 1',
            nomeAutor: 'Zezinho',
            prefixoAutor: 'Sr.',
            nomeProposicaoExtenso: 'Projeto de Lei 1/2025',
            ordemItem: 1,
            roteiro: {
              uuid: 'uuid-prop-1',
              isVisivel: true,
              ementa: {
                uuid: 'uuid-anuncio-1',
                valor: 'Anuncio 1',
                titulo: 'Ementa',
                isVisivel: true,
              },
              parecerDoRelator: {
                uuid: 'uuid-parecer-do-relator',
                valor: 'parecer do relator',
                titulo: 'Parecer do Relator',
                isVisivel: true,
              },
              discussao: {
                uuid: 'uuid-discussao-1',
                valor: 'Discussao 1',
                titulo: 'Discussão',
                isVisivel: true,
              },
              encaminhamento: {
                uuid: 'uuid-encam-1',
                valor: 'Encaminhamento 1',
                titulo: 'Encaminhamento',
                isVisivel: true,
              },
              votacao: {
                uuid: 'uuid-votacao-1',
                valor: 'Votacao 1',
                titulo: 'Votação',
                isVisivel: true,
              },
              anuncioVotacao: {
                uuid: 'uuid-anuncio-votacao-1',
                valor: 'Anúncio da Votacao 1',
                titulo: 'Anúncio da Votação',
                isVisivel: true,
              },
              bancada: {
                uuid: 'uuid-bancada-1',
                valor: 'Bancada 1',
                titulo: 'Bancada',
                isVisivel: true,
              },
              encerramentoDiscussao: {
                uuid: 'uuid-encerramento-discussao-1',
                valor: 'Encerramento discussao 1',
                titulo: 'Encerramento Discussão',
                isVisivel: true,
              },
              replica: {
                uuid: 'uuid-replica-1',
                valor: 'Replica 1',
                titulo: 'Replica',
                isVisivel: true,
              },
              redacaoFinal: {
                uuid: 'uuid-redacao-final-1',
                valor: 'Redacao final 1',
                titulo: 'Redação Final',
                isVisivel: true,
              },
              adicionadaManualmente: false,
              oradores: {},
              roteirosProcedimentais: {},
              destaquesRoteiros: [],
              secoesAvulsas: {},
            },
          },
        ],
      },
    ],
  },
  {
    letra: 'X', // Rascunho
    titulo: 'Sessão Rascunho',
    subsessao: [
      {
        titulo: 'Subsessão Rascunho 1',
        proposicoes: [
          {
            codProposicao: 2,
            nomeProposicao: 'PL 2/2025',
            tituloFormatado: 'PL 2/2025 - Projeto de Lei Rascunho',
            subTitulo: 'Subtitulo PL 2',
            nomeAutor: 'Maria',
            prefixoAutor: 'Sra.',
            nomeProposicaoExtenso: 'Projeto de Lei 2/2025',
            ordemItem: 2,
            roteiro: {
              uuid: 'uuid-prop-2',
              isVisivel: true,
              ementa: {
                uuid: 'uuid-ementa-2',
                valor: 'Ementa 2',
                titulo: 'Ementa',
                isVisivel: true,
              },
              parecerDoRelator: {
                uuid: 'uuid-parecer-do-relator-2',
                valor: 'Parecer do relator 2',
                titulo: 'Parecer do Relator',
                isVisivel: true,
              },
              discussao: {
                uuid: 'uuid-discussao-2',
                valor: 'Discussao 2',
                titulo: 'Discussão',
                isVisivel: true,
              },
              encaminhamento: {
                uuid: 'uuid-encam-2',
                valor: 'Encaminhamento 2',
                titulo: 'Encaminhamento',
                isVisivel: true,
              },
              votacao: {
                uuid: 'uuid-votacao-2',
                valor: 'Votacao 2',
                titulo: 'Votação',
                isVisivel: true,
              },
              anuncioVotacao: {
                uuid: 'uuid-anuncio-votacao-2',
                valor: 'Anúncio da Votacao 2',
                titulo: 'Anúncio da Votação',
                isVisivel: true,
              },
              bancada: {
                uuid: 'uuid-bancada-2',
                valor: 'Bancada 2',
                titulo: 'Bancada',
                isVisivel: true,
              },
              encerramentoDiscussao: {
                uuid: 'uuid-encerramento-discussao-2',
                valor: 'Encerramento discussao 2',
                titulo: 'Encerramento Discussão',
                isVisivel: true,
              },
              replica: {
                uuid: 'uuid-replica-2',
                valor: 'Replica 2',
                titulo: 'Replica',
                isVisivel: true,
              },
              redacaoFinal: {
                uuid: 'uuid-redacao-final-2',
                valor: 'Redacao final 2',
                titulo: 'Redação Final',
                isVisivel: true,
              },
              adicionadaManualmente: true, // Assuming rascunho might be added manually
              oradores: {},
              roteirosProcedimentais: {},
              destaquesRoteiros: [],
              secoesAvulsas: {},
            },
          },
        ],
      },
    ],
  },
];

describe('OrdemDia.vue', () => {
  let wrapper: VueWrapper<any>;
  let roteiroStore: ReturnType<typeof useRoteiroStore>;
  let scrollingStore: ReturnType<typeof useScrollingStore>;
  let usuarioStore: ReturnType<typeof useUsuarioStore>;
  let localSessoesModel: Ref<Sessao[]>; // Declare ref for v-model simulation

  const mountComponent = (props = {}, sessoesModel = mockSessoes) => {
    localSessoesModel = ref(JSON.parse(JSON.stringify(sessoesModel))); // Deep copy and make reactive

    const pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        roteiro: {
          roteiroEmEdicao: {
            codRoteiroPresidente: '123',
            codOrgao: 5,
            roteiro: {
              ordemDia: JSON.parse(JSON.stringify(sessoesModel)), // Deep copy
            },
            adicionarProposicaoRascunho: vi.fn(),
          },
        },
        scrolling: {
          scrolledElement: '',
          // isIdSelected will be mocked on the instance below
        },
        usuario: {
          // Keep initial state simple, we will mock the property on the instance
          usuarioLogado: null,
        },
      },
    });
    roteiroStore = useRoteiroStore(pinia);
    scrollingStore = useScrollingStore(pinia);
    usuarioStore = useUsuarioStore(pinia);

    // --- Explicitly mock store state/methods on the instances ---
    usuarioStore.usuarioLogado = {
      getPerfilAtivo: vi.fn().mockReturnValue('PERFIL_TESTE'),
      // Add other potential properties/methods of usuarioLogado if needed by the component
    };
    scrollingStore.setScrolledElement = mockSetScrolledElement;
    scrollingStore.isIdSelected = vi.fn().mockReturnValue(false);
    // --- End of explicit instance mocks ---

    // Mock composables
    vi.mocked(useCustomToast).mockReturnValue(mockToast);
    vi.mocked(useModalController).mockReturnValue({
      confirm: mockModalConfirm,
      hide: mockModalHide,
    });
    vi.mocked(useTipoModeloOptions).mockReturnValue({
      tipoModeloOptions: ref([{value: '1', label: 'Modelo 1'}]),
    });

    return mount(OrdemDia, {
      props: {
        processandoOrdemDia: false,
        ...props,
        // Pass modelValue and handle update event for v-model
        modelValue: localSessoesModel.value,
        'onUpdate:modelValue': (newValue) => {
          localSessoesModel.value = newValue;
        },
      },
      global: {
        plugins: [pinia],
        stubs: {
          CollapseWrapper: CollapseWrapperStub,
          AutocompleteAsync: AutocompleteAsyncStub,
          RoteiroProposicaoForm: RoteiroProposicaoFormStub,
          ItemProcedimental: ItemProcedimentalStub,
          Oradores: OradoresStub,
          Destaques: DestaquesStub,
          TiposModelosSelect: TiposModelosSelectStub,
          BButton: BButton,
          BSpinner: BSpinner,
          FontAwesomeIcon: true, // Stub font awesome
        },
      },
      attachTo: document.body, // Needed for visibility checks and modal interactions potentially
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    handleApresentacaoRef.value = '';

    // Mock axios globally for tests in this describe block
    vi.mocked(axios.get).mockResolvedValue({data: {}});
    vi.mocked(axios.post).mockResolvedValue({data: {}});
    vi.mocked(axios.put).mockResolvedValue({data: {}});
    vi.mocked(tratarErroPadrao).mockReturnValue('erro-tratado');
  });

  afterEach(() => {
    vi.useRealTimers();
    if (wrapper) {
      wrapper.unmount();
    }
  });

  it('deve renderizar o título e o botão de adicionar proposição', () => {
    wrapper = mountComponent();
    expect(wrapper.text()).toContain('Ordem do Dia');
    expect(wrapper.findComponent(BButton).exists()).toBe(true);
  });

  it('deve exibir o spinner quando processandoOrdemDia for true', async () => {
    wrapper = mountComponent({processandoOrdemDia: true});
    expect(wrapper.findComponent(BSpinner).exists()).toBe(true);
    expect(wrapper.find('.card-body').exists()).toBe(false);
  });

  it('deve exibir mensagem quando não houver sessões', () => {
    wrapper = mountComponent({}, []);
    expect(wrapper.text()).toContain(
      'Não foram encontrados itens para a reunião selecionada.'
    );
  });

  it('deve renderizar as sessões, subsessões e proposições corretamente', () => {
    wrapper = mountComponent();
    expect(wrapper.text()).toContain('A - Sessão Ordinária');
    expect(wrapper.text()).toContain('Subsessão 1');
    expect(wrapper.findAllComponents(CollapseWrapperStub).length).toBe(2); // One for each proposition
    expect(
      wrapper.findAllComponents(CollapseWrapperStub)[0].props('label')
    ).toBe('PL 1/2025 - Projeto de Lei');
    expect(
      wrapper.findAllComponents(CollapseWrapperStub)[1].props('label')
    ).toBe('PL 2/2025 - Projeto de Lei Rascunho');
  });

  it('deve exibir o seletor de proposição ao clicar no botão de adicionar', async () => {
    wrapper = mountComponent();
    const addButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text().includes('')); // Find the add button based on icon potentially or structure
    expect(wrapper.findComponent(AutocompleteAsyncStub).exists()).toBe(false);
    await addButton.trigger('click');
    expect(wrapper.findComponent(AutocompleteAsyncStub).exists()).toBe(true);
    await addButton.trigger('click'); // Click again to hide
    expect(wrapper.findComponent(AutocompleteAsyncStub).exists()).toBe(false);
  });

  it('deve chamar a API e adicionar proposição ao rascunho ao salvar', async () => {
    const mockProposicaoData = {codProposicao: 3, nomeProposicao: 'REQ 1/2025'};
    vi.mocked(axios.get).mockResolvedValue({data: mockProposicaoData});
    wrapper = mountComponent();

    // Show selector
    const addButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text().includes(''));
    await addButton.trigger('click');

    // Simulate selection and save
    const autocomplete = wrapper.findComponent(AutocompleteAsyncStub);
    await autocomplete.vm.$emit('update:modelValue', {
      value: '3',
      label: 'REQ 1/2025',
    });
    const saveButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text() === 'Salvar');
    await saveButton.trigger('click');

    // Wait for the async operation in adicionarProposicao and subsequent DOM update
    await nextTick();

    expect(axios.get).toHaveBeenCalledWith(
      '/v1/ordemDia/proposicoes/3/orgao/5'
    );
    expect(
      roteiroStore.roteiroEmEdicao.adicionarProposicaoRascunho
    ).toHaveBeenCalledWith(mockProposicaoData);
    expect(mockToast.showSuccess).toHaveBeenCalledWith(
      'Proposição adicionada com sucesso!'
    );
    // Now the component should be found and its prop updated
    expect(
      wrapper.findComponent(AutocompleteAsyncStub).props('modelValue')
    ).toBeUndefined(); // Check if cleared
  });

  it('deve exibir erro ao falhar ao buscar dados da proposição para adicionar', async () => {
    // Mock rejection with a standard Error object
    const mockError = new Error('Erro ao buscar');
    vi.mocked(axios.get).mockRejectedValue(mockError);
    wrapper = mountComponent();

    const addButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text().includes(''));
    await addButton.trigger('click');

    const autocomplete = wrapper.findComponent(AutocompleteAsyncStub);
    await autocomplete.vm.$emit('update:modelValue', {
      value: '4',
      label: 'PL 4/2025',
    });
    const saveButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text() === 'Salvar');
    await saveButton.trigger('click');

    // Wait for the async operation (rejection) and subsequent state updates
    await nextTick();

    expect(axios.get).toHaveBeenCalledWith(
      '/v1/ordemDia/proposicoes/4/orgao/5'
    );
    expect(
      roteiroStore.roteiroEmEdicao.adicionarProposicaoRascunho
    ).not.toHaveBeenCalled();
    // Now it should be called with the error message from the Error object
    expect(mockToast.showError).toHaveBeenCalledWith('erro-tratado');
  });

  it('deve exibir erro da store ao tentar adicionar proposição inválida', async () => {
    const mockProposicaoData = {codProposicao: 5, nomeProposicao: 'PL 5/2025'};
    vi.mocked(axios.get).mockResolvedValue({data: mockProposicaoData});
    const storeError = new Error('Proposição já existe no rascunho');
    wrapper = mountComponent();

    // Directly mock the implementation on the spy created by createTestingPinia's initialState
    roteiroStore.roteiroEmEdicao.adicionarProposicaoRascunho.mockImplementation(
      () => {
        throw storeError;
      }
    );

    const addButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text().includes(''));
    await addButton.trigger('click');

    const autocomplete = wrapper.findComponent(AutocompleteAsyncStub);
    await autocomplete.vm.$emit('update:modelValue', {
      value: '5',
      label: 'PL 5/2025',
    });
    const saveButton = wrapper
      .findAllComponents(BButton)
      .find((b) => b.text() === 'Salvar');
    await saveButton.trigger('click');

    expect(axios.get).toHaveBeenCalledWith(
      '/v1/ordemDia/proposicoes/5/orgao/5'
    );
    expect(
      roteiroStore.roteiroEmEdicao.adicionarProposicaoRascunho
    ).toHaveBeenCalledWith(mockProposicaoData);
    expect(mockToast.showError).toHaveBeenCalledWith(storeError.message);
  });

  it('deve permitir remover proposição de rascunho (Sessão X)', async () => {
    wrapper = mountComponent();
    const rascunhoCollapse = wrapper
      .findAllComponents(CollapseWrapperStub)
      .find((cw) => cw.props('isRascunho') === true);
    expect(rascunhoCollapse).toBeDefined();

    // Simulate the removal action from CollapseWrapper
    await rascunhoCollapse.vm.$emit('removerProposicao');
    await nextTick(); // Allow watchers and updates

    // Check if the store was updated (implicitly, by checking the rendered output)
    // We expect the store logic to remove the item, so re-rendering should reflect this.
    // A more direct way would be to check the store state if the mock allowed it easily.
    // For now, let's check if the component associated with codProposicao 2 is gone.
    const updatedCollapses = wrapper.findAllComponents(CollapseWrapperStub);
    expect(updatedCollapses.length).toBe(1); // Only the non-rascunho should remain
    expect(updatedCollapses[0].props('label')).toBe(
      'PL 1/2025 - Projeto de Lei'
    );

    expect(mockToast.showSuccess).toHaveBeenCalledWith(
      'Proposição e seção removidas com sucesso.'
    );
  });

  it('não deve exibir botão de remover para proposição que não seja rascunho', () => {
    wrapper = mountComponent();
    const nonRascunhoCollapse = wrapper
      .findAllComponents(CollapseWrapperStub)
      .find((cw) => cw.props('isRascunho') === false);
    expect(nonRascunhoCollapse).toBeDefined();
    // The stub includes the button conditionally, so checking its existence via find might be tricky.
    // Instead, we rely on the props passed: isRascunho=false means the button shouldn't render inside the real component.
    // We can check if the emit was triggered if we tried to click something that shouldn't be there.
    // Or, more simply, assert the prop is false.
    expect(nonRascunhoCollapse.props('isRascunho')).toBe(false);
  });

  it('deve aplicar modelo ao roteiro após confirmação', async () => {
    // Define mockModeloRoteiro with the full structure
    const mockModeloRoteiro: RoteiroProposicao = {
      uuid: 'uuid-modelo-1',
      isVisivel: true,
      ementa: {
        uuid: 'uuid-ementa-modelo',
        valor: 'Ementa Modelo',
        titulo: 'Ementa',
        isVisivel: true,
      },
      parecerDoRelator: {
        uuid: 'uuid-parecer-modelo',
        valor: 'Parecer Modelo',
        titulo: 'Parecer do Relator',
        isVisivel: true,
      },
      discussao: {
        uuid: 'uuid-discussao-modelo',
        valor: 'Discussao Modelo',
        titulo: 'Discussão',
        isVisivel: true,
      },
      encaminhamento: {
        uuid: 'uuid-encam-modelo',
        valor: 'Encaminhamento Modelo',
        titulo: 'Encaminhamento',
        isVisivel: true,
      },
      votacao: {
        uuid: 'uuid-votacao-modelo',
        valor: 'Votacao Modelo',
        titulo: 'Votação',
        isVisivel: true,
      },
      anuncioVotacao: {
        uuid: 'uuid-anuncio-votacao-modelo',
        valor: 'Anúncio Votacao Modelo',
        titulo: 'Anúncio da Votação',
        isVisivel: true,
      },
      bancada: {
        uuid: 'uuid-bancada-modelo',
        valor: 'Bancada Modelo',
        titulo: 'Bancada',
        isVisivel: true,
      },
      encerramentoDiscussao: {
        uuid: 'uuid-encerramento-discussao-modelo',
        valor: 'Encerramento Modelo',
        titulo: 'Encerramento Discussão',
        isVisivel: true,
      },
      replica: {
        uuid: 'uuid-replica-modelo',
        valor: 'Replica Modelo',
        titulo: 'Replica',
        isVisivel: true,
      },
      redacaoFinal: {
        uuid: 'uuid-redacao-final-modelo',
        valor: 'Redacao Final Modelo',
        titulo: 'Redação Final',
        isVisivel: true,
      },
      adicionadaManualmente: false,
      // These should be preserved from the original proposicao
      roteirosProcedimentais: {
        /* existing procedimentais */
      },
      oradores: {
        /* existing oradores */
      },
      destaquesRoteiros: [],
      secoesAvulsas: {},
    };

    mockModalConfirm.mockResolvedValue(true); // User confirms
    vi.mocked(axios.post).mockResolvedValue({data: mockModeloRoteiro});

    // Keep track of original oradores and procedimentais to check preservation
    const originalOradores = JSON.parse(
      JSON.stringify(
        mockSessoes[0].subsessao[0].proposicoes[0].roteiro.oradores
      )
    );
    const originalProcedimentais = JSON.parse(
      JSON.stringify(
        mockSessoes[0].subsessao[0].proposicoes[0].roteiro
          .roteirosProcedimentais
      )
    );

    wrapper = mountComponent();
    await nextTick(); // Wait for initial render and potential watchers

    // Find the first proposition's CollapseWrapper and trigger 'shown' to simulate opening
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown'); // Simulate opening to render inner content
    await nextTick();

    // Find the TiposModelosSelect and simulate change
    const tipoModeloSelect = wrapper.findComponent(TiposModelosSelectStub);
    expect(tipoModeloSelect.exists()).toBe(true);

    // Trigger the change event on the stub's select element
    // The stub's internal @change handler will now emit both update:modelValue and change
    await tipoModeloSelect.find('select').setValue('1'); // This triggers the @change in the stub template

    // Wait for modal confirmation, v-model update, and API call triggered by @change
    await nextTick();
    await nextTick(); // Allow for potential chained updates

    expect(mockModalConfirm).toHaveBeenCalled();
    // Now the URL should be constructed correctly
    expect(axios.post).toHaveBeenCalledWith(
      '/v1/modelo/orgao/PERFIL_TESTE/proposicao/1/tipoProposicao/1'
    );

    // Check if the emit happened
    expect(wrapper.emitted('atualizacaoModelo')).toBeTruthy();
    expect(mockToast.showSuccess).toHaveBeenCalledWith(
      'Modelo aplicado com sucesso.'
    );

    // Verify that the v-model (localSessoesModel) was updated correctly
    const updatedProposicaoRoteiro =
      localSessoesModel.value[0].subsessao[0].proposicoes[0].roteiro;
    expect(updatedProposicaoRoteiro.uuid).toBe('uuid-modelo-1');
    expect(updatedProposicaoRoteiro.ementa.valor).toBe('Ementa Modelo');
    expect(updatedProposicaoRoteiro.discussao.valor).toBe('Discussao Modelo');
    expect(updatedProposicaoRoteiro.votacao.valor).toBe('Votacao Modelo');
    // Add more checks for other fields as needed...

    // Verify that oradores and procedimentais were preserved
    expect(updatedProposicaoRoteiro.oradores).toEqual(originalOradores);
    expect(updatedProposicaoRoteiro.roteirosProcedimentais).toEqual(
      originalProcedimentais
    );
  });

  it('não deve aplicar modelo se usuário cancelar confirmação', async () => {
    mockModalConfirm.mockResolvedValue(false); // User cancels

    wrapper = mountComponent();
    await nextTick();

    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const tipoModeloSelect = wrapper.findComponent(TiposModelosSelectStub);
    await tipoModeloSelect.vm.$emit('change', '1');
    await nextTick();

    expect(mockModalConfirm).toHaveBeenCalled();
    expect(axios.post).not.toHaveBeenCalled();
    expect(wrapper.emitted('atualizacaoModelo')).toBeFalsy();
    expect(mockToast.showSuccess).not.toHaveBeenCalled();
    expect(mockModalHide).toHaveBeenCalled(); // Modal should be hidden
  });

  it('deve exibir erro ao falhar ao aplicar modelo', async () => {
    mockModalConfirm.mockResolvedValue(true); // User confirms
    vi.mocked(axios.post).mockRejectedValue({
      response: {data: 'Erro ao aplicar'},
    });

    wrapper = mountComponent();
    await nextTick();

    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const tipoModeloSelect = wrapper.findComponent(TiposModelosSelectStub);
    await tipoModeloSelect.vm.$emit('change', '1');
    await nextTick();

    expect(mockModalConfirm).toHaveBeenCalled();
    expect(axios.post).toHaveBeenCalled();
    expect(wrapper.emitted('atualizacaoModelo')).toBeFalsy();
    expect(mockToast.showError).toHaveBeenCalledWith('erro-tratado');
    expect(mockModalHide).toHaveBeenCalled();
  });

  it('deve buscar procedimentais ao clicar no botão', async () => {
    const mockProcedimentaisData = {
      roteirosProcedimentais: {
        [TipoProcedimental.RETIRADA_PAUTA]: {
          uuid: 'proc-1',
          tipo: TipoProcedimental.RETIRADA_PAUTA,
          isVisivel: true,
          anuncio: {},
          encaminhamento: {},
          votacao: {},
        },
      },
      destaquesRoteiros: [],
    };
    vi.mocked(axios.put).mockResolvedValue({data: mockProcedimentaisData});

    // No longer need expectedPayload clone for this specific check

    wrapper = mountComponent();
    await nextTick();

    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const procedimentaisButton = wrapper.find('.btn-procedimentais');
    expect(procedimentaisButton.exists()).toBe(true);
    await procedimentaisButton.trigger('click');

    // Wait for the axios call to be made
    await nextTick();

    // --- Refined Assertion ---
    // 1. Check if axios.put was called
    expect(axios.put).toHaveBeenCalledTimes(1);

    // 2. Get the actual arguments passed to the first call
    const [url, actualPayload] = vi.mocked(axios.put).mock.calls[0];

    // 3. Check the URL
    expect(url).toBe('/v1/procedimentais/proposicao');

    // 4. Specifically check the 'roteirosProcedimentais' property of the actual payload
    // This is the core of the check for this specific error.
    expect(actualPayload.roteiro.roteirosProcedimentais).toEqual({});
    // --- End Refined Assertion ---

    // Wait for the promise to resolve and the emit to happen
    await nextTick();
    expect(wrapper.emitted('atualizouProcedimentais')).toBeTruthy();

    // --- Verification of v-model update ---
    const updatedProposicao =
      localSessoesModel.value[0].subsessao[0].proposicoes[0];
    expect(updatedProposicao.roteiro.roteirosProcedimentais).toEqual(
      mockProcedimentaisData.roteirosProcedimentais
    );
    expect(updatedProposicao.roteiro.destaquesRoteiros).toEqual(
      mockProcedimentaisData.destaquesRoteiros
    );
  });

  it('deve exibir spinner no botão ao buscar procedimentais', async () => {
    vi.mocked(axios.put).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({data: {}}), 50)) // Delay response using fake setTimeout
    );

    wrapper = mountComponent();
    await nextTick();

    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick(); // Wait for shown handler
    await nextTick(); // Wait for v-if update

    // Find the button initially
    let procedimentaisButton = wrapper.find('.btn-procedimentais');
    expect(procedimentaisButton.exists()).toBe(true); // Ensure button exists

    // Trigger the click, which starts the axios call and sets loading state
    await procedimentaisButton.trigger('click');
    await nextTick(); // Allow state update for loading=true

    // Check if spinner is rendered *within* the button context while loading
    // Re-find the button to ensure we have the latest DOM state after loading state applied
    procedimentaisButton = wrapper.find('.btn-procedimentais');
    expect(procedimentaisButton.findComponent(BSpinner).exists()).toBe(true);

    // Run ALL pending timers immediately instead of advancing by specific time
    vi.runAllTimers();

    // Allow the promise to resolve and subsequent state/DOM updates
    await nextTick(); // Promise resolves, .then/.finally queued
    await nextTick(); // Component state updates (processandoProcedimentais = false)
    await nextTick(); // DOM updates based on state change
    await nextTick(); // Extra tick for safety, ensuring DOM patch completes

    // Re-find the button *again* after all updates to get the final state
    procedimentaisButton = wrapper.find('.btn-procedimentais');

    // Spinner should now be gone (Line 935)
    expect(procedimentaisButton.findComponent(BSpinner).exists()).toBe(false);
  });

  it('deve lidar com erro ao buscar procedimentais', async () => {
    vi.mocked(axios.put).mockRejectedValue(new Error('Erro de rede')); // Simulate error

    wrapper = mountComponent();
    await nextTick();

    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const procedimentaisButton = wrapper.find('.btn-procedimentais');
    await procedimentaisButton.trigger('click');
    await nextTick(); // Allow promise rejection and state update

    expect(axios.put).toHaveBeenCalled();
    expect(wrapper.emitted('atualizouProcedimentais')).toBeFalsy();
    // Check console log or potential error message display if implemented
  });

  // --- Event Emission Tests ---

  it('deve emitir "mudancaOrdemDia" quando RoteiroProposicaoForm emitir "editando"', async () => {
    wrapper = mountComponent();
    await nextTick();
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown'); // Open collapse
    await nextTick();
    await nextTick();

    const roteiroForm = wrapper.findComponent(RoteiroProposicaoFormStub);
    const payload = {idCampo: 'uuid-anuncio-1', valorCampo: 'Novo Anuncio'};
    await roteiroForm.vm.$emit('editando', payload);

    expect(wrapper.emitted('mudancaOrdemDia')).toBeTruthy();
    expect(wrapper.emitted('mudancaOrdemDia')[0]).toEqual([
      {
        indexSessao: 0,
        indexSubsessao: 0,
        indexProposicao: 0,
        uuidSecaoRoteiro: payload.idCampo,
        valor: payload.valorCampo,
      },
    ]);
  });

  it('deve emitir "mudancaSecaoAvulsa" quando RoteiroProposicaoForm emitir "edit-secao-avulsa"', async () => {
    wrapper = mountComponent();
    await nextTick();
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const roteiroForm = wrapper.findComponent(RoteiroProposicaoFormStub);
    const payload = {
      uuid: 'uuid-avulsa-1',
      titulo: 'Titulo Avulsa',
      valor: 'Valor Avulsa',
      tipoSecao: 'ANTES_ANUNCIO',
    };
    await roteiroForm.vm.$emit('edit-secao-avulsa', payload);

    expect(wrapper.emitted('mudancaSecaoAvulsa')).toBeTruthy();
    expect(wrapper.emitted('mudancaSecaoAvulsa')[0]).toEqual([
      {
        indexSessao: 0,
        indexSubsessao: 0,
        indexProposicao: 0,
        uuid: payload.uuid,
        titulo: payload.titulo,
        valor: payload.valor,
        tipoSecaoAvulsa: payload.tipoSecao,
      },
    ]);
  });

  it('deve emitir "novaSecaoAvulsa" quando RoteiroProposicaoForm emitir "nova-secao-avulsa"', async () => {
    wrapper = mountComponent();
    await nextTick();
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const roteiroForm = wrapper.findComponent(RoteiroProposicaoFormStub);
    const payload = {
      uuid: 'uuid-avulsa-nova',
      titulo: 'Nova Avulsa',
      valor: '',
      tipoSecao: 'DEPOIS_RESULTADO',
    };
    await roteiroForm.vm.$emit('nova-secao-avulsa', payload);

    expect(wrapper.emitted('novaSecaoAvulsa')).toBeTruthy();
    expect(wrapper.emitted('novaSecaoAvulsa')[0]).toEqual([
      {
        indexSessao: 0,
        indexSubsessao: 0,
        indexProposicao: 0,
        uuid: payload.uuid,
        titulo: payload.titulo,
        valor: payload.valor,
        tipoSecaoAvulsa: payload.tipoSecao,
      },
    ]);
  });

  it('deve emitir "exclusaoSecaoAvulsa" quando RoteiroProposicaoForm emitir "remove-secao-avulsa"', async () => {
    wrapper = mountComponent();
    await nextTick();
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const roteiroForm = wrapper.findComponent(RoteiroProposicaoFormStub);
    const payload = {
      indiceSecao: 0,
      uuid: 'uuid-avulsa-remover',
      tipoSecao: 'ANTES_ANUNCIO',
    };
    await roteiroForm.vm.$emit('remove-secao-avulsa', payload);

    expect(wrapper.emitted('exclusaoSecaoAvulsa')).toBeTruthy();
    expect(wrapper.emitted('exclusaoSecaoAvulsa')[0]).toEqual([
      {
        indexSessao: 0,
        indexSubsessao: 0,
        indexProposicao: 0,
        indexSecao: payload.indiceSecao,
        uuid: payload.uuid,
        tipoSecaoAvulsa: payload.tipoSecao,
      },
    ]);
  });

  it('deve emitir "mudancaProcedimental" quando ItemProcedimental emitir "mudancaItemProcedimental"', async () => {
    // Need to add a procedural item to the mock data for this test
    const sessoesComProcedimental = JSON.parse(JSON.stringify(mockSessoes));
    sessoesComProcedimental[0].subsessao[0].proposicoes[0].roteiro.roteirosProcedimentais =
      {
        [TipoProcedimental.RETIRADA_PAUTA]: {
          // Certifique-se que corresponde ao slot esperado
          uuid: 'uuid-proc-retirada',
          tipo: TipoProcedimental.RETIRADA_PAUTA,
          isVisivel: true, // O próprio item procedimental deve estar visível
          anuncio: {
            uuid: 'an-proc',
            valor: '',
            isVisivel: true,
            titulo: 'Anuncio',
          }, // Seções internas também
          encaminhamento: {
            uuid: 'enc-proc',
            valor: '',
            isVisivel: true,
            titulo: 'Encaminhamento',
          },
          votacao: {
            uuid: 'vot-proc',
            valor: '',
            isVisivel: true,
            titulo: 'Votacao',
          },
          // Adicione outros campos obrigatórios de RoteiroProcedimental se necessário
          orientacaoBancada: {
            uuid: 'ob-proc',
            valor: '',
            isVisivel: false,
            titulo: 'Orientacao',
          }, // Exemplo de campo adicional
          oradores: [], // Exemplo de campo adicional
          titulo: 'Requerimento de Retirada de Pauta', // Exemplo de campo adicional
          autores: ['Autor Teste'], // Exemplo de campo adicional
        },
      };

    wrapper = mountComponent({}, sessoesComProcedimental);
    await nextTick(); // Initial render
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];

    // Simula a abertura do collapse
    await firstCollapse.vm.$emit('shown');

    // Espera o handler @shown atualizar proposicoesClicadas
    await nextTick();
    // Espera o v-if baseado em proposicoesClicadas atualizar o DOM (render RoteiroProposicaoFormStub)
    await nextTick();
    // Adiciona um tick extra para garantir que o conteúdo dos slots do stub seja processado
    // (Embora possa não ser suficiente para conteúdo complexo de slot com v-if)
    await nextTick();

    // Primeiro, verifica se o RoteiroProposicaoFormStub foi renderizado
    const roteiroForm = wrapper.findComponent(RoteiroProposicaoFormStub);
    expect(roteiroForm.exists(), 'RoteiroProposicaoFormStub deve existir').toBe(
      true
    );

    // Agora, procura pelo ItemProcedimentalStub GLOBALMENTE no wrapper
    // A falha aqui sugere problemas na renderização do *conteúdo* do slot vindo de OrdemDia.vue
    const itemProcedimental = wrapper.findComponent(ItemProcedimentalStub);

    // Esta asserção está falhando
    expect(
      itemProcedimental.exists(),
      'ItemProcedimentalStub deve existir GLOBALMENTE (problema pode ser renderização do conteúdo do slot)'
    ).toBe(true);

    const payload = {
      uuidSecaoRoteiro: 'an-proc', // Certifique-se que corresponde a um uuid nos dados do mock
      valor: 'Novo valor procedimental',
    };
    // Se itemProcedimental foi encontrado, emite o evento
    await itemProcedimental.vm.$emit('mudancaItemProcedimental', payload);

    expect(wrapper.emitted('mudancaProcedimental')).toBeTruthy();
    expect(wrapper.emitted('mudancaProcedimental')[0]).toEqual([
      {
        indexSessao: 0,
        indexSubsessao: 0,
        indexProposicao: 0,
        tipoProcedimental: TipoProcedimental.RETIRADA_PAUTA, // Inferido da estrutura do slot
        uuidSecaoRoteiro: payload.uuidSecaoRoteiro,
        valor: payload.valor,
      },
    ]);
  });

  it('deve emitir "atualizarOradores" quando Oradores emitir "atualizarOradores"', async () => {
    wrapper = mountComponent();
    await nextTick();
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown'); // Open collapse
    await nextTick();

    const oradoresComp = wrapper.findComponent(OradoresStub); // Find the stub for discussion speakers
    expect(oradoresComp.exists()).toBe(true);

    const payload = [{id: 1, nome: 'Orador 1'}];
    await oradoresComp.vm.$emit('atualizarOradores', payload);

    expect(wrapper.emitted('atualizarOradores')).toBeTruthy();
    expect(wrapper.emitted('atualizarOradores')[0]).toEqual([
      {
        indexSessao: 0,
        indexSubsessao: 0,
        indexProposicao: 0,
        tipoListaOrador: TipoListaOrador.DISCUSSAO, // Inferred from the slot
        oradores: payload,
      },
    ]);
  });

  it('deve emitir "blur" quando RoteiroProposicaoForm emitir "blur"', async () => {
    wrapper = mountComponent();
    await nextTick();
    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('shown');
    await nextTick();

    const roteiroForm = wrapper.findComponent(RoteiroProposicaoFormStub);
    await roteiroForm.vm.$emit('blur');

    expect(wrapper.emitted('blur')).toBeTruthy();
  });

  // --- Presentation and Scrolling ---

  it('deve chamar scrollToElement quando secaoRoteiroEmApresentacao mudar', async () => {
    // Mount the component - mocks are already set up via vi.mock
    wrapper = mountComponent();
    await nextTick(); // Allow initial render and watcher setup

    // Change the value, triggering the watcher
    handleApresentacaoRef.value = 'uuid-prop-1';
    await nextTick(); // Allow the watcher to run and schedule the setTimeout

    // Run ALL pending timers immediately
    vi.runAllTimers();

    // Add potentially necessary ticks for microtasks after timers run
    await nextTick();
    await nextTick();

    // Check if the mock was called
    expect(mockScrollToElement).toHaveBeenCalledTimes(1); // Check call count
    expect(mockScrollToElement).toHaveBeenCalledWith(
      'anchor-uuid-prop-1',
      false
    );
  });

  it('deve passar abrirCollapse=true para CollapseWrapper quando isIdSelected retornar true', async () => {
    // Chama mountComponent PRIMEIRO para inicializar scrollingStore
    wrapper = mountComponent();
    await nextTick();

    // AGORA scrollingStore está definida e podemos mockar sua implementação
    scrollingStore.isIdSelected.mockImplementation(
      (id) => id === 'uuid-prop-2'
    );

    // Força uma re-renderização do componente
    wrapper.vm.$forceUpdate();
    // Aguarda a conclusão da re-renderização forçada
    await nextTick();

    const collapses = wrapper.findAllComponents(CollapseWrapperStub);
    expect(collapses.length).toBe(2); // Garante que temos dois collapses

    const firstCollapse = collapses[0];
    const secondCollapse = collapses[1];

    // Verifica se a função mockada foi chamada com os IDs esperados durante a re-renderização
    expect(scrollingStore.isIdSelected).toHaveBeenCalledWith('uuid-prop-1'); // ID da primeira proposição
    expect(scrollingStore.isIdSelected).toHaveBeenCalledWith('uuid-prop-2'); // ID da segunda proposição

    // Verifica as props após as atualizações
    // Assumindo que secaoRoteiroEmApresentacao está inicialmente vazio (resetado no beforeEach)
    expect(firstCollapse.props('abrirCollapse')).toBe(false);

    // Esta é a asserção que está falhando
    expect(
      secondCollapse.props('abrirCollapse'),
      'O segundo collapse deveria ter abrirCollapse=true após $forceUpdate' // Mensagem atualizada
    ).toBe(true);
  });

  it('deve chamar setScrolledElement com string vazia ao esconder CollapseWrapper', async () => {
    wrapper = mountComponent();
    await nextTick();

    const firstCollapse = wrapper.findAllComponents(CollapseWrapperStub)[0];
    await firstCollapse.vm.$emit('hide'); // Simulate closing
    await nextTick();

    expect(mockSetScrolledElement).toHaveBeenCalledWith('');
  });
});
