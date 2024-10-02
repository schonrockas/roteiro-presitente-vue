<template>
  <div>
    <QuillEditor
      v-model="content"
      :options="editorOptions"
      class="wysiwyg-editor"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { QuillEditor } from '@vueup/vue-quill';

const props = defineProps({
  initialContent: {
    type: String,
    default: '',
  }
});

const content = ref(props.initialContent);

watch(() => props.initialContent, (newValue) => {
  content.value = newValue;
});

const editorOptions = {
  placeholder: 'Comece a escrever aqui...',
  modules: {
    toolbar: [
      ['bold', 'italic', 'underline'], 
      [{ 'list': 'ordered' }, { 'list': 'bullet' }], 
      [{ 'color': [] }, { 'background': [] }], 
      [{ 'align': [] }], 
      [{ 'size': ['small', false, 'large', 'huge'] }], 
      ['clean'], 
    ],
  },
  theme: 'snow', 
};
</script>

<style scoped>
.wysiwyg-editor {
  min-height: 200px;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 10px;
}

.wysiwyg-editor .ql-picker.ql-size .ql-picker-item[data-value="small"]::before {
  content: 'Pequeno';
}

.wysiwyg-editor .ql-picker.ql-size .ql-picker-item[data-value="large"]::before {
  content: 'Grande';
}

.wysiwyg-editor .ql-picker.ql-size .ql-picker-item[data-value="huge"]::before {
  content: 'Enorme';
}

.wysiwyg-editor .ql-picker.ql-size .ql-picker-item[data-value="false"]::before {
  content: 'Normal';
}

.wysiwyg-editor .ql-picker.ql-size .ql-picker-label[data-value="false"]::before {
  content: 'Normal';
}
</style>
