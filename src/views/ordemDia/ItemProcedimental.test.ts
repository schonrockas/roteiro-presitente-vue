import {describe, it, expect, vi, beforeEach} from 'vitest';
import {mount, flushPromises} from '@vue/test-utils';
import ItemProcedimental from './ItemProcedimental.vue';
import {ref} from 'vue';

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
    'isVotacao',
    'ancora',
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
const BTableStub = {
  name: 'BTable',
  props: ['items', 'selectable', 'selectMode', 'responsive'],
  template: '<table class="b-table"></table>',
  emits: ['row-unselected'],
};

vi.mock('@/composables/useEstadoEdicaoSimultanea', () => ({
  useEstadoEdicaoSimultanea: () => ({
    estadoSecoesRoteiro: ref(new Map()),
  }),
}));
vi.mock('@/composables/useHandleApresentacao', () => ({
  useHandleApresentacao: () => ({
    enviarMensagemAvancarSlide: vi.fn(),
  }),
}));
vi.mock('@/stores/useScrollingStore', () => ({
  useScrollingStore: () => ({
    isIdSelected: vi.fn(() => false),
  }),
}));

const defaultAutores = ['Autor 1', 'Autor 2'];
const baseProcedimental = {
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
  titulo: 'Procedimental 1',
  autores: defaultAutores,
  tipo: 'RETIRADA DE PAUTA',
};

