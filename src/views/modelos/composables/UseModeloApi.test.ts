// import {describe, it, expect, vi, beforeEach} from 'vitest';
// import {ref} from 'vue';
// import {useModeloApi} from './UseModeloApi';
// import axios from '@/plugins/axios';
// import {useCustomToast} from '@/utils/messageToast';
// import {RoteiroProposicaoInicial} from '@/views/ordemDia/types/Proposicao';

// vi.mock('@/plugins/axios', () => ({
//   default: {
//     get: vi.fn(),
//     post: vi.fn(),
//   },
//   tratarErroPadrao: vi.fn((e) => e.message || 'Error'),
// }));

// vi.mock('@/utils/messageToast', () => ({
//   useCustomToast: vi.fn(() => ({
//     showError: vi.fn(),
//     showSuccess: vi.fn(),
//   })),
// }));

// vi.mock('@/models/usuario/services/UseUsuarioStore', () => ({
//   useUsuarioStore: vi.fn(() => ({
//     usuarioLogado: {
//       value: {
//         getPerfilAtivo: (): number => 1,
//       },
//     },
//   })),
//   storeToRefs: vi.fn((store) => ({
//     usuarioLogado: {
//       value: store.usuarioLogado.value,
//     },
//   })),
// }));

// describe('useModeloApi', () => {
//   const roteiroProposicao = ref({...RoteiroProposicaoInicial});
//   const tipoProposicaoSelecionada = ref({
//     value: 'TEST_TYPE',
//     text: 'Test Type',
//   });
//   const processando = ref(false);
//   const mockToast = {
//     showError: vi.fn(),
//     showSuccess: vi.fn(),
//   };

//   beforeEach(() => {
//     vi.clearAllMocks();
//     (useCustomToast as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
//       mockToast
//     );
//     processando.value = false;
//   });

//   it('obterModeloRoteiro fetches data from API and updates roteiroProposicao', async () => {
//     const mockData = {
//       uuid: 'test-uuid',
//       isVisivel: true,
//       titulo: 'Test Model',
//     };

//     (axios.get as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
//       data: mockData,
//     });

//     const {obterModeloRoteiro} = useModeloApi(
//       roteiroProposicao,
//       tipoProposicaoSelecionada,
//       processando
//     );

//     expect(processando.value).toBe(false);
//     await obterModeloRoteiro();

//     expect(axios.get).toHaveBeenCalledWith(
//       expect.stringMatching(/\/v1\/modelo\/orgao\/1\/tipoProposicao\/TEST_TYPE/)
//     );
//     expect(roteiroProposicao.value).toEqual(mockData);
//     expect(processando.value).toBe(false);
//   });

//   it('obterModeloRoteiro handles API errors', async () => {
//     const errorMessage = 'API Error';
//     (axios.get as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
//       new Error(errorMessage)
//     );

//     const {obterModeloRoteiro} = useModeloApi(
//       roteiroProposicao,
//       tipoProposicaoSelecionada,
//       processando
//     );

//     await obterModeloRoteiro();

//     expect(mockToast.showError).toHaveBeenCalled();
//     expect(processando.value).toBe(false);
//   });

//   it('salvarModelo sends data to API', async () => {
//     (axios.post as ReturnType<typeof vi.fn>).mockResolvedValueOnce({});

//     const {salvarModelo} = useModeloApi(
//       roteiroProposicao,
//       tipoProposicaoSelecionada,
//       processando
//     );

//     await salvarModelo();

//     expect(axios.post).toHaveBeenCalledWith(
//       expect.stringMatching(
//         /\/v1\/modelo\/orgao\/1\/tipoProposicao\/TEST_TYPE/
//       ),
//       roteiroProposicao.value
//     );
//     expect(mockToast.showSuccess).toHaveBeenCalled();
//     expect(processando.value).toBe(false);
//   });

//   it('salvarModelo shows error when tipoProposicaoSelecionada is null', async () => {
//     tipoProposicaoSelecionada.value = null;

//     const {salvarModelo} = useModeloApi(
//       roteiroProposicao,
//       tipoProposicaoSelecionada,
//       processando
//     );

//     await salvarModelo();

//     expect(mockToast.showError).toHaveBeenCalledWith(
//       expect.stringContaining('Selecione um tipo')
//     );
//     expect(axios.post).not.toHaveBeenCalled();
//   });

//   it('salvarModelo handles API errors', async () => {
//     const errorMessage = 'API Error';
//     (axios.post as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
//       new Error(errorMessage)
//     );

//     tipoProposicaoSelecionada.value = {value: 'TEST_TYPE', text: 'Test Type'};

//     const {salvarModelo} = useModeloApi(
//       roteiroProposicao,
//       tipoProposicaoSelecionada,
//       processando
//     );

//     await salvarModelo();

//     expect(mockToast.showError).toHaveBeenCalled();
//     expect(processando.value).toBe(false);
//   });
// });
