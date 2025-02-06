<script lang="ts" setup>
import { defineProps, defineEmits, ref, onMounted, onUnmounted } from 'vue';
import { Editor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import Underline from '@tiptap/extension-underline';
import Strike from '@tiptap/extension-strike';
import Heading from '@tiptap/extension-heading';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import Blockquote from '@tiptap/extension-blockquote';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';

export interface EstilizadorTextoProps {
  id: string;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<EstilizadorTextoProps>(), {
  placeholder: 'Digite aqui...',
  rows: 4,
});

const emit = defineEmits(['keyup', 'blur', 'click']);
const valor = defineModel<string>({ required: true });

const editor = ref<Editor | null>(null);

onMounted(() => {
  editor.value = new Editor({
    extensions: [
      StarterKit,
      Bold,
      Italic,
      Underline,
      Strike,
      Heading.configure({ levels: [1, 2, 3] }),
      BulletList,
      OrderedList,
      ListItem,
      Blockquote,
      TextStyle,
      Color.configure({ types: ['textStyle'] }),
      Highlight.configure({ multicolor: true })
    ],
    content: valor.value,
    editable: !props.disabled,
    onUpdate: (): void => {
      if (editor.value) {
        const html = editor.value.getHTML();
        if (valor.value !== html) {
          valor.value = html;
          emit('keyup', html);
        }
      }
    },
  });
});

onUnmounted(() => {
  editor.value?.destroy();
});
</script>

<template>
  <div class="editor-container">
    <div 
      v-if="editor" 
      class="toolbar"
    >
      <button 
        v-tooltip="'Negrito'"          
        :class="{ active: editor.isActive('bold') }"
        @click="editor.chain().focus().toggleBold().run()"
      >
        <b>B</b>
      </button>
      <button 
        v-tooltip="'Itálico'" 
        :class="{ active: editor.isActive('italic') }" 
        @click="editor.chain().focus().toggleItalic().run()"
      >
        <i>I</i>
      </button>
      <button 
        v-tooltip="'Sublinhado'" 
        :class="{ active: editor.isActive('underline') }"
        @click="editor.chain().focus().toggleUnderline().run()"
      >
        <u>U</u>
      </button>
      <button 
        v-tooltip="'Riscado'" 
        :class="{ active: editor.isActive('strike') }"
        @click="editor.chain().focus().toggleStrike().run()" 
      >
        <s>S</s>
      </button>
      <button 
        v-tooltip="'Lista não ordenada'"
        :class="{ active: editor.isActive('bulletList') }" 
        @click="editor.chain().focus().toggleBulletList().run()" 
      >
        • Lista
      </button>
      <button 
        v-tooltip="'Lista ordenada'"  
        :class="{ active: editor.isActive('orderedList') }"
        @click="editor.chain().focus().toggleOrderedList().run()"
      >
        1. Lista
      </button>
      <button 
        v-tooltip="'Citação'" 
        :class="{ active: editor.isActive('blockquote') }"
        @click="editor.chain().focus().toggleBlockquote().run()"
      >
        ❝ Citação
      </button>
      <input v-tooltip="'Cor do texto'" type="color" @input="(e) => editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()" />
      <input v-tooltip="'Cor de fundo'" type="color" @input="(e) => editor.chain().focus().toggleHighlight({ color: (e.target as HTMLInputElement).value }).run()" />
      <button 
        v-tooltip="'Parágrafo'"         
        :class="{ active: editor.isActive('paragraph') }"
        @click="editor.chain().focus().setParagraph().run()"
      >
        ¶ Parágrafo
      </button>
      <button 
        v-tooltip="'Título H1'" 
        :class="{ active: editor.isActive('heading', { level: 1 }) }"
        @click="editor.chain().focus().toggleHeading({ level: 1 }).run()" 
      >
        H1
      </button>
      <button 
        v-tooltip="'Título H2'"
        :class="{ active: editor.isActive('heading', { level: 2 }) }" 
        @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" 
      >
        H2
      </button>
      <button 
        v-tooltip="'Título H3'"
        :class="{ active: editor.isActive('heading', { level: 3 }) }" 
        @click="editor.chain().focus().toggleHeading({ level: 3 }).run()" 
      >
        H3
      </button>
    </div>
    <EditorContent 
      v-if="editor" 
      :id="props.id"
      :editor="editor" 
    />
    <div 
      v-if="props.disabled" 
      class="overlay" 
    />
  </div>
</template>

<style scoped>
.editor-container {
  position: relative;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #fff;
  min-height: v-bind("`${props.rows * 24}px`");
}
.toolbar {
  display: flex;
  gap: 8px;
  padding: 8px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}
.toolbar button {
  border: none;
  background: none;
  padding: 8px;
  cursor: pointer;
  font-size: 14px;
}
.toolbar button:hover {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 4px;
}
.toolbar button.active {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}
.toolbar input[type="color"] {
  border: none;
  cursor: pointer;
  width: 30px;
  height: 30px;
  padding: 0;
  background: transparent;
}
</style>
