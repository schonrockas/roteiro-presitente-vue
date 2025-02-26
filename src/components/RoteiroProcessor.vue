<script setup lang="ts">
import {ref} from 'vue';

const props = defineProps<{
  roteiro: {
    titulo: string;
    subtitulo?: string;
    slides: {titulo: string; subtitulo?: string; conteudo: string}[];
  };
}>();

export interface RoteiroProps {
  codRoteiroPresidente?: number;
}

const slidesData = ref<
  {titulo: string; subtitulo?: string; conteudo: string}[]
>([]);

slidesData.value = props.roteiro.slides.map((slide) => ({
  titulo: slide.titulo,
  subtitulo: slide.subtitulo,
  conteudo: slide.conteudo,
}));

const emit = defineEmits<{
  (e: 'slides-ready', data: typeof slidesData.value): void;
}>();

emit('slides-ready', slidesData.value);
</script>
