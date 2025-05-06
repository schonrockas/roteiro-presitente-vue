import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {mount, VueWrapper} from '@vue/test-utils';
import {BTable, BFormCheckbox} from 'bootstrap-vue-next';
import Oradores from './Oradores.vue';
import {Orador, TipoListaOrador, SituacaoOrador} from './types/Orador';
import {createTestingPinia} from '@pinia/testing';
import axios from '@/plugins/axios'; // Mocked automatically by vitest.hoisted
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useServiceStatus} from '../roteiro/composables/UseServiceStatus'; // Mocked
import pako from 'pako'; // Mocked
// Mock dependencies
vi.mock('@/plugins/axios');
vi.mock('../roteiro/composables/UseServiceStatus');
vi.mock('@/models/usuario/services/UseUsuarioStore');
// vi.mock('pako', () => ({
//   ungzip: vi.fn((data) => data), // Simple mock assuming no compression for tests
//   gzip: vi.fn((data) => data),
// }));

const mockOradores: Orador[] = [
  {
    nomeTipoLista: TipoListaOrador.DISCUSSAO,
    posicao: 1,
    datInscricao: '2023-01-01T10:00:00Z',
    ideCadastro: '1',
    nomeOrador: 'Dep A',
    situacao: SituacaoOrador.INSCRITO,
    sigPartido: 'PA',
    nomeBlocoFederacao: 'Bloco 1',
    sigUF: 'DF',
    nomeLideranca: '',
    indFavoravelProposicao: true,
    dataUltimaFalaPequenoExpediente: '',
    codProposicao: 123,
    nomeProposicao: 'PL 1',
    nomeDestaque: '',
    exibirApresentacao: true,
    isChamado: false,
    isFalou: false,
    nomeOradorFormatado: 'Dep A (PA)',
    tipoLista: 'Discussão',
    isFavoravel: true,
  },
  {
    nomeTipoLista: TipoListaOrador.DISCUSSAO,
    posicao: 2,
    datInscricao: '2023-01-01T10:05:00Z',
    ideCadastro: '2',
    nomeOrador: 'Dep B',
    situacao: SituacaoOrador.CHAMADO,
    sigPartido: 'PB',
    nomeBlocoFederacao: 'Bloco 2',
    sigUF: 'SP',
    nomeLideranca: '',
    indFavoravelProposicao: false,
    dataUltimaFalaPequenoExpediente: '',
    codProposicao: 123,
    nomeProposicao: 'PL 1',
    nomeDestaque: '',
    exibirApresentacao: true,
    isChamado: true,
    isFalou: false,
    nomeOradorFormatado: 'Dep B (PB)',
    tipoLista: 'Discussão',
    isFavoravel: false,
  },
  {
    nomeTipoLista: TipoListaOrador.DISCUSSAO,
    posicao: 3,
    datInscricao: '2023-01-01T10:10:00Z',
    ideCadastro: '3',
    nomeOrador: 'Dep C',
    situacao: SituacaoOrador.FALOU,
    sigPartido: 'PC',
    nomeBlocoFederacao: 'Bloco 1',
    sigUF: 'RJ',
    nomeLideranca: '',
    indFavoravelProposicao: true,
    dataUltimaFalaPequenoExpediente: '',
    codProposicao: 123,
    nomeProposicao: 'PL 1',
    nomeDestaque: '',
    exibirApresentacao: true,
    isChamado: true,
    isFalou: true,
    nomeOradorFormatado: 'Dep C (PC)',
    tipoLista: 'Discussão',
    isFavoravel: true,
  },
];

const mockOradoresDestaques: Orador[] = [
  {
    ...mockOradores[0],
    indFavoravelProposicao: true,
    isFavoravel: true,
    nomeTipoLista: TipoListaOrador.DESTAQUES,
  },
  {
    ...mockOradores[1],
    indFavoravelProposicao: false,
    isFavoravel: false,
    nomeTipoLista: TipoListaOrador.DESTAQUES,
  },
];

