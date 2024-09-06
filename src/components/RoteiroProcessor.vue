<script setup lang="ts">
import Roteiro from '@/models/roteiro';
import axios from '@/plugins/axios';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { ref } from 'vue';

const store = useRoteiroStore();

const props = defineProps<{
    roteiro: {
        titulo: string;
        subtitulo?: string;
        slides: { titulo: string; subtitulo?: string; conteudo: string }[];
    }
}>();

export interface RoteiroProps {
  codRoteiroPresidente?: number
}

const slidesData = ref<{ titulo: string; subtitulo?: string; conteudo: string }[]>([]);

slidesData.value = props.roteiro.slides.map(slide => ({
    titulo: slide.titulo,
    subtitulo: slide.subtitulo,
    conteudo: slide.conteudo
}));

const emit = defineEmits<{
    (e: 'slides-ready', data: typeof slidesData.value): void
}>();

emit('slides-ready', slidesData.value);
</script>