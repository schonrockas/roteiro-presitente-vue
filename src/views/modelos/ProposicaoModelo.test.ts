// import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
// import {mount} from '@vue/test-utils';
// import ProposicaoModelo from './ProposicaoModelo.vue';
// import TipoModeloManager from './components/TipoProposicaoManager.vue';
// import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
// import RoteiroProposicaoForm from '@/views/ordemDia/RoteiroProposicaoForm.vue';

// // Mock the composable
// vi.mock('../composables/UseModeloApi', () => ({
//   useModeloApi: vi.fn(() => ({
//     obterModeloRoteiro: vi.fn().mockResolvedValue(undefined),
//     salvarModelo: vi.fn().mockResolvedValue(undefined),
//   })),
// }));

// // Mock child components to simplify testing
// vi.mock('../components/TipoProposicaoManager.vue', () => ({
//   default: {
//     name: 'TipoModeloManager',
//     template: '<div data-testid="tipo-modelo-manager"></div>',
//     props: ['modelValue', 'perfilAtivo'],
//   },
// }));

// vi.mock('../components/PlaceholdersInfo.vue', () => ({
//   default: {
//     name: 'PlaceholdersInfo',
//     template: '<div data-testid="placeholders-info"></div>',
//     props: ['placeholders'],
//   },
// }));

// vi.mock('@/views/ordemDia/RoteiroProposicaoForm.vue', () => ({
//   default: {
//     name: 'RoteiroProposicaoForm',
//     template:
//       '<div data-testid="roteiro-proposicao-form"><slot name="procedimental-retirada-pauta"></slot></div>',
//     props: ['modelValue', 'enableEditTitulo', 'isModelo'],
//   },
// }));

// describe('ProposicaoModelo', () => {
//   let wrapper: ReturnType<typeof mount>;
//   const mockRoteiroProposicao = {
//     isVisivel: true,
//     uuid: 'test-uuid',
//     titulo: 'Test Roteiro',
//     ementa: {uuid: 'ementa-uuid', valor: '', isVisivel: true, titulo: 'Ementa'},
//     // Add other required properties here...
//     roteirosProcedimentais: {},
//   };

//   const createComponent = (props = {}) => {
//     return mount(ProposicaoModelo, {
//       props: {
//         modelValue: mockRoteiroProposicao,
//         'onUpdate:modelValue': (val) => wrapper.setProps({modelValue: val}),
//         ...props,
//       },
//       global: {
//         plugins: [
//           createTestingPinia({
//             createSpy: vi.fn,
//             initialState: {
//               usuarioStore: {
//                 usuarioLogado: {
//                   getPerfilAtivo: () => 1,
//                   getPerfilAtivoLabel: () => 'Admin',
//                 },
//               },
//             },
//           }),
//         ],
//         stubs: {
//           BSpinner: true,
//           CustomProcedimentais: true,
//         },
//       },
//     });
//   };

//   beforeEach(() => {
//     // Reset all mocks before each test
//     vi.clearAllMocks();
//     wrapper = createComponent();
//   });

//   afterEach(() => {
//     wrapper.unmount();
//   });

//   it('renders the component correctly', () => {
//     expect(wrapper.exists()).toBe(true);
//     expect(wrapper.findComponent(TipoModeloManager).exists()).toBe(true);
//   });

//   it('passes the correct props to TipoModeloManager', () => {
//     const tipoModeloManager = wrapper.findComponent(TipoModeloManager);
//     expect(tipoModeloManager.props('perfilAtivo')).toBe(1);
//   });

//   it('shows spinner when processing is true', async () => {
//     await wrapper.setData({processando: true});
//     expect(wrapper.find('.b-spinner-stub').exists()).toBe(true);
//     expect(wrapper.findComponent(RoteiroProposicaoForm).exists()).toBe(false);
//   });

//   it('shows RoteiroProposicaoForm when roteiroProposicao is visible and not processing', async () => {
//     await wrapper.setData({processando: false});
//     expect(wrapper.find('.b-spinner-stub').exists()).toBe(false);
//     expect(wrapper.findComponent(RoteiroProposicaoForm).exists()).toBe(true);
//     expect(wrapper.findComponent(PlaceholdersInfo).exists()).toBe(true);
//   });

//   it('hides RoteiroProposicaoForm when roteiroProposicao is not visible', async () => {
//     const notVisibleRoteiro = {...mockRoteiroProposicao, isVisivel: false};
//     await wrapper.setProps({modelValue: notVisibleRoteiro});
//     expect(wrapper.findComponent(RoteiroProposicaoForm).exists()).toBe(false);
//   });

//   it('emits resetModelo event when handleResetModelo is called', async () => {
//     await wrapper.vm.handleResetModelo();
//     expect(wrapper.emitted('resetModelo')).toBeTruthy();
//     expect(wrapper.emitted('resetModelo')).toHaveLength(1);
//   });

//   it('calls obterModeloRoteiro when modelo-selected event is triggered', async () => {
//     const mockObterModeloRoteiro = vi.fn();
//     wrapper.vm.obterModeloRoteiro = mockObterModeloRoteiro;

//     const tipoModeloManager = wrapper.findComponent(TipoModeloManager);
//     await tipoModeloManager.vm.$emit('modelo-selected');

//     expect(mockObterModeloRoteiro).toHaveBeenCalledTimes(1);
//   });

//   it('calls handleResetModelo when reset-modelo event is triggered', async () => {
//     const mockHandleResetModelo = vi.fn();
//     wrapper.vm.handleResetModelo = mockHandleResetModelo;

//     const tipoModeloManager = wrapper.findComponent(TipoModeloManager);
//     await tipoModeloManager.vm.$emit('reset-modelo');

//     expect(mockHandleResetModelo).toHaveBeenCalledTimes(1);
//   });

//   it('exposes salvarModelo method', () => {
//     expect(wrapper.vm.salvarModelo).toBeDefined();
//   });

//   it('passes the correct props to RoteiroProposicaoForm', async () => {
//     const roteiroForm = wrapper.findComponent(RoteiroProposicaoForm);
//     expect(roteiroForm.props('enableEditTitulo')).toBe(true);
//     expect(roteiroForm.props('isModelo')).toBe(true);
//     expect(roteiroForm.props('modelValue')).toEqual(mockRoteiroProposicao);
//   });

//   it('renders CustomProcedimentais in the correct slots', async () => {
//     // Find slot content
//     const roteiroForm = wrapper.findComponent(RoteiroProposicaoForm);
//     expect(roteiroForm.findAll('.custom-procedimentais-stub').length).toBe(0);

//     // We need to use a different approach since the slots are rendered through the mocked component
//     const html = wrapper.html();
//     expect(html).toContain('procedimental-retirada-pauta');
//   });
// });
