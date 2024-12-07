<script setup lang="ts">
import {computed, defineModel, ref, watch} from 'vue';
import {BFormCheckbox, BFormGroup, BFormTextarea} from 'bootstrap-vue-next';
import {TextoVotacao} from '@/core/textoPadraoEnum';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';

export interface SecaoDocumentoProps{
  id: string,
  titulo?: string,
  placeholder?: string,
  row?: number,
  esconderTextArea?: boolean,
  emEdicao?: boolean,
  msgEdicao?: string,
  isApresentando?: boolean,
  ancora?: string,
  isVotacao?: boolean

}

const props = withDefaults(defineProps<SecaoDocumentoProps>(),
    {
        placeholder: `Edição da seção do documento`,
        row: 4,
        esconderTextArea: false,
        isApresentando: false,
        ancora: '',
        isVotacao: false
      }
);

const value = defineModel({required: true});

const emit = defineEmits(['keyup', 'blur', 'apresentarSecao']);


const disabled = ref(false);

watch(() => props.emEdicao, (novoValor) => {
  disabled.value = novoValor;
});

const toggleState = ref(false);

const scrollToMenuId = () => {
  if (props.ancora) {
    scrollToElement(props.ancora);
  }
};

const scrollToElement = (id: string) => {
  const element = document.querySelector(`[menu-id='${id}']`);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

const toggleText = () => {
  value.value = toggleState.value ? TextoVotacao.Nominal : TextoVotacao.Simbolica;
  emit('keyup');
};

const toggleButtonText = computed(() => {
  const valor = toggleState.value ? 'Nominal' : 'Simbólica';
  return valor;
});

</script>

<template>
  <div class="row mt-3" :class="{'screen-sharing-div': isApresentando}" :id="id">
    <div class="col-xs-12 col-md-12">
      <div class="d-flex align-items-center">
        <h5 class="card-title" v-if="props.titulo">{{ props.titulo }}</h5>
        <div class="icon-apresentacao">
          <JumpToSlideIcon :isApresentando="props.isApresentando" @apresentarSecao="() => emit('apresentarSecao')" />
        </div>
        <BFormCheckbox v-if="isVotacao" v-model="toggleState" @change="toggleText" class="ms-2" switch>
          {{ toggleButtonText }}
        </BFormCheckbox>
      </div>
      <font-awesome-icon v-if="isApresentando" :icon="['fa', 'desktop']" class="screen-sharing-icon efeito-pulse" />
      
      <BFormGroup
        :label-for="props.id"
        :invalid-feedback="msgEdicao"
        :state="!emEdicao"
        class="mb-0"
      >
        <BFormTextarea
            v-if="!esconderTextArea"
            :id="props.id"
            v-model="value"
            :disabled="disabled"
            :rows="row"
            :placeholder="props.placeholder"
            @keyup="emit('keyup')"
            @blur="emit('blur')"
            @click="scrollToMenuId()"
        />
        <slot name="conteudoSecao"></slot>
      </BFormGroup>
    </div>
  </div>
</template>

<style scoped>
.icon-apresentacao{
  margin-left: 10px;
}
</style>