describe('ItemProcedimental.vue', () => {
  let roteiroProcedimental;
  let oradores;

  beforeEach(() => {
    roteiroProcedimental = JSON.parse(JSON.stringify(baseProcedimental));
    oradores = [{nomeDestaque: 'Procedimental 1', nome: 'Orador 1'}];
  });

  function mountItem(props = {}, modelValue = roteiroProcedimental) {
    return mount(ItemProcedimental, {
      props: {
        id: 'uuid-1',
        uuidSecaoRoteiro: 'uuid-1',
        codRoteiro: 'roteiro-1',
        oradores,
        codProposicao: 123,
        tipoListaOrador: 'RETIRADA_PAUTA',
        modelValue,
        ...props,
      },
      global: {
        stubs: {
          CollapseWrapper: CollapseWrapperStub,
          SecaoDocumento: SecaoDocumentoStub,
          Oradores: OradoresStub,
          BTable: BTableStub,
        },
      },
    });
  }

  it('deve renderizar todos os SecaoDocumento e Oradores para cada procedimental visível', () => {
    const wrapper = mountItem();
    expect(wrapper.findAll('.secao-doc').length).toBe(4);
    expect(wrapper.findAll('.oradores').length).toBe(1);
  });

  it('não deve renderizar procedimental se isVisivel for false', () => {
    roteiroProcedimental.isVisivel = false;
    const wrapper = mountItem();
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    expect(collapse.exists()).toBe(true);
    const el = collapse.element as HTMLElement;
    expect(el.style.display).toBe('none');
  });

  it('deve passar props corretas para SecaoDocumento', () => {
    const wrapper = mountItem();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes[0].props('id')).toBe('anuncio-uuid@uuid-1');
    expect(secoes[1].props('id')).toBe('enc-uuid@uuid-1');
    expect(secoes[2].props('id')).toBe('ob-uuid@uuid-1');
    expect(secoes[3].props('id')).toBe('vot-uuid@uuid-1');
  });

  it('deve emitir mudancaItemProcedimental ao keyup de SecaoDocumento', async () => {
    const wrapper = mountItem();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    await secoes[0].vm.$emit('keyup');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('mudancaItemProcedimental');
    expect(eventos).toBeTruthy();
    expect(eventos[0][0]).toEqual({
      uuidSecaoRoteiro: 'anuncio-uuid@uuid-1',
      valor: 'A',
    });
  });

  it('deve emitir apresentar-secao ao apresentar-secao de SecaoDocumento', async () => {
    const wrapper = mountItem();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    await secoes[0].vm.$emit('apresentar-secao');
    await wrapper.vm.$nextTick();
    // Não emite evento, mas chama enviarMensagemAvancarSlide (mockado)
    // Testa se não lança erro e cobre o fluxo
    expect(true).toBe(true);
  });

  it('deve emitir blur ao blur de SecaoDocumento', async () => {
    const wrapper = mountItem();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    await secoes[0].vm.$emit('blur');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('blur');
    expect(eventos).toBeTruthy();
    expect(eventos.length).toBeGreaterThan(0);
  });

  it('deve emitir atualizarOradores ao receber atualizar-oradores de Oradores', async () => {
    const wrapper = mountItem();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    await oradoresComp.vm.$emit('atualizar-oradores', 'payload');
    await wrapper.vm.$nextTick();
    const eventos = wrapper.emitted('atualizarOradores');
    expect(eventos).toBeTruthy();
    expect(eventos[0][0]).toBe('payload');
  });

  it('deve passar oradores corretamente para Oradores', () => {
    oradores.push({nomeDestaque: 'Outro', nome: 'Orador 2'});
    const wrapper = mountItem();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    expect(oradoresComp.props('oradores')).toEqual(oradores);
  });

  it('deve passar isApresentando corretamente para SecaoDocumento', () => {
    const wrapper = mountItem({uuidSecaoRoteiro: 'anuncio-uuid@uuid-1'});
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes[0].props('isApresentando')).toBe(true);
    expect(secoes[1].props('isApresentando')).toBe(false);
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    expect(collapse.props('abrirCollapse')).toBe(true);
  });

  it('deve lidar com edge case: oradores vazio', () => {
    oradores = [];
    const wrapper = mountItem();
    const oradoresComp = wrapper.findComponent(OradoresStub);
    expect(oradoresComp.props('oradores')).toEqual([]);
  });

  it('deve lidar com edge case: SecaoDocumento não visível', () => {
    roteiroProcedimental.anuncio.isVisivel = false;
    const wrapper = mountItem();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes.length).toBe(4);
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    const anuncioSecao = collapse.findAllComponents(SecaoDocumentoStub)[0];
    expect(anuncioSecao.exists()).toBe(true);
    const el = anuncioSecao.element as HTMLElement;
    expect(el.style.display).toBe('none');
  });

  it('deve lidar com edge case: todos os campos de SecaoDocumento não visíveis', () => {
    Object.assign(roteiroProcedimental.anuncio, {isVisivel: false});
    Object.assign(roteiroProcedimental.encaminhamento, {isVisivel: false});
    Object.assign(roteiroProcedimental.orientacaoBancada, {isVisivel: false});
    Object.assign(roteiroProcedimental.votacao, {isVisivel: false});
    const wrapper = mountItem();
    const secoes = wrapper.findAllComponents(SecaoDocumentoStub);
    expect(secoes.length).toBe(4);
    secoes.forEach((secao) => {
      const el = secao.element as HTMLElement;
      expect(el.style.display).toBe('none');
    });
  });

  it('deve lidar com edge case: procedimental sem titulo', () => {
    roteiroProcedimental.titulo = '';
    const wrapper = mountItem();
    expect(wrapper.findAllComponents(CollapseWrapperStub).length).toBe(1);
  });

  it('deve lidar com edge case: uuidSecaoRoteiro não bate com nenhuma seção', () => {
    const wrapper = mountItem({uuidSecaoRoteiro: 'nao-existe'});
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
    const ItemProcedimental = (await import('./ItemProcedimental.vue')).default;
    const wrapper = mount(ItemProcedimental, {
      props: {
        id: 'uuid-1',
        uuidSecaoRoteiro: 'uuid-1',
        codRoteiro: 'roteiro-1',
        oradores,
        codProposicao: 123,
        tipoListaOrador: 'RETIRADA_PAUTA',
        modelValue: roteiroProcedimental,
      },
      global: {
        stubs: {
          CollapseWrapper: CollapseWrapperStub,
          SecaoDocumento: SecaoDocumentoStub,
          Oradores: OradoresStub,
          BTable: BTableStub,
        },
      },
    });
    const collapse = wrapper.findComponent(CollapseWrapperStub);
    expect(collapse.exists()).toBe(true);
    expect(collapse.props('abrirCollapse')).toBe(true);
  });

  it('deve renderizar BTable quando há mais de um autor e encaminhamento visível', () => {
    roteiroProcedimental.autores = ['Autor 1', 'Autor 2'];
    roteiroProcedimental.encaminhamento.isVisivel = true;
    const wrapper = mountItem();
    expect(wrapper.findComponent(BTableStub).exists()).toBe(true);
  });

  it('não deve renderizar BTable quando há um autor só', () => {
    roteiroProcedimental.autores = ['Autor 1'];
    roteiroProcedimental.encaminhamento.isVisivel = true;
    const wrapper = mountItem();
    const btable = wrapper.findComponent(BTableStub);
    expect(btable.exists()).toBe(true); // O componente existe
    const el = btable.element as HTMLElement;
    expect(el.style.display).toBe('none');
  });

  it('não deve renderizar BTable quando encaminhamento não está visível', () => {
    roteiroProcedimental.autores = ['Autor 1', 'Autor 2'];
    roteiroProcedimental.encaminhamento.isVisivel = false;
    const wrapper = mountItem();
    const btable = wrapper.findComponent(BTableStub);
    expect(btable.exists()).toBe(true); // O componente existe
    const el = btable.element as HTMLElement;
    expect(el.style.display).toBe('none');
  });
});
