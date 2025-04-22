import {describe, it, expect, vi, beforeEach} from 'vitest';
import {mount, flushPromises} from '@vue/test-utils';
import Destaques from './Destaques.vue';
import {Ref, ref} from 'vue';

// Mocks dos componentes filhos
const CollapseWrapperStub = {
  name: 'CollapseWrapper',
  props: ['id', 'label', 'abrirCollapse', 'isRascunho', 'collapseId'],
  template: '<div><slot name="conteudo" /></div>',
};
const SecaoDocumentoStub = {
  name: 'SecaoDocumento',
  props: [
    'modelValue',
    'id',
    'titulo',
    'isApresentando',
    'msgEdicao',
    'emEdicao',
  ],
  template: '<div class="secao-doc">SecaoDocumento: {{ id }}</div>',
  emits: ['keyup', 'apresentar-secao', 'blur'],
};
const OradoresStub = {
  name: 'Oradores',
  props: [
    'oradores',
    'isApresentando',
    'isDestaques',
    'labelDestaque',
    'tipoListaOrador',
    'codProposicao',
  ],
  template: '<div class="oradores">Oradores</div>',
  emits: ['atualizar-oradores'],
};

vi.mock('@/composables/useEstadoEdicaoSimultanea', () => ({
  useEstadoEdicaoSimultanea: (): {
    estadoSecoesRoteiro: Ref<Map<string, unknown>>;
  } => ({
    estadoSecoesRoteiro: ref(new Map()),
  }),
}));
vi.mock('@/stores/useScrollingStore', () => ({
  useScrollingStore: (): {isIdSelected: () => boolean} => ({
    isIdSelected: vi.fn(() => false),
  }),
}));

const baseDestaque = {
  uuid: 'uuid-1',
  anuncio: {
    uuid: 'anuncio-uuid@uuid-1',
    valor: 'A',
    isVisivel: true,
    titulo: 'Anúncio',
  },
  encaminhamento: {
    uuid: 'enc-uuid@uuid-1',
    valor: 'E',
    isVisivel: true,
    titulo: 'Encaminhamento',
  },
  orientacaoBancada: {
    uuid: 'ob-uuid@uuid-1',
    valor: 'O',
    isVisivel: true,
    titulo: 'Orientação',
  },
  votacao: {
    uuid: 'vot-uuid@uuid-1',
    valor: 'V',
    isVisivel: true,
    titulo: 'Votação',
  },
  oradores: [],
  isVisivel: true,
  titulo: 'Destaque 1',
  autores: ['Autor 1'],
  tipo: 'DESTAQUE',
};

const baseOrador = {
  nomeDestaque: 'Destaque 1',
  nome: 'Orador 1',
};

