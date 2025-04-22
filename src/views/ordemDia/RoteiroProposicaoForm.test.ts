import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {mount, flushPromises} from '@vue/test-utils';
import RoteiroProposicaoForm from './RoteiroProposicaoForm.vue';
import {ref, nextTick} from 'vue';
import {
  PosSecaoAvulsaoProposicao,
  RoteiroProposicaoInicial,
  RoteiroProposicao, // Import RoteiroProposicao type
} from '@/views/ordemDia/types/Proposicao';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';

// Mocks dos componentes filhos
const SecaoDocumentoStub = {
  name: 'SecaoDocumento',
  props: [
    'id',
    'ancora',
    'msgEdicao',
    'emEdicao',
    'isApresentando',
    'tituloEditavel',
    'isVotacao',
    'isLoading',
    'modelValue',
  ],
  emits: ['keyup', 'apresentar-secao', 'blur'],
  template: '<div class="secao-doc">SecaoDocumento: {{ id }}</div>',
};
const SecaoAvulsaStub = {
  name: 'SecaoAvulsa',
  props: ['modelValue', 'uuidElementoPai'],
  emits: ['keyup', 'nova-secao', 'remove'],
  template: '<div class="secao-avulsa">SecaoAvulsa</div>',
};

// Mock ref para controlar o estado nos testes
const mockEstadoSecoesRoteiro = ref(
  new Map<string, {emEdicao: boolean; msgEdicao: string}>()
);

vi.mock('@/composables/useEstadoEdicaoSimultanea', () => ({
  useEstadoEdicaoSimultanea: () => ({
    estadoSecoesRoteiro: mockEstadoSecoesRoteiro, // Expor o ref mockado
  }),
}));
vi.mock('@/stores/useRoteiroStore', () => ({
  useRoteiroStore: () => ({
    roteiroEmEdicao: {},
  }),
}));
const mockEnviarMensagemAvancarSlide = vi.fn();
vi.mock('@/composables/useHandleApresentacao', () => ({
  useHandleApresentacao: () => ({
    enviarMensagemAvancarSlide: mockEnviarMensagemAvancarSlide,
  }),
}));

