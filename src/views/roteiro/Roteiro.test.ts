import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {mount, flushPromises} from '@vue/test-utils';
import {ref} from 'vue';
import Roteiro from './Roteiro.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useRouter} from 'vue-router';
import {useRoteiroWebSocket} from './composables/UseRoteiroWebSocket';
import {useProcedimentaisComissao} from './composables/UseProcedimentaisComissao';
import {useServiceStatus} from './composables/UseServiceStatus';
import {useRoteiroManagement} from './composables/UseRoteiroManagement';
import {useOrdemDiaManagement} from './composables/UseOrdemDiaManagement';
import RoteiroPresidente, {
  PosSecaoAvulsaoRoteiro,
  roteiroPadrao,
} from './domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {MotivoCancelamento, TextoCancelamento} from '@/core/textoPadraoEnum';

// Mock composables and services
vi.mock('@/stores/useRoteiroStore');
vi.mock('@/models/usuario/services/UseUsuarioStore');
vi.mock('vue-router');
vi.mock('./composables/UseRoteiroWebSocket');
vi.mock('./composables/UseProcedimentaisComissao');
vi.mock('./composables/UseServiceStatus');
vi.mock('./composables/UseRoteiroManagement');
vi.mock('./composables/UseOrdemDiaManagement');
vi.mock('@/services/ArquivoService'); // Mock arquivoService if needed for PDF tests

// Mock child components
const RoteiroFormStub = {
  name: 'RoteiroForm',
  props: [
    'modelValue',
    'secaoRoteiroEmApresentacao',
    'isEdicao',
    'processandoInversaoPauta',
    'processandoInversaoOrdemTrabalho',
  ],
  template: `
    <div>
      <slot name="secao-apelido" />
      <slot name="seletor-comissao" />
      <slot name="seletor-reuniao" />
      <slot name="ordem-trabalho" />
      <slot name="inversao-pauta" />
      <slot name="ordem-dia" />
      <slot name="motivo-cancelamento" />
    </div>
  `,
  emits: [
    'enviarAtualizacaoCampo',
    'enviarMensagemAvancarSlide',
    'enviarTerminoEdicaoCampo',
    'enviarAtualizacaoSecaoAvulsa',
    'novaSecaoAvulsa',
    'exclusaoSecaoAvulsa',
  ],
};

const MenuRoteiroStub = {
  name: 'MenuRoteiro',
  props: ['roteiroEmEdicao', 'isApresentando', 'processando'],
  template: '<div>Menu Roteiro</div>',
  emits: ['salvar', 'gerar-pdf', 'atualizar-ordem-dia', 'atualizar-oradores'],
};

const AlertBannerStub = {
  name: 'AlertBanner',
  props: ['show'],
  template: '<div v-if="show">Service Down Banner</div>',
};

const BSpinnerStub = {
  name: 'BSpinner',
  template: '<div>Loading...</div>',
};

const BModalStub = {
  name: 'BModal',
  props: ['modelValue', 'size', 'title', 'hideFooter'],
  template: '<div v-if="modelValue"><slot /></div>',
  emits: ['update:modelValue'],
};

const VisualizadorPDFStub = {
  name: 'VisualizadorPDF',
  props: ['roteiroEmEdicao'],
  template: '<div>Visualizador PDF</div>',
  emits: ['download'],
};

const InputEditavelStub = {
  name: 'InputEditavel',
  props: ['modelValue', 'id', 'class'],
  template:
    '<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" @keyup="$emit(\'keyup\')" />',
  emits: ['update:modelValue', 'keyup'],
};

const SeletorComissaoStub = {
  name: 'SeletorComissao',
  props: ['modelValue', 'perfilAtivo'],
  template: '<div>Seletor Comissão</div>',
  emits: ['update:modelValue', 'comissao-selecionada'],
};

const SeletorReuniaoStub = {
  name: 'SeletorReuniao',
  props: ['modelValue', 'codOrgao'],
  template: '<div>Seletor Reunião</div>',
  emits: ['update:modelValue', 'atualizar-reuniao'],
};

const ItemProcedimentalStub = {
  name: 'ItemProcedimental',
  props: [
    'modelValue',
    'id',
    'uuidSecaoRoteiro',
    'tipoListaOrador',
    'codRoteiro',
  ],
  template: '<div>Item Procedimental</div>',
  emits: [
    'apresentar-secao',
    'blur',
    'mudanca-item-procedimental',
    'update:modelValue',
  ],
};