describe('Destaques.vue', () => {
  let destaques;
  let oradores;
  let emits;

  beforeEach(() => {
    destaques = [JSON.parse(JSON.stringify(baseDestaque))];
    oradores = [JSON.parse(JSON.stringify(baseOrador))];
    emits = {};
  });

  function mountDestaques(props = {}, destaquesData = destaques) {
    return mount(Destaques, {
      props: {
        modelValue: destaquesData, // v-model
        oradores,
        codRoteiro: 'roteiro-1',
        codProposicao: 123,
        ...props,
      },
      global: {
        stubs: {
          CollapseWrapper: CollapseWrapperStub,
          SecaoDocumento: SecaoDocumentoStub,
          Oradores: OradoresStub,
        },
      },
    });
  }

  it('deve renderizar todos os SecaoDocumento e Oradores para cada destaque visível', () => {
    const wrapper = mountDestaques();
    // 4 SecaoDocumento + 1 Oradores
    expect(wrapper.findAll('.secao-doc').length).toBe(4);
    expect(wrapper.findAll('.oradores').length).toBe(1);
  });

  it('não deve renderizar destaque se isVisivel for false', () => {
    destaques[0].isVisivel = false;
    const wrapper = mountDestaques();
    // O CollapseWrapper ainda existe, mas deve estar com display: none
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    expect(collapse.exists()).toBe(true);
    // O wrapper do Vue Test Utils pode não refletir o display: none diretamente,
    // então verificamos o atributo style do elemento root
    const el = collapse.element as HTMLElement;
    expect(el.style.display).toBe('none');
  });

  it('deve passar props corretas para SecaoDocumento', () => {
    const wrapper = mountDestaques();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes[0].props('id')).toBe('anuncio-uuid@uuid-1');
    expect(secoes[1].props('id')).toBe('enc-uuid@uuid-1');
    expect(secoes[2].props('id')).toBe('ob-uuid@uuid-1');
    expect(secoes[3].props('id')).toBe('vot-uuid@uuid-1');
  });

  it('deve emitir mudancaItemProcedimental ao keyup de SecaoDocumento', async () => {
    const wrapper = mountDestaques();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    await secoes[0].vm.$emit('keyup');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('mudancaItemProcedimental');
    expect(eventos).toBeTruthy();
    expect(eventos[0][0]).toEqual({
      indexProcedimental: 0,
      uuid: 'anuncio-uuid@uuid-1',
      valor: 'A',
    });
  });

  it('deve emitir apresentarSecao ao apresentar-secao de SecaoDocumento', async () => {
    const wrapper = mountDestaques();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    await secoes[0].vm.$emit('apresentar-secao');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('apresentarSecao');
    expect(eventos).toBeTruthy();
    expect(eventos[0][0]).toEqual({uuidSecaoRoteiro: 'anuncio-uuid@uuid-1'});
  });

  it('deve emitir blur ao blur de SecaoDocumento', async () => {
    const wrapper = mountDestaques();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    await secoes[0].vm.$emit('blur');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('blur');
    expect(eventos).toBeTruthy();
    expect(eventos.length).toBeGreaterThan(0);
  });

  it('deve emitir atualizarOradores ao receber atualizar-oradores de Oradores', async () => {
    const wrapper = mountDestaques();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    await oradoresComp.vm.$emit('atualizar-oradores', 'payload');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('atualizarOradores');
    expect(eventos).toBeTruthy();
    expect(eventos[0][0]).toBe('payload');
  });

  it('deve passar oradores filtrados corretamente para Oradores', () => {
    oradores.push({nomeDestaque: 'Outro', nome: 'Orador 2'});
    const wrapper = mountDestaques();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    expect(oradoresComp.props('oradores')).toEqual([
      expect.objectContaining({nomeDestaque: 'Destaque 1'}),
    ]);
  });

  it('deve passar isApresentando corretamente para SecaoDocumento', () => {
    const wrapper = mountDestaques({
      uuidSecaoRoteiroEmApresentacao: 'anuncio-uuid@uuid-1',
    });
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes[0].props('isApresentando')).toBe(true);
    expect(secoes[1].props('isApresentando')).toBe(false);
    // Verifica se abrirCollapse é true no CollapseWrapper
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    expect(collapse.props('abrirCollapse')).toBe(true);
  });

  it('deve lidar com edge case: oradores vazio', () => {
    oradores = [];
    const wrapper = mountDestaques();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    expect(oradoresComp.props('oradores')).toEqual([]);
  });

  it('deve lidar com edge case: SecaoDocumento não visível', () => {
    destaques[0].anuncio.isVisivel = false;
    const wrapper = mountDestaques();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    // Só 3 seções visíveis
    expect(secoes.length).toBe(4);
    // O primeiro SecaoDocumento (anuncio) deve estar com display: none
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    const anuncioSecao = collapse.findAllComponents(SecaoDocumentoStub)[0];
    expect(anuncioSecao.exists()).toBe(true);
    const el = anuncioSecao.element as HTMLElement;
    expect(el.style.display).toBe('none');
  });

  it('deve lidar com edge case: destaque sem oradores', () => {
    destaques[0].oradores = undefined;
    const wrapper = mountDestaques();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    expect(oradoresComp.props('oradores')).toEqual([
      expect.objectContaining({nomeDestaque: 'Destaque 1'}),
    ]);
  });

  it('deve lidar com edge case: todos os campos de SecaoDocumento não visíveis', () => {
    Object.assign(destaques[0].anuncio, {isVisivel: false});
    Object.assign(destaques[0].encaminhamento, {isVisivel: false});
    Object.assign(destaques[0].orientacaoBancada, {isVisivel: false});
    Object.assign(destaques[0].votacao, {isVisivel: false});
    const wrapper = mountDestaques();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    // Todos os SecaoDocumento existem, mas devem estar com display: none
    expect(secoes.length).toBe(4);
    secoes.forEach((secao) => {
      const el = secao.element as HTMLElement;
      expect(el.style.display).toBe('none');
    });
  });

  it('deve lidar com edge case: destaque sem titulo', () => {
    destaques[0].titulo = '';
    const wrapper = mountDestaques();
    expect(wrapper.findAllComponents(CollapseWrapperStub).length).toBe(1);
  });

  it('deve lidar com edge case: uuidSecaoRoteiroEmApresentacao não bate com nenhuma seção', () => {
    const wrapper = mountDestaques({
      uuidSecaoRoteiroEmApresentacao: 'nao-existe',
    });
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    secoes.forEach((secao) => {
      expect(secao.props('isApresentando')).toBe(false);
    });
  });

  it('deve lidar com edge case: CollapseWrapper abrirCollapse true via isIdSelected', async () => {
    vi.resetModules();
    vi.doMock('@/stores/useScrollingStore', () => ({
      useScrollingStore: () => ({
        isIdSelected: vi.fn(() => true),
      }),
    }));
    // Importar Destaques após o doMock
    const Destaques = (await import('./Destaques.vue')).default;
    const wrapper = mount(Destaques, {
      props: {
        modelValue: destaques,
        oradores,
        codRoteiro: 'roteiro-1',
        codProposicao: 123,
      },
      global: {
        stubs: {
          CollapseWrapper: CollapseWrapperStub,
          SecaoDocumento: SecaoDocumentoStub,
          Oradores: OradoresStub,
        },
      },
    });
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    expect(collapse.exists()).toBe(true);
    expect(collapse.props('abrirCollapse')).toBe(true);
  });
});
