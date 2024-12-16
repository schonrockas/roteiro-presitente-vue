<script setup lang="ts">
import { computed, defineModel, ref, watch } from 'vue';
import { BFormCheckbox, BFormGroup, BFormTextarea } from 'bootstrap-vue-next';
import { TextoVotacao } from '@/core/textoPadraoEnum';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import { useEstadoEdicaoSimultanea } from '@/composables/useEstadoEdicaoSimultanea';
import { SecaoRoteiro } from '@/core/secaoRoteiro';

export interface SecaoDocumentoProps {
  id: string;
  titulo?: string;
  placeholder?: string;
  row?: number;
  esconderTextArea?: boolean;
  emEdicao?: boolean;
  msgEdicao?: string;
  isApresentando?: boolean;
  ancora?: string;
  isVotacao?: boolean;
  isAvulsa?: boolean;
  secao?: any;
  tituloEditavel?: boolean;
}


const props = withDefaults(defineProps<SecaoDocumentoProps>(), {
  placeholder: `Edição da seção do documento`,
  row: 4,
  esconderTextArea: false,
  isApresentando: false,
  ancora: '',
  isVotacao: false,
  isAvulsa: false,
  tituloEditavel: false,
});

const { estadoSecoesRoteiro } = useEstadoEdicaoSimultanea();
const emit = defineEmits(['keyup', 'blur', 'apresentarSecao', 'removerSecao']);
const titleInput = ref(props.titulo || '');
const value = defineModel<string | null>({ required: true });
const disabled = ref(false);

watch(() => props.emEdicao, (novoValor) => {
  disabled.value = novoValor;
});

const removerSecao = () => {
  emit('removerSecao', props.id);
};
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
    if (!value.value || value.value === '') {
      value.value = TextoVotacao.Simbolica;
    } else {
      value.value = value.value === TextoVotacao.Nominal ? TextoVotacao.Simbolica : TextoVotacao.Nominal;
    }
  
  emit('keyup', value.value);
};

const textoPadrao = () => {
    if (!value.value || value.value === '') {
      value.value = TextoVotacao.Simbolica;
    }   
  emit('keyup', value.value);
};


const inputValue = computed({
  get() {
    return props.isAvulsa ? props.secao.titulo : titleInput.value;
  },
  set(value) {
    if (props.isAvulsa) {
      props.secao.titulo = value;
    } else {
      titleInput.value = value;
    }
  }
});
</script>

<template>
  <div class="row mt-3" :class="{'screen-sharing-div': isApresentando}" :id="id">
    <div class="col-xs-12 col-md-12">
      <div class="d-flex align-items-center">
        <InputEditavel 
            v-model="inputValue" 
            textClass="h5" 
            @keyup="emit('keyup', secao)" 
            :disabled="!props.tituloEditavel" 
          />

        <template v-if="props.isAvulsa">        
          <div v-if="props.isAvulsa" class="vertical-separator"></div>
          <div class="me-5">
            <BFormCheckbox  v-model="secao.isVotacao" @change="textoPadrao">
              Votação
            </BFormCheckbox>
          </div>
          <BFormCheckbox class="ms-6" v-if="secao.isVotacao"  @change="toggleText()"
            switch>

            {{ value === TextoVotacao.Nominal ? 'Nominal' : 'Simbólica' }}
          </BFormCheckbox>
         
          <button @click="removerSecao" class="btn btn-danger btn-sm ms-2" title="Remover Seção" v-if="!isApresentando" >
          <font-awesome-icon icon="fa-trash-can"  />
        </button>

        </template>
      </div>
      <font-awesome-icon v-if="isApresentando" :icon="['fa', 'desktop']" class="screen-sharing-icon efeito-pulse" />
      <b-form-group :label-for="props.id" :invalid-feedback="msgEdicao" :state="!emEdicao" class="mb-0">
        <b-form-textarea v-if="!esconderTextArea" :id="props.id" v-model="value" :rows="row"
          :placeholder="props.placeholder" @keyup="emit('keyup')" @blur="emit('blur')" />
      </b-form-group>
    </div>
  </div>
</template>

<style scoped>
.icon-apresentacao {
  margin-left: 10px;
}

.vertical-separator {
  width: 1px;
  height: 20px;
  background-color: #ccc;
  margin-right: 10px;
}
</style>