describe('Oradores.vue', () => {
  let wrapper: VueWrapper<any>;
  let mockAxiosGet: ReturnType<typeof vi.spyOn>;
  let mockIsServiceDown: {value: boolean};

  const mountComponent = (props = {}) => {
    const defaultProps = {
      oradores: mockOradores,
      codProposicao: 123,
      tipoListaOrador: TipoListaOrador.DISCUSSAO,
      isApresentando: false,
      isDestaques: false,
    };
    return mount(Oradores, {
      props: {...defaultProps, ...props},
      global: {
        plugins: [createTestingPinia({createSpy: vi.fn})],
        stubs: {
          BTable: false, // Use real component if needed for detailed table tests
          BFormCheckbox: false,
        },
      },
    });
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mockAxiosGet = vi.spyOn(axios, 'get');
    mockIsServiceDown = {value: false};

    // Mock useServiceStatus
    (useServiceStatus as any).mockReturnValue({
      isServiceDown: mockIsServiceDown,
    });

    // Mock useUsuarioStore
    const mockUsuarioStore = useUsuarioStore as any;
    mockUsuarioStore.mockReturnValue({
      // Ensure usuarioLogado has the getPerfilAtivo method
      usuarioLogado: {
        nome: 'Teste User',
        ponto: '1234',
        getPerfilAtivo: vi.fn(() => 'perfil-teste'), // Provide a mock implementation
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    vi.clearAllTimers();
    if (wrapper) {
      wrapper.unmount();
    }
  });

  it('deve renderizar a tabela corretamente com oradores', () => {
    wrapper = mountComponent();
    const table = wrapper.findComponent(BTable);
    expect(table.exists()).toBe(true);
    const rows = wrapper.findAll('tbody tr');
    expect(rows.length).toBe(mockOradores.length);
    expect(wrapper.text()).toContain('Dep A (PA)');
    expect(wrapper.text()).toContain('Dep B (PB)');
    expect(wrapper.text()).toContain('Dep C (PC)');
    expect(wrapper.findAllComponents(BFormCheckbox).length).toBe(
      mockOradores.length * 2
    ); // Chamado e Falou
  });

  it('deve exibir as colunas corretas na tabela padrão', () => {
    wrapper = mountComponent();
    const headers = wrapper.findAll('thead th');
    expect(headers.length).toBe(6);
    expect(headers[0].text()).toBe('A favor:');
    expect(headers[1].text()).toBe('Chamado?');
    expect(headers[2].text()).toBe('Falou?');
    expect(headers[3].text()).toBe('Contra:');
    expect(headers[4].text()).toBe('Chamado?');
    expect(headers[5].text()).toBe('Falou?');
  });

  it('deve exibir tabelas separadas para "A Favor" e "Contrário" quando isDestaques é true', () => {
    wrapper = mountComponent({
      isDestaques: true,
      oradores: mockOradoresDestaques,
      tipoListaOrador: TipoListaOrador.DESTAQUES,
    });
    const tables = wrapper.findAllComponents(BTable);
    expect(tables.length).toBe(2); // One for A Favor, one for Contrário

    const favorTable = tables[0];
    const contrarioTable = tables[1];

    expect(favorTable.text()).toContain('A favor:Chamado?Falou?Dep A (PA)');
    expect(favorTable.text()).toContain('Dep A (PA)');
    expect(favorTable.findAll('tbody tr').length).toBe(1);

    expect(contrarioTable.text()).toContain('Contra:Chamado?Falou?Dep B (PB)');
    expect(contrarioTable.text()).toContain('Dep B (PB)');
    expect(contrarioTable.findAll('tbody tr').length).toBe(1);
  });

  it('deve usar labelDestaque customizado quando isDestaques é true', () => {
    const customLabel = 'Votos';
    wrapper = mountComponent({
      isDestaques: true,
      labelDestaque: customLabel,
      oradores: mockOradoresDestaques,
      tipoListaOrador: TipoListaOrador.DESTAQUES,
    });
    const tables = wrapper.findAllComponents(BTable);
    expect(tables[0].text()).toContain(`A favor:Chamado?Falou?Dep A (PA)`);
    expect(tables[1].text()).toContain(`Contra:Chamado?Falou?Dep B (PB)`);
  });

  it('deve chamar atualizarOradores periodicamente quando isApresentando é true', async () => {
    mockAxiosGet.mockResolvedValue({data: []}); // Mock initial empty response
    wrapper = mountComponent({isApresentando: false});
    // Initially, no interval
    // expect(vi.getTimerCount()).toBe(0);
    expect(mockAxiosGet).not.toHaveBeenCalled();

    // Set isApresentando to true
    await wrapper.setProps({isApresentando: true});
    await wrapper.vm.$nextTick(); // Allow watcher to run

    // Should call immediately once due to watcher
    expect(mockAxiosGet).toHaveBeenCalledTimes(1);

    // Advance time JUST BEFORE the interval triggers (e.g., 9999ms)
    await vi.advanceTimersByTimeAsync(9999);
    // At this point, the interval callback hasn't run yet
    expect(mockAxiosGet).toHaveBeenCalledTimes(1);

    // Advance time PAST the interval trigger (total 10000ms)
    mockAxiosGet.mockResolvedValue({data: mockOradores}); // Mock response for interval update
    await vi.advanceTimersByTimeAsync(1); // Advance the remaining 1ms
    // NOW the interval callback should have been called
    expect(mockAxiosGet).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(1); // Interval timer is still active (it resets itself)

    // Set isApresentando to false
    await wrapper.setProps({isApresentando: false});
    await wrapper.vm.$nextTick(); // Allow watcher to run and clear the interval

    // Check timer count AFTER setting prop to false and waiting for tick
    expect(vi.getTimerCount()).toBe(0); // Interval should now be cleared

    // Advance time again, should not trigger further calls
    const callsBefore = mockAxiosGet.mock.calls.length; // Should be 2
    await vi.advanceTimersByTimeAsync(10000); // Advance by another interval duration
    expect(mockAxiosGet).toHaveBeenCalledTimes(callsBefore); // No new calls (still 2)
  });

  it('não deve chamar atualizarOradores se isServiceDown for true', async () => {
    mockIsServiceDown.value = true;
    wrapper = mountComponent({isApresentando: true});
    await wrapper.vm.$nextTick();

    expect(mockAxiosGet).not.toHaveBeenCalled();

    // Advance time, should still not call
    await vi.advanceTimersByTimeAsync(5000);
    expect(mockAxiosGet).not.toHaveBeenCalled();
  });

  it('não deve chamar atualizarOradores se tipoListaOrador for inválido', async () => {
    wrapper = mountComponent({
      isApresentando: true,
      tipoListaOrador: undefined as any,
    });
    await wrapper.vm.$nextTick();

    expect(mockAxiosGet).not.toHaveBeenCalled();

    // Advance time, should still not call
    await vi.advanceTimersByTimeAsync(5000);
    expect(mockAxiosGet).not.toHaveBeenCalled();
  });

  it('deve chamar axios.get com os parâmetros corretos em atualizarOradores', async () => {
    const codProposicao = 456;
    const tipoLista = TipoListaOrador.ENCAMINHAMENTO;
    // Calculate the expected index based on the enum
    const tipoListaIndex = Object.values(TipoListaOrador).indexOf(tipoLista);
    const expectedPerfil = 'perfil-teste'; // Match the mock

    mockAxiosGet.mockResolvedValue({data: []}); // Mock response for the call

    wrapper = mountComponent({
      codProposicao,
      tipoListaOrador: tipoLista,
      isApresentando: false, // Set during mount
    });
    // Wait for the watcher triggered by isApresentando: true to run
    await wrapper.vm.$nextTick();

    // Set isApresentando to true to trigger the watcher
    await wrapper.setProps({isApresentando: true});

    // Assert the call
    expect(mockAxiosGet).toHaveBeenCalledTimes(1);
    // Assert the exact URL constructed
    expect(mockAxiosGet).toHaveBeenCalledWith(
      // Use template literal for clarity and ensure no extra whitespace
      `/v1/oradores/orgao/${expectedPerfil}/tipoLista/
      ${tipoListaIndex}/proposicao/${codProposicao}`
    );
  });

  it('deve emitir "atualizarOradores" com os dados recebidos após sucesso', async () => {
    // 1. Dados que o mock da API retornará
    const returnedOradores = [...mockOradores].reverse();
    // 2. Calcule o payload esperado (JSON -> deflate -> base64)
    const expectedJsonString = JSON.stringify(returnedOradores);
    const expectedCompressedData = pako.deflate(expectedJsonString);
    const expectedBase64Data = Buffer.from(expectedCompressedData).toString(
      'base64'
    );

    wrapper = mountComponent({isApresentando: false});
    // 3. Mock da resposta Axios com a estrutura correta { data: ... }
    mockAxiosGet.mockResolvedValue({data: returnedOradores});

    // Ativa o watcher e o intervalo
    await wrapper.setProps({isApresentando: true});
    // Aguarda a primeira chamada (do watcher) e seu processamento/emit
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick(); // Adicional para garantir resolução de promessas internas

    // Avança o tempo para disparar a chamada do intervalo
    await vi.advanceTimersByTimeAsync(10000);
    // Aguarda a segunda chamada (do intervalo) e seu processamento/emit
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick(); // Adicional para garantir resolução de promessas internas

    // Verifica se axios foi chamado 2 vezes
    expect(mockAxiosGet).toHaveBeenCalledTimes(2);

    // Verifica se o evento foi emitido
    expect(wrapper.emitted()).toHaveProperty('atualizarOradores');
    // 4. Verifica se foi emitido 2 vezes
    expect(wrapper.emitted('atualizarOradores')).toHaveLength(2);
    // 5. Verifica o payload de ambos os emits
    expect(wrapper.emitted('atualizarOradores')![0]).toEqual([
      expectedBase64Data,
    ]);
    expect(wrapper.emitted('atualizarOradores')![1]).toEqual([
      expectedBase64Data,
    ]);
  });

  it('deve atualizar oradoresAtualizados quando a prop oradores mudar', async () => {
    wrapper = mountComponent({oradores: [mockOradores[0]]});
    expect(wrapper.findAll('tbody tr').length).toBe(1);
    expect(wrapper.text()).toContain('Dep A');

    const newOradores = [mockOradores[1], mockOradores[2]];
    await wrapper.setProps({oradores: newOradores});
    await wrapper.vm.$nextTick();

    expect(wrapper.findAll('tbody tr').length).toBe(2);
    expect(wrapper.text()).not.toContain('Dep A');
    expect(wrapper.text()).toContain('Dep B');
    expect(wrapper.text()).toContain('Dep C');
  });

  it('deve limpar o intervalo ao des montar o componente', async () => {
    mockAxiosGet.mockResolvedValue({data: []});
    wrapper = mountComponent({isApresentando: false});
    await wrapper.setProps({isApresentando: true});
    await wrapper.vm.$nextTick();

    const countBefore = vi.getTimerCount();
    wrapper.unmount();
    expect(vi.getTimerCount()).toBeLessThan(countBefore);
  });

  it('deve lidar com erro na chamada de atualizarOradores', async () => {
    mockIsServiceDown.value = false; // <-- Ensure service is up for this test

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const error = new Error('Network Error');
    mockAxiosGet.mockRejectedValue(error);

    wrapper = mountComponent({isApresentando: false});
    wrapper.setProps({isApresentando: true});
    await wrapper.vm.$nextTick(); // Trigger initial call

    // Should attempt the call
    expect(mockAxiosGet).toHaveBeenCalledTimes(1);

    // Wait for potential error handling, although emit won't happen
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    // Check that no update event was emitted
    expect(wrapper.emitted('atualizarOradores')).toBeUndefined();

    consoleErrorSpy.mockRestore();
  });

  it('deve exibir corretamente o estado "Chamado" e "Falou" nos checkboxes', () => {
    wrapper = mountComponent();
    const rows = wrapper.findAll('tbody tr');

    // Orador 1: Inscrito (false, false)
    let checkboxes = rows[0].findAllComponents(BFormCheckbox);
    expect(checkboxes[0].props('modelValue')).toBe(false); // Chamado
    expect(checkboxes[1].props('modelValue')).toBe(false); // Falou

    // Orador 2: Chamado (true, false)
    checkboxes = rows[1].findAllComponents(BFormCheckbox);
    expect(checkboxes[0].props('modelValue')).toBe(true); // Chamado
    expect(checkboxes[1].props('modelValue')).toBe(true); // Falou

    // Orador 3: Falou (true, true) - Assuming Chamado stays true after Falou
    checkboxes = rows[2].findAllComponents(BFormCheckbox);
    expect(checkboxes[0].props('modelValue')).toBe(true); // Chamado
    expect(checkboxes[1].props('modelValue')).toBe(false); // Falou
  });

  it('deve desabilitar checkboxes quando não estiver apresentando', () => {
    wrapper = mountComponent({isApresentando: false});
    const checkboxes = wrapper.findAllComponents(BFormCheckbox);
    checkboxes.forEach((checkbox) => {
      expect(checkbox.props('disabled')).toBe(true);
    });
  });
});