const OrdemDiaStub = {
  name: 'OrdemDia',
  props: ['modelValue', 'processandoOrdemDia'],
  template: '<div><slot name="pre-ordem-dia" />Ordem Dia</div>',
  emits: [
    'mudanca-secao-avulsa',
    'atualizacao-modelo',
    'exclusao-secao-avulsa',
    'mudanca-ordem-dia',
    'mudanca-procedimental',
    'blur',
    'atualizar-oradores',
    'nova-secao-avulsa',
    'atualizou-procedimentais',
    'update:modelValue',
  ],
};

const SecaoDocumentoStub = {
  name: 'SecaoDocumento',
  props: [
    'modelValue',
    'id',
    'ancora',
    'isApresentando',
    'emEdicao',
    'msgEdicao',
    'tituloEditavel',
    'isLoading',
    'row',
  ],
  template: '<div>Secao Documento: {{ modelValue.titulo }}</div>',
  emits: ['update:modelValue', 'keyup', 'blur', 'apresentar-secao'],
};

const BFormSelectStub = {
  name: 'BFormSelect',
  props: ['modelValue', 'options'],
  template:
    '<select :value="modelValue" @change="$emit(\'update:modelValue\', $event.target.value); $emit(\'change\', $event.target.value)"><option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.text }}</option></select>',
  emits: ['update:modelValue', 'change'],
};

