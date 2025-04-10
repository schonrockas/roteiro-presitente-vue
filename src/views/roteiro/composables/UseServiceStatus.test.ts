import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {useServiceStatus} from './UseServiceStatus';
import axios from 'axios';
import {nextTick} from 'vue';

// Mock axios and isUnauthorized
vi.mock('axios');
vi.mock('@/plugins/axios', () => ({
  isUnauthorized: vi.fn(),
}));

// Mock Vue lifecycle hooks
vi.mock('vue', async () => {
  const actual = await vi.importActual('vue');
  return {
    ...actual,
    onMounted: (fn: () => void) => fn(),
    onBeforeUnmount: vi.fn(),
  };
});

describe('useServiceStatus', () => {
  // Setup environment variable
  const originalEnv = import.meta.env.VITE_API_ROTEIRO_BACKEND;

  beforeEach(() => {
    vi.useFakeTimers();
    import.meta.env.VITE_API_ROTEIRO_BACKEND = 'https://api.test';
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    import.meta.env.VITE_API_ROTEIRO_BACKEND = originalEnv;
    vi.resetAllMocks();
  });

  it('deve inicializar com isServiceDown = false', () => {
    // Mock successful response
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: {status: 'UP', components: {db: {status: 'UP'}}},
    });

    const {isServiceDown} = useServiceStatus();
    expect(isServiceDown.value).toBe(false);
  });

  it('deve definir isServiceDown como false quando o serviço está funcionando', async () => {
    // Mock successful response
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: {status: 'UP', components: {db: {status: 'UP'}}},
    });

    const {isServiceDown} = useServiceStatus();
    await nextTick();

    expect(isServiceDown.value).toBe(false);
    expect(axios.get).toHaveBeenCalledWith('https://api.test/actuator/health');
  });

  it('não deve alterar isServiceDown se o status do banco de dados estiver inativo', async () => {
    // Setup initial state
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: {status: 'UP', components: {db: {status: 'DOWN'}}},
    });

    const {isServiceDown} = useServiceStatus();
    await nextTick();

    // Should remain false (initial value)
    expect(isServiceDown.value).toBe(false);
  });

  it('deve verificar o status do serviço periodicamente', async () => {
    // Mock successful responses
    vi.mocked(axios.get)
      .mockResolvedValueOnce({
        data: {status: 'UP', components: {db: {status: 'UP'}}},
      })
      .mockResolvedValueOnce({
        data: {status: 'UP', components: {db: {status: 'UP'}}},
      });

    useServiceStatus();

    // First call happens immediately
    expect(axios.get).toHaveBeenCalledTimes(1);

    // Advance time to trigger interval
    vi.advanceTimersByTime(10000);

    // Should be called again
    expect(axios.get).toHaveBeenCalledTimes(2);
  });
});