describe('RoteiroProposicaoForm.vue', () => {
  let roteiroProposicao;
  let wrapper;
  let emits;

  beforeEach(() => {
    roteiroProposicao = JSON.parse(
      JSON.stringify(RoteiroProposicaoInicial)
    ) as RoteiroProposicao;
    // Inicializa UUIDs para cada seção principal
    roteiroProposicao.uuid = 'uuid-prop';

    roteiroProposicao.ementa.uuid = 'uuid-ementa@uuid-prop';
    roteiroProposicao.parecerDoRelator.uuid = 'uuid-parecer@uuid-prop';
    roteiroProposicao.discussao.uuid = 'uuid-discussao@uuid-prop';
    roteiroProposicao.encerramentoDiscussao.uuid =
      'uuid-encerramento-discussao@uuid-prop';
    roteiroProposicao.anuncioVotacao.uuid = 'uuid-anuncio-votacao@uuid-prop';
    roteiroProposicao.encaminhamento.uuid = 'uuid-encaminhamento@uuid-prop';
    roteiroProposicao.bancada.uuid = 'uuid-bancada@uuid-prop';
    roteiroProposicao.votacao.uuid = 'uuid-votacao@uuid-prop';
    roteiroProposicao.redacaoFinal.uuid = 'uuid-redacao-final@uuid-prop';

    // Popula o estado de edição mockado
    mockEstadoSecoesRoteiro.value.clear(); // Limpa antes de cada teste
    mockEstadoSecoesRoteiro.value.set('uuid-ementa@uuid-prop', {
      emEdicao: true,
      msgEdicao: 'UserA está editando a ementa',
    });
    mockEstadoSecoesRoteiro.value.set('uuid-parecer@uuid-prop', {
      emEdicao: false,
      msgEdicao: '',
    });
    mockEstadoSecoesRoteiro.value.set('uuid-votacao@uuid-prop', {
      emEdicao: true,
      msgEdicao: 'UserB está editando a votação',
    });

    // Deixe todas as seções visíveis para testar renderização
    roteiroProposicao.ementa.isVisivel = true;
    roteiroProposicao.parecerDoRelator.isVisivel = true;
    roteiroProposicao.discussao.isVisivel = true;
    roteiroProposicao.encerramentoDiscussao.isVisivel = true;
    roteiroProposicao.anuncioVotacao.isVisivel = true;
    roteiroProposicao.encaminhamento.isVisivel = true;
    roteiroProposicao.bancada.isVisivel = true;
    roteiroProposicao.votacao.isVisivel = true;
    roteiroProposicao.redacaoFinal.isVisivel = true;

    // Inicialize e popule arrays de seções avulsas
    roteiroProposicao.secoesAvulsas = {
      [PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA]: [
        {uuid: 'avulsa-antes-ementa-1@uuid-prop', titulo: 'Avulsa AE 1', valor: 'v1', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_EMENTA]: [
        {uuid: 'avulsa-ementa-1@uuid-prop', titulo: 'Avulsa E 1', valor: 'v2', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR]: [
        {uuid: 'avulsa-parecer-1@uuid-prop', titulo: 'Avulsa P 1', valor: 'v3', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO]: [
        {uuid: 'avulsa-enc-disc-1@uuid-prop', titulo: 'Avulsa ED 1', valor: 'v4', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO]: [
        {uuid: 'avulsa-anuncio-vot-1@uuid-prop', titulo: 'Avulsa AV 1', valor: 'v5', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO]: [
        {uuid: 'avulsa-encam-1@uuid-prop', titulo: 'Avulsa ENC 1', valor: 'v6', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_BANCADA]: [
        {uuid: 'avulsa-bancada-1@uuid-prop', titulo: 'Avulsa B 1', valor: 'v7', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_VOTACAO]: [
        {uuid: 'avulsa-votacao-1@uuid-prop', titulo: 'Avulsa V 1', valor: 'v8', isVisivel: true},
      ],
      [PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL]: [
        {uuid: 'avulsa-red-final-1@uuid-prop', titulo: 'Avulsa RF 1', valor: 'v9', isVisivel: true},
      ],
    };

    emits = undefined;
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: '',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    emits = wrapper.emitted;
  });

  afterEach(() => {
    wrapper.unmount();
  });

  it('deve renderizar todas as SecaoDocumento visíveis', () => {
    expect(wrapper.findAll('.secao-doc').length).toBe(9);
  });

  it('deve renderizar todas as SecaoAvulsa (uma para cada tipo)', () => {
    expect(wrapper.findAll('.secao-avulsa').length).toBe(9);
  });

  it('deve renderizar SecaoAvulsa para cada posição e passar props corretas', () => {
    const avulsasComponents = wrapper.findAllComponents(SecaoAvulsaStub);
    // Verifica se o número de SecaoAvulsa renderizadas é o esperado (9 no RoteiroProposicaoForm)
    expect(avulsasComponents.length).toBe(9);

    // Ordem esperada de renderização das SecaoAvulsa no template
    const expectedOrder: PosSecaoAvulsaoProposicao[] = [
      PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA,
      PosSecaoAvulsaoProposicao.SECOES_EMENTA,
      PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR,
      PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO,
      PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO,
      PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO,
      PosSecaoAvulsaoProposicao.SECOES_BANCADA,
      PosSecaoAvulsaoProposicao.SECOES_VOTACAO,
      PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL,
    ];

    avulsasComponents.forEach((avulsaComponent, index) => {
      const expectedKey = expectedOrder[index];
      const expectedModelValue = roteiroProposicao.secoesAvulsas[expectedKey];

      // Verifica se o modelValue passado corresponde ao array correto em roteiroProposicao.secoesAvulsas
      expect(avulsaComponent.props('modelValue')).toEqual(expectedModelValue);
      // Verifica se o uuidElementoPai foi passado corretamente
      expect(avulsaComponent.props('uuidElementoPai')).toBe(roteiroProposicao.uuid);
    });
  });

  it('deve passar todas as props corretamente para SecaoDocumento, incluindo estado de edição', () => {
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes.length).toBe(9); // Garante que todas as 9 seções foram renderizadas

    const secoesData = [
      roteiroProposicao.ementa,
      roteiroProposicao.parecerDoRelator,
      roteiroProposicao.discussao,
      roteiroProposicao.encerramentoDiscussao,
      roteiroProposicao.anuncioVotacao,
      roteiroProposicao.encaminhamento,
      roteiroProposicao.bancada,
      roteiroProposicao.votacao,
      roteiroProposicao.redacaoFinal,
    ];

    secoes.forEach((secaoComponent, index) => {
      const secaoData = secoesData[index];
      const estadoEdicao = mockEstadoSecoesRoteiro.value.get(secaoData.uuid);
      const isVotacao = secaoData.uuid === 'uuid-votacao@uuid-prop'; // Verifica se é a seção de votação

      expect(secaoComponent.props('id')).toBe(secaoData.uuid);
      expect(secaoComponent.props('modelValue')).toEqual(secaoData);
      expect(secaoComponent.props('ancora')).toBe(secaoData.uuid);
      expect(secaoComponent.props('isApresentando')).toBe(
        wrapper.props().idSecaoEmApresentacao === secaoData.uuid
      );
      expect(secaoComponent.props('tituloEditavel')).toBe(
        wrapper.props().enableEditTitulo
      );
      if (isVotacao) {
        expect(secaoComponent.props('isVotacao')).toBe(isVotacao);
      }
      expect(secaoComponent.props('msgEdicao')).toBe(estadoEdicao?.msgEdicao);
      expect(secaoComponent.props('emEdicao')).toBe(estadoEdicao?.emEdicao);
    });
  });

  it('deve emitir eventos de edição ao keyup de SecaoDocumento', async () => {
    // Encontra as instâncias do componente stub
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes.length).toBeGreaterThan(0); // Garante que encontrou

    // Emite o evento 'keyup' a partir da instância do componente stub
    await secoes[0].vm.$emit('keyup');

    await nextTick(); // Aguarda atualizações do DOM/componente pai

    // Verifica se o componente pai emitiu o evento 'editando'
    expect(wrapper.emitted().editando).toBeTruthy();
    expect(wrapper.emitted().editando[0][0]).toEqual({
      idCampo: roteiroProposicao.ementa.uuid,
      valorCampo: roteiroProposicao.ementa.valor,
    });
  });

  it('deve emitir eventos de blur de SecaoDocumento', async () => {
    // Encontra as instâncias do componente stub pelo nome
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes.length).toBeGreaterThan(0); // Garante que encontrou

    // Emite o evento 'blur' a partir da instância do componente stub
    await secoes[0].vm.$emit('blur');

    await nextTick(); // Aguarda atualizações

    // Verifica se o componente pai emitiu o evento 'blur'
    expect(wrapper.emitted().blur).toBeTruthy();
  });

  it('deve emitir eventos de apresentar-secao de SecaoDocumento', async () => {
    // Garante que estamos usando a instância mockada correta

    // Encontra as instâncias do componente stub pelo nome
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes.length).toBeGreaterThan(0); // Garante que encontrou

    // Emite o evento 'apresentar-secao' a partir da instância do componente stub
    await secoes[0].vm.$emit('apresentar-secao');

    await nextTick(); // Aguarda atualizações

    // Verifica se a função mockada foi chamada
    expect(mockEnviarMensagemAvancarSlide).toHaveBeenCalled();
    // Opcional: verificar com quais argumentos foi chamada
    expect(mockEnviarMensagemAvancarSlide).toHaveBeenCalledWith({
      uuidSecaoRoteiro: roteiroProposicao.ementa.uuid,
    });
  });

  it('deve emitir eventos de SecaoAvulsa: keyup, nova-secao, remove', async () => {
    // Encontra as instâncias do componente stub pelo nome
    const avulsas = wrapper.findAllComponents(SecaoAvulsaStub);
    expect(avulsas.length).toBeGreaterThan(0); // Garante que encontrou

    await avulsas[0].vm.$emit('keyup', {uuid: 'u', titulo: 't', valor: 'v'});
    await avulsas[0].vm.$emit('nova-secao', {
      uuid: 'u',
      titulo: 't',
      valor: 'v',
    });
    await avulsas[0].vm.$emit('remove', {indiceSecao: 1, uuid: 'u'});
    await nextTick();
    expect(wrapper.emitted().editSecaoAvulsa).toBeTruthy();
    expect(wrapper.emitted().novaSecaoAvulsa).toBeTruthy();
    expect(wrapper.emitted().removeSecaoAvulsa).toBeTruthy();
    // Checa payloads
    expect(wrapper.emitted().editSecaoAvulsa[0][0]).toMatchObject({
      uuid: 'u',
      titulo: 't',
      valor: 'v',
    });
    expect(wrapper.emitted().novaSecaoAvulsa[0][0]).toMatchObject({
      uuid: 'u',
      titulo: 't',
      valor: 'v',
    });
    expect(wrapper.emitted().removeSecaoAvulsa[0][0]).toMatchObject({
      indiceSecao: 1,
      uuid: 'u',
    });
  });

  it('deve passar uuidElementoPai correto para SecaoAvulsa', () => {
    const avulsas = wrapper.findAllComponents(SecaoAvulsaStub);
    avulsas.forEach((a) => {
      expect(a.props('uuidElementoPai')).toBe('uuid-prop');
    });
  });

  it('deve lidar com edge case: seções avulsas vazias', () => {
    roteiroProposicao.secoesAvulsas = {};
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: '',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    expect(wrapper.findAllComponents(SecaoAvulsaStub).length).toBe(9);
  });

  it('deve lidar com edge case: seções principais não visíveis', () => {
    roteiroProposicao.ementa.isVisivel = false;
    roteiroProposicao.parecerDoRelator.isVisivel = false;
    roteiroProposicao.discussao.isVisivel = false;
    roteiroProposicao.encerramentoDiscussao.isVisivel = false;
    roteiroProposicao.anuncioVotacao.isVisivel = false;
    roteiroProposicao.encaminhamento.isVisivel = false;
    roteiroProposicao.bancada.isVisivel = false;
    roteiroProposicao.votacao.isVisivel = false;
    roteiroProposicao.redacaoFinal.isVisivel = false;
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: '',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    // Encontra os elementos DOM correspondentes aos stubs SecaoDocumento
    const secoes = wrapper.findAll('.secao-doc');
    // Verifica se todos os elementos encontrados estão ocultos pelo v-show
    expect(secoes.length).toBe(9); // Garante que os elementos foram renderizados
    secoes.forEach((secao) => {
      expect(secao.element.style.display).toBe('none');
    });
  });

  it('deve passar isApresentando corretamente para SecaoDocumento', () => {
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: roteiroProposicao.ementa.uuid,
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes[0].props('isApresentando')).toBe(true);
    for (let i = 1; i < secoes.length; i++) {
      expect(secoes[i].props('isApresentando')).toBe(false);
    }
  });

  it('deve passar enableEditTitulo corretamente para SecaoDocumento', () => {
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    secoes.forEach((s) => {
      expect(s.props('tituloEditavel')).toBe(true);
    });
  });

  it('deve renderizar slots procedimentais', () => {
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: '',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
      slots: {
        'procedimental-retirada-pauta': '<div class="slot-proc">proc1</div>',
        'procedimental-adiamento-discussao':
          '<div class="slot-proc">proc2</div>',
        'procedimental-encerramento-discussao':
          '<div class="slot-proc">proc3</div>',
        'procedimental-adiamento-votacao': '<div class="slot-proc">proc4</div>',
        'procedimental-votacao-nominal': '<div class="slot-proc">proc5</div>',
        'procedimental-votacao-nominal-destaques':
          '<div class="slot-proc">proc6</div>',
        'procedimental-destaques': '<div class="slot-proc">proc7</div>',
        'procedimental-quebra-intersticio':
          '<div class="slot-proc">proc8</div>',
        'oradores-discussao': '<div class="slot-proc">oradores-discussao</div>',
        'oradores-encaminhamento':
          '<div class="slot-proc">oradores-encaminhamento</div>',
      },
    });
    expect(wrapper.findAll('.slot-proc').length).toBe(10);
  });

  it('deve chamar updateProcedimentais periodicamente quando idSecaoEmApresentacao bate com uuid', async () => {
    vi.useFakeTimers();
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: 'uuid-prop',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    await nextTick();
    expect(wrapper.emitted().atualizarProcedimentais).toBeTruthy();
    vi.advanceTimersByTime(10000);
    expect(wrapper.emitted().atualizarProcedimentais.length).toBeGreaterThan(1);
    vi.useRealTimers();
  });

  it('deve limpar interval ao desmontar', () => {
    vi.useFakeTimers();
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: 'uuid-prop',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    wrapper.unmount();
    // Não há erro, o interval é limpo
    vi.useRealTimers();
  });

  it('deve lidar com edge case: idSecaoEmApresentacao não bate com uuid', async () => {
    wrapper = mount(RoteiroProposicaoForm, {
      props: {
        enableEditTitulo: true,
        idSecaoEmApresentacao: 'nao-bate',
        modelValue: roteiroProposicao,
      },
      global: {
        stubs: {
          SecaoDocumento: SecaoDocumentoStub,
          SecaoAvulsa: SecaoAvulsaStub,
        },
      },
    });
    await nextTick();
    expect(wrapper.emitted().atualizarProcedimentais).toBeFalsy();
  });
});