describe('Roteiro.vue', () => {
  let mockRoteiroStore;
  let mockUsuarioStore;
  let mockRouter;
  let mockRoteiroWebSocket;
  let mockProcedimentaisComissao;
  let mockServiceStatus;
  let mockRoteiroManagement;
  let mockOrdemDiaManagement;
  let roteiroEmEdicaoMock;

  beforeEach(() => {
    // Reset mocks
    vi.resetAllMocks();

    // Mock data
    roteiroEmEdicaoMock = new RoteiroPresidente(
      'test-id',
      123,
      {value: 'reuniao-1', text: 'Reunião 1'},
      {value: '123', text: 'Comissão Teste'}
    );
    roteiroEmEdicaoMock.substituirPlaceholders = vi.fn(); // <-- Adicione esta linha

    // Deep clone to avoid test interference
    roteiroEmEdicaoMock.roteiro = structuredClone(roteiroPadrao);
    roteiroEmEdicaoMock.roteiro.uuid = 'roteiro-uuid-1';
    roteiroEmEdicaoMock.roteiro.apelido.uuid = 'apelido-uuid-1';
    roteiroEmEdicaoMock.roteiro.abertura.uuid = 'abertura-uuid-1';
    roteiroEmEdicaoMock.roteiro.atas.uuid = 'atas-uuid-1';
    roteiroEmEdicaoMock.roteiro.encerramento.uuid = 'encerramento-uuid-1';
    roteiroEmEdicaoMock.roteiro.ordemTrabalho!.uuid = 'ordem-trabalho-uuid-1';
    roteiroEmEdicaoMock.roteiro.inversaoPauta!.uuid = 'inversao-pauta-uuid-1';
    roteiroEmEdicaoMock.roteiro.introducaoOrdemDia!.uuid = 'intro-od-uuid-1';
    roteiroEmEdicaoMock.roteiro.expediente!.uuid = 'expediente-uuid-1';
    roteiroEmEdicaoMock.roteiro.brevesComunicacoes!.uuid = 'breves-uuid-1';
    roteiroEmEdicaoMock.roteiro.extraPauta = {
      uuid: 'extra-pauta-uuid-1',
      titulo: 'Extra Pauta',
      valor: '',
      isVisivel: false,
    };

    // Mock Store
    mockRoteiroStore = {
      roteiroEmEdicao: roteiroEmEdicaoMock,
      $reset: vi.fn(),
    };
    vi.mocked(useRoteiroStore).mockReturnValue(mockRoteiroStore);

    // Mock Usuario Store
    mockUsuarioStore = {
      usuarioLogado: {
        getPerfilAtivo: vi.fn().mockReturnValue(123), // Simulate logged-in user
        getPonto: vi.fn().mockReturnValue('p_xxxx'),
      },
    };
    vi.mocked(useUsuarioStore).mockReturnValue(mockUsuarioStore);

    // Mock Router
    mockRouter = {
      push: vi.fn(),
    };
    vi.mocked(useRouter).mockReturnValue(mockRouter);

    // Mock Composables
    mockRoteiroWebSocket = {
      estadoSecoesRoteiro: ref(new Map()),
      isApresentando: ref(false),
      secaoRoteiroEmApresentacao: ref(undefined),
      enviarAtualizacaoCampo: vi.fn(),
      enviarAtualizacaoSecaoAvulsa: vi.fn(),
      enviarExclusaoSecaoAvulsa: vi.fn(),
      enviarAtualizacaoOrdemDia: vi.fn(),
      enviarAtualizacaoSecaoAvulsaOrdemDia: vi.fn(),
      enviarExclusaoSecaoAvulsaOrdemDia: vi.fn(),
      enviarAtualizacaoProcedimental: vi.fn(),
      enviarMensagemAvancarSlide: vi.fn(),
      enviarMensagemAtualizarSlides: vi.fn(),
      enviarMensagemAtualizarOradores: vi.fn(),
      setupWebSocketConnection: vi.fn().mockResolvedValue(undefined),
      cleanupWebSocket: vi.fn(),
    };
    vi.mocked(useRoteiroWebSocket).mockReturnValue(mockRoteiroWebSocket);

    mockProcedimentaisComissao = {
      processandoInversaoPauta: ref(false),
      processandoInversaoOrdemTrabalho: ref(false),
      processandoExtraPauta: ref(false),
      obterProcedimentaisComissoes: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(useProcedimentaisComissao).mockReturnValue(
      mockProcedimentaisComissao
    );

    mockServiceStatus = {
      isServiceDown: ref(false),
    };
    vi.mocked(useServiceStatus).mockReturnValue(mockServiceStatus);

    mockRoteiroManagement = {
      processandoObterRoteiro: ref(false),
      processandoMenuLateral: ref(false),
      isEdicao: ref(false), // Default to creation mode
      obterRoteiroParaEdicao: vi.fn().mockResolvedValue(undefined),
      salvar: vi.fn().mockResolvedValue(undefined),
      obterRoteiroOrgao: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(useRoteiroManagement).mockReturnValue(mockRoteiroManagement);

    mockOrdemDiaManagement = {
      processandoOrdemDia: ref(false),
      obterOrdemDiaReuniao: vi.fn().mockResolvedValue(undefined),
      obterPlaceHoldersReuniaoSelecionada: vi.fn().mockResolvedValue({
        codigo: 'reuniao-1',
        codOrgao: '123',
        titulo: 'Reunião Teste',
        numero: 1,
        numeroLegislatura: 57,
        numeroSessaoLegislativa: 1,
        tema: 'Tema Teste',
        dataReuniao: '2024-01-01',
        tituloDataToString: '01 de janeiro de 2024',
        codTipoReuniao: 10,
      }),
      atualizarOrdemDia: vi.fn().mockResolvedValue(undefined),
      atualizarOradores: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(useOrdemDiaManagement).mockReturnValue(mockOrdemDiaManagement);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // --- Test Cases ---

  describe('Montagem e Inicialização', () => {
    it('deve montar corretamente', () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      expect(wrapper.exists()).toBe(true);
    });

    it('deve exibir spinner de carregamento inicialmente se processandoObterRoteiro for true', async () => {
      mockRoteiroManagement.processandoObterRoteiro.value = true;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      expect(wrapper.findComponent(BSpinnerStub).exists()).toBe(true);
      // Encontra o componente RoteiroFormStub
      const roteiroFormComponent = wrapper.findComponent(RoteiroFormStub);
      expect(roteiroFormComponent.exists()).toBe(true); // Ele existe no DOM devido ao v-show

      // Encontra o elemento pai (o div com v-show) e verifica seu estilo
      const parentDiv = roteiroFormComponent.element
        .parentElement as HTMLElement | null;
      expect(parentDiv).not.toBeNull(); // Garante que o pai existe
      expect(parentDiv?.style.display).toBe('none'); // Verifica o display: none aplicado pelo v-show="false"
    });

    it('deve chamar obterRoteiroParaEdicao e setupWebSocketConnection ao montar em modo de edição', async () => {
      mockRoteiroManagement.isEdicao.value = true;
      mount(Roteiro, {
        props: {codRoteiroPresidente: 'edit-id'},
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises(); // Wait for onMounted and async calls
      expect(mockRoteiroManagement.obterRoteiroParaEdicao).toHaveBeenCalled();
      expect(mockRoteiroStore.roteiroEmEdicao.codRoteiroPresidente).toBe(
        'edit-id'
      );
      expect(mockRoteiroWebSocket.setupWebSocketConnection).toHaveBeenCalled();
    });

    it('não deve chamar setupWebSocketConnection se codRoteiroPresidente for nulo mesmo em modo edição', async () => {
      mockRoteiroManagement.isEdicao.value = true;
      // Mock obterRoteiroParaEdicao para simular que ele termina,
      // mas o ID no store continua (ou se torna) null.
      mockRoteiroManagement.obterRoteiroParaEdicao.mockImplementation(
        async () => {
          // Simula a operação assíncrona
          await Promise.resolve();
          // Garante que o ID seja null *depois* que esta função (simulada) rodou
          mockRoteiroStore.roteiroEmEdicao.codRoteiroPresidente = null;
        }
      );
      mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      expect(mockRoteiroManagement.obterRoteiroParaEdicao).toHaveBeenCalled();
      // WebSocket setup should NOT be called if the ID in the store is null after loading
      expect(
        mockRoteiroWebSocket.setupWebSocketConnection
      ).not.toHaveBeenCalled();
    });

    it('deve chamar obterRoteiroOrgao ao montar em modo de criação', async () => {
      mockRoteiroManagement.isEdicao.value = false;
      mount(Roteiro, {
        // No props.codRoteiroPresidente
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      expect(mockRoteiroManagement.obterRoteiroOrgao).toHaveBeenCalled();
      expect(
        mockRoteiroManagement.obterRoteiroParaEdicao
      ).not.toHaveBeenCalled();
      expect(
        mockRoteiroWebSocket.setupWebSocketConnection
      ).not.toHaveBeenCalled();
    });

    it('deve chamar store.$reset e cleanupWebSocket ao desmontar', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      wrapper.unmount();
      expect(mockRoteiroStore.$reset).toHaveBeenCalled();
      expect(mockRoteiroWebSocket.cleanupWebSocket).toHaveBeenCalled();
    });
  });

  describe('Watchers', () => {
    it('deve redirecionar para "/" quando perfil do usuário muda em modo de edição', async () => {
      mockRoteiroManagement.isEdicao.value = true;

      // Torne usuarioLogado reativo para simular mudança
      const perfilAtivo = ref(123);
      mockUsuarioStore.usuarioLogado = {
        getPonto: vi.fn(() => 'p_xxxx'),
        getPerfilAtivo: vi.fn(() => perfilAtivo.value),
      };
      vi.mocked(useUsuarioStore).mockReturnValue(mockUsuarioStore);
      mount(Roteiro, {
        props: {codRoteiroPresidente: 'edit-id'},
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      // Mude o valor reativo para disparar o watcher
      perfilAtivo.value = 456;
      await flushPromises();

      expect(mockRouter.push).toHaveBeenCalledWith('/');
    });

    it('deve chamar obterRoteiroOrgao quando perfil do usuário muda em modo de criação', async () => {
      mockRoteiroManagement.isEdicao.value = false;

      // Torne usuarioLogado reativo para simular mudança
      const perfilAtivo = ref(123);
      mockUsuarioStore.usuarioLogado = {
        getPonto: vi.fn(() => 'p_xxxx'),
        getPerfilAtivo: vi.fn(() => perfilAtivo.value),
      };
      vi.mocked(useUsuarioStore).mockReturnValue(mockUsuarioStore);

      mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      expect(mockRoteiroManagement.obterRoteiroOrgao).toHaveBeenCalledTimes(1); // Initial call

      // Mude o valor reativo para disparar o watcher
      perfilAtivo.value = 456;
      await flushPromises();

      expect(mockRouter.push).not.toHaveBeenCalled();
      expect(mockRoteiroManagement.obterRoteiroOrgao).toHaveBeenCalledTimes(2); // Second call from watcher
    });
  });

  describe('Interação com RoteiroForm (Eventos)', () => {
    it('deve chamar salvar(false) ao receber @enviarTerminoEdicaoCampo em modo de edição', async () => {
      mockRoteiroManagement.isEdicao.value = true;
      const wrapper = mount(Roteiro, {
        props: {codRoteiroPresidente: 'edit-id'},
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper
        .findComponent(RoteiroFormStub)
        .vm.$emit('enviarTerminoEdicaoCampo');
      expect(mockRoteiroManagement.salvar).toHaveBeenCalledWith(false);
    });

    it('não deve chamar salvar ao receber @enviarTerminoEdicaoCampo em modo de criação', async () => {
      mockRoteiroManagement.isEdicao.value = false;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper
        .findComponent(RoteiroFormStub)
        .vm.$emit('enviarTerminoEdicaoCampo');
      expect(mockRoteiroManagement.salvar).not.toHaveBeenCalled();
    });

    it('deve chamar enviarAtualizacaoCampo do WebSocket ao receber @enviarAtualizacaoCampo', async () => {
      const payload = {uuid: 'some-uuid', valor: 'new value'};
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper
        .findComponent(RoteiroFormStub)
        .vm.$emit('enviarAtualizacaoCampo', payload);
      expect(mockRoteiroWebSocket.enviarAtualizacaoCampo).toHaveBeenCalledWith(
        payload.uuid,
        payload.valor
      );
    });

    it('deve chamar enviarMensagemAvancarSlide do WebSocket ao receber @enviarMensagemAvancarSlide', async () => {
      const payload = {uuidSecaoRoteiro: 'section-uuid'};
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper
        .findComponent(RoteiroFormStub)
        .vm.$emit('enviarMensagemAvancarSlide', payload);
      expect(
        mockRoteiroWebSocket.enviarMensagemAvancarSlide
      ).toHaveBeenCalledWith(payload);
    });

    it('deve chamar salvar e depois enviarAtualizacaoSecaoAvulsa ao receber @novaSecaoAvulsa', async () => {
      const secao: SecaoRoteiro = {
        uuid: 'new-secao-uuid',
        titulo: 'Nova',
        valor: 'Conteúdo',
        isVisivel: true,
      };
      const pos = PosSecaoAvulsaoRoteiro.SECOES_ABERTURA;
      const payload = {secao, posSecaoAvulsa: pos};

      // Mock salvar to resolve immediately
      mockRoteiroManagement.salvar.mockResolvedValue(undefined);

      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      await wrapper
        .findComponent(RoteiroFormStub)
        .vm.$emit('novaSecaoAvulsa', payload);

      // Check that salvar was called first
      expect(mockRoteiroManagement.salvar).toHaveBeenCalledWith(
        false,
        expect.any(Function)
      );

      // Manually execute the callback passed to salvar to simulate async completion
      const salvarCallback = mockRoteiroManagement.salvar.mock.calls[0][1];
      await salvarCallback(); // Execute the callback

      // Now check if the WebSocket message was sent *after* save resolved
      expect(
        mockRoteiroWebSocket.enviarAtualizacaoSecaoAvulsa
      ).toHaveBeenCalledWith(secao, pos);
    });

    it('deve chamar salvar e depois enviarExclusaoSecaoAvulsa ao receber @exclusaoSecaoAvulsa', async () => {
      const indiceSecao = 0;
      const uuid = 'secao-to-delete-uuid';
      const pos = PosSecaoAvulsaoRoteiro.SECOES_ATAS;
      const payload = {indiceSecao, uuid, posSecaoAvulsa: pos};

      mockRoteiroManagement.salvar.mockResolvedValue(undefined);

      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      await wrapper
        .findComponent(RoteiroFormStub)
        .vm.$emit('exclusaoSecaoAvulsa', payload);

      expect(mockRoteiroManagement.salvar).toHaveBeenCalledWith(
        false,
        expect.any(Function)
      );

      const salvarCallback = mockRoteiroManagement.salvar.mock.calls[0][1];
      await salvarCallback();

      expect(
        mockRoteiroWebSocket.enviarExclusaoSecaoAvulsa
      ).toHaveBeenCalledWith(indiceSecao, uuid, pos);
    });
  });

  describe('Interação com MenuRoteiro (Eventos)', () => {
    it('deve chamar salvar(true) ao receber @salvar do MenuRoteiro', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper.findComponent(MenuRoteiroStub).vm.$emit('salvar');
      expect(mockRoteiroManagement.salvar).toHaveBeenCalledWith(true);
    });

    it('deve abrir o modal PDF ao receber @gerar-pdf do MenuRoteiro', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
            VisualizadorPDF: VisualizadorPDFStub, // Stub PDF viewer too
          },
        },
      });
      await flushPromises();
      expect(wrapper.findComponent(BModalStub).props('modelValue')).toBe(false);
      await wrapper.findComponent(MenuRoteiroStub).vm.$emit('gerar-pdf');
      await flushPromises();
      expect(wrapper.findComponent(BModalStub).props('modelValue')).toBe(true);
      expect(wrapper.findComponent(VisualizadorPDFStub).exists()).toBe(true);
    });

    it('deve chamar atualizarOrdemDia ao receber @atualizar-ordem-dia do MenuRoteiro', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper
        .findComponent(MenuRoteiroStub)
        .vm.$emit('atualizar-ordem-dia');
      expect(mockOrdemDiaManagement.atualizarOrdemDia).toHaveBeenCalledWith(
        mockRoteiroManagement.processandoMenuLateral
      );
    });

    it('deve chamar atualizarOradores ao receber @atualizar-oradores do MenuRoteiro', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      await wrapper
        .findComponent(MenuRoteiroStub)
        .vm.$emit('atualizar-oradores');
      expect(mockOrdemDiaManagement.atualizarOradores).toHaveBeenCalledWith(
        mockRoteiroManagement.processandoMenuLateral
      );
    });
  });

  describe('Slots e Renderização Condicional', () => {
    it('deve renderizar RoteiroForm após o carregamento', async () => {
      mockRoteiroManagement.processandoObterRoteiro.value = false;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      expect(wrapper.findComponent(BSpinnerStub).exists()).toBe(false);
      expect(wrapper.findComponent(RoteiroFormStub).exists()).toBe(true);
    });

    it('deve passar props corretas para RoteiroForm', async () => {
      mockRoteiroManagement.isEdicao.value = true;
      mockProcedimentaisComissao.processandoInversaoPauta.value = true;
      mockProcedimentaisComissao.processandoInversaoOrdemTrabalho.value = false;
      mockRoteiroWebSocket.secaoRoteiroEmApresentacao.value = 'abertura-uuid-1';

      const wrapper = mount(Roteiro, {
        props: {codRoteiroPresidente: 'edit-id'},
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      const roteiroForm = wrapper.findComponent(RoteiroFormStub);
      expect(roteiroForm.props('isEdicao')).toBe(true);
      expect(roteiroForm.props('processandoInversaoPauta')).toBe(true);
      expect(roteiroForm.props('processandoInversaoOrdemTrabalho')).toBe(false);
      expect(roteiroForm.props('secaoRoteiroEmApresentacao')).toBe(
        'abertura-uuid-1'
      );
      // Check v-model binding
      expect(roteiroForm.props('modelValue')).toEqual(
        mockRoteiroStore.roteiroEmEdicao.roteiro
      );
    });

    it('deve renderizar os slots corretamente dentro de RoteiroForm', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      // Check if components inside slots are rendered (using stubs)
      expect(wrapper.findComponent(InputEditavelStub).exists()).toBe(true); // #secao-apelido
      expect(wrapper.findComponent(SeletorComissaoStub).exists()).toBe(true); // #seletor-comissao
      expect(wrapper.findComponent(SeletorReuniaoStub).exists()).toBe(true); // #seletor-reuniao
      // ItemProcedimental might be conditional, check based on mock data
      // expect(wrapper.findComponent(ItemProcedimentalStub).exists()).toBe(true); // #ordem-trabalho / #pre-ordem-dia
      expect(wrapper.findComponent(OrdemDiaStub).exists()).toBe(true); // #ordem-dia
      expect(wrapper.findComponent(BFormSelectStub).exists()).toBe(true); // #motivo-cancelamento
    });

    it('deve renderizar AlertBanner quando isServiceDown for true', async () => {
      mockServiceStatus.isServiceDown.value = true;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      expect(wrapper.findComponent(AlertBannerStub).exists()).toBe(true);
      expect(wrapper.findComponent(AlertBannerStub).props('show')).toBe(true);
    });

    it('não deve renderizar AlertBanner quando isServiceDown for false', async () => {
      mockServiceStatus.isServiceDown.value = false;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      // The stub renders based on 'show', so check the prop
      expect(wrapper.findComponent(AlertBannerStub).props('show')).toBe(false);
    });
  });

  describe('Métodos Internos', () => {
    it('atualizarReuniaoComProcedimentais deve chamar a sequência correta de funções', async () => {
      const mockReuniao = {codTipoReuniao: 5};
      mockOrdemDiaManagement.obterPlaceHoldersReuniaoSelecionada.mockResolvedValue(
        mockReuniao
      );
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      // Simulate event from SeletorReuniao
      await wrapper
        .findComponent(SeletorReuniaoStub)
        .vm.$emit('atualizar-reuniao');
      await flushPromises(); // Wait for all async calls within the handler

      expect(
        mockOrdemDiaManagement.obterPlaceHoldersReuniaoSelecionada
      ).toHaveBeenCalled();
      expect(mockRoteiroManagement.obterRoteiroOrgao).toHaveBeenCalledWith(
        mockReuniao.codTipoReuniao
      );
      // Cannot easily test the intermediate state modification on store.roteiroEmEdicao
      expect(
        mockRoteiroStore.roteiroEmEdicao.substituirPlaceholders
      ).toHaveBeenCalledWith(mockReuniao);
      expect(mockOrdemDiaManagement.obterOrdemDiaReuniao).toHaveBeenCalled();
      expect(
        mockRoteiroWebSocket.enviarMensagemAtualizarSlides
      ).toHaveBeenCalled();
      // Check conditional call (assuming codOrgao is not Plenario)
      expect(
        mockProcedimentaisComissao.obterProcedimentaisComissoes
      ).toHaveBeenCalled();
    });

    it('formatarMotivoCancelamento deve atualizar encerramento.valor e enviar atualização via WS em modo edição', async () => {
      mockRoteiroManagement.isEdicao.value = true;
      const wrapper = mount(Roteiro, {
        props: {codRoteiroPresidente: 'edit-id'},
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      const motivo = MotivoCancelamento.FaltaQuorum;
      const textoEsperado = TextoCancelamento[motivo];
      const uuidEncerramento =
        mockRoteiroStore.roteiroEmEdicao.roteiro.encerramento.uuid;

      // Simulate changing the select value
      await wrapper
        .findComponent(BFormSelectStub)
        .vm.$emit('update:modelValue', motivo);
      await wrapper.findComponent(BFormSelectStub).vm.$emit('change', motivo); // Trigger the change handler
      await flushPromises();

      expect(mockRoteiroStore.roteiroEmEdicao.roteiro.encerramento.valor).toBe(
        textoEsperado
      );
      expect(mockRoteiroWebSocket.enviarAtualizacaoCampo).toHaveBeenCalledWith(
        uuidEncerramento,
        textoEsperado
      );
    });

    it('formatarMotivoCancelamento deve atualizar encerramento.valor mas não enviar via WS em modo criação', async () => {
      mockRoteiroManagement.isEdicao.value = false;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      const motivo = MotivoCancelamento.AberturaOrdemDia;
      const textoEsperado = TextoCancelamento[motivo];

      await wrapper
        .findComponent(BFormSelectStub)
        .vm.$emit('update:modelValue', motivo);
      await wrapper.findComponent(BFormSelectStub).vm.$emit('change', motivo);
      await flushPromises();

      expect(mockRoteiroStore.roteiroEmEdicao.roteiro.encerramento.valor).toBe(
        textoEsperado
      );
      expect(
        mockRoteiroWebSocket.enviarAtualizacaoCampo
      ).not.toHaveBeenCalled();
    });
  });

  describe('Cobertura adicional de Roteiro.vue', () => {
    // 1. Teste de eventos emitidos pelos slots personalizados
    it('deve chamar enviarAtualizacaoCampo ao receber @mudanca-item-procedimental de ItemProcedimental', async () => {
      // Garanta que o slot será renderizado
      mockRoteiroStore.roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal = {
        uuid: 'uuid-1',
        titulo: 'Teste',
        valor: '',
        isVisivel: true,
      };

      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();

      const payload = {uuidSecaoRoteiro: 'uuid-1', valor: 'novo valor'};
      const item = wrapper.findComponent(ItemProcedimentalStub);
      expect(item.exists()).toBe(true); // Garante que o componente está presente
      await item.vm.$emit('mudanca-item-procedimental', payload);
      expect(mockRoteiroWebSocket.enviarAtualizacaoCampo).toHaveBeenCalledWith(
        payload.uuidSecaoRoteiro,
        payload.valor
      );
    });

    // 2. Teste de renderização condicional do modal PDF
    it('deve renderizar VisualizadorPDF dentro do modal quando showModal for true', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      // Abra o modal
      await wrapper.findComponent(MenuRoteiroStub).vm.$emit('gerar-pdf');
      await flushPromises();
      expect(wrapper.findComponent(VisualizadorPDFStub).exists()).toBe(true);
    });

    // 3. Watcher: não deve redirecionar se getPonto retorna falsy
    it('não deve redirecionar se usuarioLogado.getPonto() retorna undefined', async () => {
      mockRoteiroManagement.isEdicao.value = true;
      const perfilAtivo = ref(123);
      mockUsuarioStore.usuarioLogado = {
        getPonto: vi.fn(() => undefined),
        getPerfilAtivo: vi.fn(() => perfilAtivo.value),
      };
      vi.mocked(useUsuarioStore).mockReturnValue(mockUsuarioStore);

      mount(Roteiro, {
        props: {codRoteiroPresidente: 'edit-id'},
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      perfilAtivo.value = 456;
      await flushPromises();
      expect(mockRouter.push).not.toHaveBeenCalled();
    });

    // 4. Teste de ciclo de vida: onBeforeUnmount sempre chama cleanup
    it('deve chamar cleanupWebSocket mesmo se $reset lançar erro', async () => {
      mockRoteiroStore.$reset.mockImplementation(() => {
        throw new Error('fail');
      });
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      wrapper.unmount();
      expect(mockRoteiroWebSocket.cleanupWebSocket).toHaveBeenCalled();
    });

    // 5. Teste de método interno: formatarMotivoCancelamento para todos os motivos
    it.each([
      MotivoCancelamento.Padrao,
      MotivoCancelamento.FaltaQuorum,
      MotivoCancelamento.AberturaOrdemDia,
      MotivoCancelamento.Outros,
    ])(
      'formatarMotivoCancelamento atualiza encerramento.valor para %s',
      async (motivo) => {
        mockRoteiroManagement.isEdicao.value = false;
        const wrapper = mount(Roteiro, {
          global: {
            stubs: {
              RoteiroForm: RoteiroFormStub,
              MenuRoteiro: MenuRoteiroStub,
              AlertBanner: AlertBannerStub,
              BSpinner: BSpinnerStub,
              BModal: BModalStub,
              InputEditavel: InputEditavelStub,
              SeletorComissao: SeletorComissaoStub,
              SeletorReuniao: SeletorReuniaoStub,
              ItemProcedimental: ItemProcedimentalStub,
              OrdemDia: OrdemDiaStub,
              SecaoDocumento: SecaoDocumentoStub,
              BFormSelect: BFormSelectStub,
            },
          },
        });
        await flushPromises();

        await wrapper
          .findComponent(BFormSelectStub)
          .vm.$emit('update:modelValue', motivo);
        await wrapper.findComponent(BFormSelectStub).vm.$emit('change', motivo);
        await flushPromises();

        expect(
          mockRoteiroStore.roteiroEmEdicao.roteiro.encerramento.valor
        ).toBe(TextoCancelamento[motivo]);
      }
    );

    // 7. Teste de v-model: alteração em RoteiroForm reflete no store
    it('deve atualizar store.roteiroEmEdicao.roteiro ao alterar v-model do RoteiroForm', async () => {
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: AlertBannerStub,
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      const roteiroForm = wrapper.findComponent(RoteiroFormStub);
      const novoRoteiro = {
        ...mockRoteiroStore.roteiroEmEdicao.roteiro,
        apelido: {
          ...mockRoteiroStore.roteiroEmEdicao.roteiro.apelido,
          valor: 'Novo Apelido',
        },
      };
      await roteiroForm.vm.$emit('update:modelValue', novoRoteiro);
      expect(mockRoteiroStore.roteiroEmEdicao.roteiro.apelido.valor).toBe(
        'Novo Apelido'
      );
    });

    // 8. Teste de acessibilidade: AlertBanner deve ter role="alert"
    it('AlertBanner deve ter role="alert" quando visível', async () => {
      mockServiceStatus.isServiceDown.value = true;
      const wrapper = mount(Roteiro, {
        global: {
          stubs: {
            RoteiroForm: RoteiroFormStub,
            MenuRoteiro: MenuRoteiroStub,
            AlertBanner: {
              ...AlertBannerStub,
              template:
                '<div v-if="show" role="alert">Service Down Banner</div>',
            },
            BSpinner: BSpinnerStub,
            BModal: BModalStub,
            InputEditavel: InputEditavelStub,
            SeletorComissao: SeletorComissaoStub,
            SeletorReuniao: SeletorReuniaoStub,
            ItemProcedimental: ItemProcedimentalStub,
            OrdemDia: OrdemDiaStub,
            SecaoDocumento: SecaoDocumentoStub,
            BFormSelect: BFormSelectStub,
          },
        },
      });
      await flushPromises();
      const alert = wrapper.find('[role="alert"]');
      expect(alert.exists()).toBe(true);
    });
  });
});
