<script lang="ts" setup>
import { defineProps, defineEmits, ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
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
import TextAlign from '@tiptap/extension-text-align';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faFont, faFillDrip, faListOl, faListUl, faAlignRight, faAlignLeft, faAlignCenter, faAlignJustify, faEraser } from '@fortawesome/free-solid-svg-icons';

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

const emit = defineEmits(['keyup', 'update:modelValue']);
const valor = defineModel<string>({ required: true });
const editor = ref<Editor | null>(null);

const showTextColorPicker = ref(false);
const showBgColorPicker = ref(false);

const toggleTextColorPicker = (): void => {
  showTextColorPicker.value = !showTextColorPicker.value;
  showBgColorPicker.value = false;
};

const toggleBgColorPicker = (): void => {
  showBgColorPicker.value = !showBgColorPicker.value;
  showTextColorPicker.value = false;
};

const closeColorPickers = (event: MouseEvent): void => {
  if (!(event.target as HTMLElement).closest('.color-picker-container')) {
    showTextColorPicker.value = false;
    showBgColorPicker.value = false;
  }
};

const setTextColor = (color: string): void => {
  if (editor.value) {
    editor.value.chain().focus().setColor(color).run();
    showTextColorPicker.value = false;
  }
};

const setBgColor = (color: string): void => {
  if (editor.value) {
    editor.value.chain().focus().toggleHighlight({ color }).run();
    showBgColorPicker.value = false;
  }
};

const clearFormatting = (): void => {
  if (!editor.value) return;

  editor.value.chain().focus().clearNodes().unsetAllMarks().run();
};

onMounted(async () => {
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
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] })
    ],
    content: valor,
    onUpdate: (): void => {
      if (editor.value) {
        const html = editor.value.getHTML();
        if (valor.value !== html) {
          valor.value = html;
          emit('update:modelValue', editor.value.getHTML());
          emit('keyup', html);
        }
      }
    }
  });
  document.addEventListener('click', closeColorPickers);
  await nextTick();

  if (valor.value) {
    editor.value?.commands.setContent(valor.value, false);
  }
});

watch(valor, (newValue) => {
  const currentContent = editor.value?.getHTML();
  if (newValue !== currentContent) {
    editor.value?.commands.setContent(newValue);
  }
});

onUnmounted(() => {
  editor.value?.destroy();
  document.removeEventListener('click', closeColorPickers);
});

const predefinedColors = [
  '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef', '#f3f3f3', '#ffffff', 
  '#980000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#0000ff', '#9900ff', '#ff00ff', 
  '#e6b8af', '#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#c9daf8', '#cfe2f3', '#d9d2e9', '#ead1dc', 
  '#dd7e6b', '#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#9fc5e8', '#b4a7d6', '#d5a6bd', 
  '#cc4125', '#e06666', '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#6d9eeb', '#6fa8dc', '#8e7cc3', '#c27ba0', 
  '#a61c00', '#cc0000', '#e69138', '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#3d85c6', '#674ea7', '#a64d79'
];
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

      <div class="color-picker-container">
        <button 
          v-tooltip="'Cor do texto'" 
          class="color-button" 
          @click="toggleTextColorPicker"
        >
          <FontAwesomeIcon :icon="faFont" />
        </button>
        <div 
          v-if="showTextColorPicker" 
          class="color-picker"
        >
          <div class="color-grid">
            <button
              v-for="color in predefinedColors"
              :key="'text-' + color"
              :style="{ backgroundColor: color }"
              @click="setTextColor(color)"
            />
          </div>
        </div>
      </div>

      <div class="color-picker-container">
        <button 
          v-tooltip="'Cor de fundo'" 
          class="color-button" 
          @click="toggleBgColorPicker"
        >
          <FontAwesomeIcon :icon="faFillDrip" />
        </button>
        <div 
          v-if="showBgColorPicker" 
          class="color-picker"
        >
          <div class="color-grid">
            <button
              v-for="color in predefinedColors"
              :key="'bg-' + color"
              :style="{ backgroundColor: color }"
              @click="setBgColor(color)"
            />
          </div>
        </div>
      </div>
      <button 
        v-tooltip="'Lista numerada'" 
        @click="editor.chain().focus().toggleOrderedList().run()"
      >
        <FontAwesomeIcon :icon="faListOl" />
      </button>
      <button 
        v-tooltip="'Lista com marcadores'" 
        @click="editor.chain().focus().toggleBulletList().run()"
      >
        <FontAwesomeIcon :icon="faListUl" />
      </button>
      <button 
        v-tooltip="'Alinhar à esquerda'" 
        @click="editor.chain().focus().setTextAlign('left').run()"
      >
        <FontAwesomeIcon :icon="faAlignLeft" />
      </button>
      <button 
        v-tooltip="'Centralizar texto'" 
        @click="editor.chain().focus().setTextAlign('center').run()"
      >
        <FontAwesomeIcon :icon="faAlignCenter" />
      </button>
      <button 
        v-tooltip="'Alinhar à direita'" 
        @click="editor.chain().focus().setTextAlign('right').run()"
      >
        <FontAwesomeIcon :icon="faAlignRight" />
      </button>
      <button 
        v-tooltip="'Justificar texto'" 
        @click="editor.chain().focus().setTextAlign('justify').run()"
      >
        <FontAwesomeIcon :icon="faAlignJustify" />
      </button>   
      <button 
        v-tooltip="'Remover formatação'" 
        @click="clearFormatting"
      >
        <FontAwesomeIcon :icon="faEraser" />
      </button>   
    </div>

    <EditorContent 
      v-if="editor" 
      :id="props.id" 
      :disabled="props.disabled" 
      :editor?="editor" 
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
  width: 100%;
}

.toolbar {
  display: flex;
  gap: 12px;
  padding: 4px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}
.toolbar button {
  border: none;
  background: none;
  padding: 4px;
  cursor: pointer;
  font-size: 1rem;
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
.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(200, 200, 200, 0.5); /* Cinza claro semi-transparente */
  cursor: not-allowed;
  border-radius: 4px;
}

.color-picker-container {
  position: relative;
}

.color-button {
  background: white;
  border: 1px solid #ccc;
  padding: 5px 10px;
  cursor: pointer;
  border-radius: 4px;
}

.color-picker {
  position: absolute;
  top: 40px;
  left: 0;
  background: white;
  padding: 5px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(10, 20px);
  gap: 4px;
}

.color-grid button {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid #ccc;
  cursor: pointer;
}

.color-grid button:hover {
  border: 2px solid black;
}
.color-button img {
  width: 20px;
  height: 20px;
}

.editor-content {
  min-height: 100px;
  cursor: text; 
}
</style>
