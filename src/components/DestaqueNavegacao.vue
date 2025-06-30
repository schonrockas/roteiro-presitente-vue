<script setup lang="ts">
import { RoteiroDestaques } from '@/views/ordemDia/types/Procedimental';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';

export interface DestaqueNavegacaoProps {
  uuidSecaoRoteiroEmApresentacao?: string;
}

const props = defineProps<DestaqueNavegacaoProps>();

const emit = defineEmits<{
  'apresentarSecao': [payload: { uuid: string }];
  'acordarPai': [];
}>();

const roteiro = defineModel<RoteiroDestaques>({ required: true });

const handleApresentarSecao = (uuid: string): void => {
  emit('apresentarSecao', { uuid });
};

const handleAcordarPai = (): void => {
  emit('acordarPai');
};
</script>

<template>
  <div style="padding-left: 20px">
    <ItemMenuNavegacao
      v-if="roteiro.votacaoNominal"
      :id="roteiro.votacaoNominal.uuid"
      v-model="roteiro.votacaoNominal.isVisivel"
      :is-apresentando="props.uuidSecaoRoteiroEmApresentacao === roteiro.votacaoNominal.uuid"
      :enable-collapse="false"
      :titulo="roteiro.votacaoNominal.titulo"
      :ancora="roteiro.votacaoNominal.uuid"
      @apresentar-secao="() => handleApresentarSecao(roteiro.votacaoNominal!.uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiro.conteudo"
      :id="roteiro.conteudo.uuid"
      v-model="roteiro.conteudo.isVisivel"
      :is-apresentando="props.uuidSecaoRoteiroEmApresentacao === roteiro.conteudo.uuid"
      :enable-collapse="false"
      :titulo="roteiro.conteudo.titulo"
      :ancora="roteiro.conteudo.uuid"
      @apresentar-secao="() => handleApresentarSecao(roteiro.conteudo!.uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiro.votacao"
      :id="roteiro.votacao.uuid"
      v-model="roteiro.votacao.isVisivel"
      :is-apresentando="props.uuidSecaoRoteiroEmApresentacao === roteiro.votacao.uuid"
      :enable-collapse="false"
      titulo="Votação"
      :ancora="roteiro.votacao.uuid"
      @apresentar-secao="() => handleApresentarSecao(roteiro.votacao!.uuid)"
      @acordar-pai="handleAcordarPai"
    />
  </div>
</template>
