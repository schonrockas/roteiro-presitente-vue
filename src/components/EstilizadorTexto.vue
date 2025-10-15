<script lang="ts" setup>
import {
    faAlignCenter,
    faAlignJustify,
    faAlignLeft,
    faAlignRight,
    faEraser,
    faFillDrip,
    faFont,
    faListOl,
    faListUl,
    faTable,
    faTextHeight,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import StarterKit from '@tiptap/starter-kit';
import { Editor, EditorContent } from '@tiptap/vue-3';
import { Extension } from '@tiptap/core';
import { BButton, BFormCheckbox, BFormInput, BModal, BTooltip } from 'bootstrap-vue-next';
import { NodeSelection, Plugin, PluginKey } from 'prosemirror-state';
import { TableSelection } from 'prosemirror-tables';
import FontSize from 'tiptap-extension-font-size';
import {
    computed,
    defineEmits,
    defineProps,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';

// Tipos simplificados para TipTap (usando any para compatibilidade com API interna)
/* eslint-disable @typescript-eslint/no-explicit-any */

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

const emit = defineEmits(['keyup', 'update:modelValue', 'blur']);
const valor = defineModel<string>({ required: true });
const editor = ref<Editor | null>(null);

const showTextColorPicker = ref(false);
const showBgColorPicker = ref(false);

const showLinkInput = ref(false);
const linkUrl = ref('');

const currentLink = ref<string | null>(null);
const showLinkActions = ref(false);

const tableInteractionsExtension = Extension.create({
    name: 'tableInteractionsExtension',
    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: new PluginKey('tableInteractionsExtension'),
                props: {
                    handleDOMEvents: {
                        mousedown(view, event: MouseEvent) {
                            const target = event.target as HTMLElement | null;
                            if (!target) return false;

                            const tableElement = target.tagName === 'TABLE'
                                ? target
                                : target.closest('table');

                            if (!tableElement) return false;

                            const clickedInsideCell = Boolean(target.closest('td, th'));
                            if (clickedInsideCell) {
                                return false;
                            }

                            try {
                                const pos = view.posAtDOM(tableElement, 0);
                                const tr = view.state.tr.setSelection(
                                    NodeSelection.create(view.state.doc, pos)
                                );
                                view.dispatch(tr);
                                view.focus();
                                event.preventDefault();
                                return true;
                            } catch (error) {
                                return false;
                            }
                        },
                    },
                    handleKeyDown(view, event) {
                        const { state } = view;
                        const { selection, schema } = state;
                        const tableType = schema.nodes.table;

                        if (!tableType) {
                            return false;
                        }

                        const isBackspace = event.key === 'Backspace';
                        const isDelete = event.key === 'Delete';

                        if (!isBackspace && !isDelete) {
                            return false;
                        }

                        if (selection instanceof NodeSelection && selection.node.type === tableType) {
                            event.preventDefault();
                            view.dispatch(state.tr.deleteSelection());
                            return true;
                        }

                        if (selection instanceof TableSelection) {
                            event.preventDefault();
                            view.dispatch(state.tr.deleteSelection());
                            return true;
                        }

                        if (!selection.empty) {
                            return false;
                        }

                        const resolvedPos = selection.$from;

                        if (resolvedPos.parent.type.spec.tableRole) {
                            return false;
                        }

                        const nodeBefore = resolvedPos.nodeBefore;
                        const nodeAfter = resolvedPos.nodeAfter;
                        const adjacentNode = isBackspace ? nodeBefore : nodeAfter;

                        if (!adjacentNode || adjacentNode.type !== tableType) {
                            return false;
                        }

                        event.preventDefault();

                        const basePos = resolvedPos.pos;
                        const tablePos = isBackspace
                            ? Math.max(0, basePos - adjacentNode.nodeSize)
                            : basePos;

                        const tr = state.tr.setSelection(
                            NodeSelection.create(state.doc, tablePos)
                        );

                        view.dispatch(tr.deleteSelection());
                        return true;
                    },
                },
            }),
        ];
    },
});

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

const selectedTextColor = ref('#000000');

const setTextColor = (color: string): void => {
    if (editor.value) {
        editor.value.chain().focus().setColor(color).run();
        selectedTextColor.value = color;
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

const minHeight = computed(() => `${props.rows * 1.5}em`);
const maxHeight = ref(`${props.rows * 1.5}em`);

// Função para extrair formatação de seleção de texto
const extractFormattingFromSelection = (state: any, from: number, to: number): { fontSizes: Set<string>, colors: Set<string>, hasMultipleFontSizes: boolean } => {
    const fontSizes = new Set<string>();
    const colors = new Set<string>();

    state.doc.nodesBetween(from, to, (node: any) => {
        // Se é um nó de texto, verificar se tem formatação
        if (node.type.name === 'text') {
            let hasTextStyleMark = false;

            node.marks.forEach((mark: any) => {
                if (mark.type.name === 'textStyle') {
                    hasTextStyleMark = true;

                    if (mark.attrs.color) {
                        colors.add(mark.attrs.color);
                    }
                    if (mark.attrs.fontSize) {
                        const fontSize = mark.attrs.fontSize.replace('px', '');
                        fontSizes.add(fontSize);
                    } else {
                        // TextStyle sem fontSize = usa o padrão do editor
                        fontSizes.add('32');
                    }
                }
            });

            // Se o nó de texto não tem textStyle, usa o tamanho padrão
            if (!hasTextStyleMark) {
                fontSizes.add('32');
            }
        }
    });

    const hasMultipleFontSizes = fontSizes.size > 1;

    return { fontSizes, colors, hasMultipleFontSizes };
};

// Função para extrair formatação da posição do cursor
const extractFormattingFromCursor = (state: any, from: number): { foundColor: string, foundFontSize: string } => {
    let foundColor = '#000000';
    let foundFontSize = '32';

    const checkPositions: number[] = [];
    if (from > 0) checkPositions.push(from - 1);
    if (from < state.doc.content.size) checkPositions.push(from);

    for (const pos of checkPositions) {
        const resolvedPos = state.doc.resolve(pos);
        const marks = resolvedPos.marks();

        marks.forEach((mark: any) => {
            if (mark.type.name === 'textStyle') {
                if (mark.attrs.color) {
                    foundColor = mark.attrs.color;
                }
                if (mark.attrs.fontSize) {
                    foundFontSize = mark.attrs.fontSize.replace('px', '');
                }
            }
        });

        // Se encontrou formatação, parar de procurar
        if (foundFontSize !== '32' || foundColor !== '#000000') {
            break;
        }
    }

    return { foundColor, foundFontSize };
};

// Função para verificar links na seleção
const checkLinksInSelection = (state: any, from: number, to: number): string | null => {
    let foundLink: string | null = null;

    state.doc.nodesBetween(from, to, (node: any) => {
        node.marks.forEach((mark: any) => {
            if (mark.type.name === 'link') {
                foundLink = mark.attrs.href || null;
            }
        });
    });

    return foundLink;
};

// Função principal para lidar com atualizações de seleção
const handleSelectionUpdate = (): void => {
    if (!editor.value) return;

    const { state } = editor.value;
    const { from, to, empty } = state.selection;

    let foundColor = '#000000';
    let foundFontSize = '32';

    if (!empty && from !== to) {
        // Para seleção de texto
        const { fontSizes, colors, hasMultipleFontSizes } = extractFormattingFromSelection(state, from, to);

        // Se há múltiplos tamanhos de fonte, deixar em branco (como no Word)
        if (hasMultipleFontSizes) {
            foundFontSize = ''; // Estado indeterminado
        } else if (fontSizes.size === 1) {
            foundFontSize = Array.from(fontSizes)[0];
        }
        // Se não há nenhum tamanho específico, manter o padrão
        if (fontSizes.size === 0) {
            foundFontSize = '32';
        }

        // Mesma lógica para cores - se há múltiplas cores, manter a primeira
        if (colors.size === 1) {
            foundColor = Array.from(colors)[0];
        } else if (colors.size > 1) {
            foundColor = Array.from(colors)[0] || '#000000';
        }
    } else {
        // Para cursor posicionado (sem seleção)
        const cursorFormatting = extractFormattingFromCursor(state, from);
        foundColor = cursorFormatting.foundColor;
        foundFontSize = cursorFormatting.foundFontSize;
    }

    selectedTextColor.value = foundColor;
    selectedFontSize.value = foundFontSize;

    // Verificar links
    currentLink.value = null;
    showLinkActions.value = false;

    const linkCheckFrom = empty ? Math.max(0, from - 1) : from;
    const linkCheckTo = empty ? from : to;

    const foundLink = checkLinksInSelection(state, linkCheckFrom, linkCheckTo);
    if (foundLink) {
        currentLink.value = foundLink;
        showLinkActions.value = true;
    }
};

onMounted(async () => {
    editor.value = new Editor({
        extensions: [
            tableInteractionsExtension,
            StarterKit,
            Underline,
            FontSize,
            Color.configure({ types: ['textStyle'] }),
            Highlight.configure({ multicolor: true }),
            TextStyle.configure(),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Table.configure({
                resizable: true,
            }),
            TableRow,
            TableCell,
            TableHeader,
            Link.configure({ openOnClick: true }),
        ],
        content: valor.value || '<p><br></p>'.repeat(props.rows),
        onUpdate: (): void => {
            if (editor.value) {
                const html = editor.value.getHTML();
                if (valor.value !== html) {
                    valor.value = html;
                    emit('keyup', html);
                }
            }
        },
        onBlur: (): void => {
            emit('blur');
        },
    });
    document.addEventListener('click', closeColorPickers);
    await nextTick();

    if (valor.value) {
        editor.value?.commands.setContent(valor.value, false);
    }
    editor.value?.on('selectionUpdate', handleSelectionUpdate);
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
    '#000000',
    '#434343',
    '#666666',
    '#999999',
    '#b7b7b7',
    '#cccccc',
    '#d9d9d9',
    '#efefef',
    '#f3f3f3',
    '#ffffff',
    '#980000',
    '#ff0000',
    '#ff9900',
    '#ffff00',
    '#00ff00',
    '#00ffff',
    '#4a86e8',
    '#0000ff',
    '#9900ff',
    '#ff00ff',
    '#e6b8af',
    '#f4cccc',
    '#fce5cd',
    '#fff2cc',
    '#d9ead3',
    '#d0e0e3',
    '#c9daf8',
    '#cfe2f3',
    '#d9d2e9',
    '#ead1dc',
    '#dd7e6b',
    '#ea9999',
    '#f9cb9c',
    '#ffe599',
    '#b6d7a8',
    '#a2c4c9',
    '#a4c2f4',
    '#9fc5e8',
    '#b4a7d6',
    '#d5a6bd',
    '#cc4125',
    '#e06666',
    '#f6b26b',
    '#ffd966',
    '#93c47d',
    '#76a5af',
    '#6d9eeb',
    '#6fa8dc',
    '#8e7cc3',
    '#c27ba0',
    '#a61c00',
    '#cc0000',
    '#e69138',
    '#f1c232',
    '#6aa84f',
    '#45818e',
    '#3c78d8',
    '#3d85c6',
    '#674ea7',
    '#a64d79',
];

const selectedFontSize = ref('32');
const fontSizes = [
    '', // Opção vazia para estado indeterminado (múltiplos tamanhos)
    '10',
    '12',
    '14',
    '16',
    '18',
    '20',
    '24',
    '28',
    '32',
    '36',
    '40',
];

const setFontSize = (): void => {
    if (editor.value && selectedFontSize.value !== '') {
        editor.value
            .chain()
            .focus()
            .setFontSize(selectedFontSize.value + 'px')
            .run();
    }
};

const moveCursorToEnd = (event: MouseEvent): void => {
    if (!editor.value) return;

    const target = event.target as HTMLElement;

    if (target.classList.contains('editor-content')) {
        nextTick(() => {
            editor.value?.commands.focus('end');
        });
    }
};

const startResizing = (event: MouseEvent): void => {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = parseInt(maxHeight.value, 10);

    const onMouseMove = (moveEvent: MouseEvent): void => {
        const newHeight = startHeight + (moveEvent.clientY - startY);
        if (newHeight >= parseInt(minHeight.value, 10)) {
            maxHeight.value = `${newHeight}px`;
        }
    };

    const onMouseUp = (): void => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
};

// Estados para o modal de configuração de tabela
const showTableModal = ref(false);
const tableRows = ref(3);
const tableCols = ref(3);
const tableWithHeader = ref(true);

const addTable = (): void => {
    showTableModal.value = true;
};

const insertTableWithConfig = (): void => {
    if (editor.value) {
        editor.value
            .chain()
            .focus()
            .insertTable({
                rows: tableRows.value,
                cols: tableCols.value,
                withHeaderRow: tableWithHeader.value
            })
            .run();
    }
    showTableModal.value = false;
};

const cancelTableInsert = (): void => {
    showTableModal.value = false;
    // Reset para valores padrão
    tableRows.value = 3;
    tableCols.value = 3;
    tableWithHeader.value = true;
};

const addLink = (): void => {
    if (!showLinkInput.value) {
        linkUrl.value = 'https://';
        showLinkInput.value = true;
    } else {
        showLinkInput.value = false;
    }

    showTextColorPicker.value = false;
    showBgColorPicker.value = false;
};

const confirmLink = (): void => {
    if (!editor.value || !linkUrl.value) return;

    editor.value
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: linkUrl.value })
        .run();
    showLinkInput.value = false;
    linkUrl.value = '';
};

const transformText = (type: 'uppercase' | 'lowercase'): void => {
    if (!editor.value) return;

    const { state } = editor.value;
    const { from, to } = state.selection;
    const text = state.doc.textBetween(from, to, '\n');

    let transformedText =
        type === 'uppercase' ? text.toUpperCase() : text.toLowerCase();

    editor.value
        .chain()
        .focus()
        .insertContentAt({ from, to }, transformedText)
        .run();
};

const editLink = (): void => {
    if (!editor.value || !currentLink.value) return;

    linkUrl.value = currentLink.value;
    showLinkInput.value = true;
    showLinkActions.value = false;
};

const removeLink = (): void => {
    if (!editor.value) return;

    editor.value.chain().focus().unsetLink().run();
    currentLink.value = null;
    showLinkActions.value = false;
};

const hoveredLink = ref<string | null>(null);
const linkTooltipPosition = ref({ top: 0, left: 0 });
const showHoveredTooltip = ref(false);

const handleMouseMove = (event: MouseEvent): void => {
    if (!editor.value) return;

    const view = editor.value.view;
    const pos = view.posAtCoords({ left: event.clientX, top: event.clientY });

    if (!pos) {
        hoveredLink.value = null;
        showHoveredTooltip.value = false;
        return;
    }

    let foundLink: string | null = null;

    view.state.doc.nodesBetween(pos.pos, pos.pos, (node) => {
        node.marks.forEach((mark) => {
            if (mark.type.name === 'link') {
                foundLink = mark.attrs.href;
            }
        });
    });

    if (foundLink) {
        hoveredLink.value = foundLink;
        linkTooltipPosition.value = {
            top: event.clientY + 10,
            left: event.clientX + 10,
        };
        showHoveredTooltip.value = true;
    } else {
        showHoveredTooltip.value = false;
    }
};
</script>

<template>
    <div class="editor-container" @mousemove="handleMouseMove">
        <div v-if="editor" class="toolbar">
            <div class="font-size-container">
                <label for="font-size-select">
                    <FontAwesomeIcon :icon="faTextHeight" />
                </label>
                <select id="font-size-select" v-model="selectedFontSize" @change="setFontSize">
                    <option v-for="size in fontSizes" :key="size" :value="size">
                        {{ size === '' ? '—' : size }}
                    </option>
                </select>
            </div>
            <button :class="{ active: editor.isActive('bold') }" @click="editor.chain().focus().toggleBold().run()">
                <BTooltip text="Negrito">
                    <b>Negrito</b>
                </BTooltip>
                <b>B</b>
            </button>
            <button :class="{ active: editor.isActive('italic') }" @click="editor.chain().focus().toggleItalic().run()">
                <BTooltip text="Itálico">
                    <b>Itálico</b>
                </BTooltip>
                <i>I</i>
            </button>
            <button :class="{ active: editor.isActive('underline') }"
                @click="editor.chain().focus().toggleUnderline().run()">
                <BTooltip text="Sublinhado">
                    <b>Sublinhado</b>
                </BTooltip>
                <u>U</u>
            </button>

            <div class="color-picker-container">
                <button class="color-button" :style="{ borderBottom: `4px solid ${selectedTextColor}` }"
                    @click="toggleTextColorPicker">
                    <BTooltip text="Cor do Texto">
                        <b>Cor do texto</b>
                    </BTooltip>
                    <FontAwesomeIcon :icon="faFont" />
                </button>
                <div v-if="showTextColorPicker" class="color-picker">
                    <div class="color-grid">
                        <button v-for="color in predefinedColors" :key="'text-' + color"
                            :style="{ backgroundColor: color }" @click="setTextColor(color)" />
                    </div>
                </div>
            </div>

            <div class="color-picker-container">
                <button class="color-button" @click="toggleBgColorPicker">
                    <BTooltip text="Cor de Destaque">
                        <b>Cor de destaque</b>
                    </BTooltip>
                    <FontAwesomeIcon :icon="faFillDrip" />
                </button>
                <div v-if="showBgColorPicker" class="color-picker">
                    <div class="color-grid">
                        <button v-for="color in predefinedColors" :key="'bg-' + color"
                            :style="{ backgroundColor: color }" @click="setBgColor(color)" />
                    </div>
                </div>
            </div>
            <button @click="editor.chain().focus().toggleOrderedList().run()">
                <BTooltip text="Lista numerada">
                    <b>Lista numerada</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faListOl" />
            </button>
            <button @click="editor.chain().focus().toggleBulletList().run()">
                <BTooltip text="Lista com Marcadores">
                    <b>Lista com marcadores</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faListUl" />
            </button>
            <button @click="editor.chain().focus().setTextAlign('left').run()">
                <BTooltip text="Alinhar à esquerda">
                    <b>Alinhar à esquerda</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faAlignLeft" />
            </button>
            <button @click="editor.chain().focus().setTextAlign('center').run()">
                <BTooltip text="Centralizar texto">
                    <b>Centralizar texto</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faAlignCenter" />
            </button>
            <button @click="editor.chain().focus().setTextAlign('right').run()">
                <BTooltip text="Alinhar à direita">
                    <b>Alinhar à direita</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faAlignRight" />
            </button>
            <button @click="editor.chain().focus().setTextAlign('justify').run()">
                <BTooltip text="Justificar texto">
                    <b>Justificar texto</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faAlignJustify" />
            </button>
            <button @click="addTable">
                <BTooltip text="Adicionar Tabela">
                    <b>Adicionar Tabela</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faTable" />
            </button>
            <button @click="addLink">
                <BTooltip text="Adicionar Link">
                    <b>Adicionar Link</b>
                </BTooltip>
                <FontAwesomeIcon icon="link" />
            </button>
            <button @click="transformText('uppercase')">
                <BTooltip text="Converter para Maiúsculas">
                    <b>Maiúsculas</b>
                </BTooltip>
                <span class="text-uppercase-icon">A</span>
            </button>

            <button @click="transformText('lowercase')">
                <BTooltip text="Converter para Minúsculas">
                    <b>Minúsculas</b>
                </BTooltip>
                <span class="text-lowercase-icon">a</span>
            </button>
            <button PFRYGZ="'Remover formatação'" @click="clearFormatting">
                <BTooltip text="Remover formatação">
                    <b>Remover formatação</b>
                </BTooltip>
                <FontAwesomeIcon :icon="faEraser" />
            </button>
        </div>

        <div v-if="showLinkInput" class="link-input-bar">
            <input v-model="linkUrl" type="text" placeholder="https://" @keydown.enter.prevent="confirmLink">
            <button class="btn-primary" @click="confirmLink">
                OK
            </button>
            <button class="btn-secondary" @click="showLinkInput = false">
                Cancelar
            </button>
        </div>
        <div v-if="showLinkActions && currentLink" class="link-tooltip">
            <span class="link-text">{{ currentLink }}</span>
            <button @click="editLink">
                Editar
            </button>
            <button @click="removeLink">
                Remover
            </button>
        </div>
        <EditorContent v-if="editor" :id="props.id" :disabled="props.disabled" :editor="editor" class="editor-content"
            :style="{ maxHeight: maxHeight }" @click="moveCursorToEnd" />

        <div class="resizer" @mousedown="startResizing">
            ⬍
        </div>
        <div v-if="props.disabled" class="overlay" />
        <div v-if="showHoveredTooltip && hoveredLink" class="hovered-link-tooltip" :style="{
            top: `${linkTooltipPosition.top}px`,
            left: `${linkTooltipPosition.left}px`,
        }">
            {{ hoveredLink }}
        </div>

        <!-- Modal para configuração de tabela -->
        <BModal v-model="showTableModal" title="Configurar Tabela" centered hide-footer>
            <div class="mb-3">
                <label for="table-rows" class="form-label">Número de linhas:</label>
                <BFormInput id="table-rows" v-model.number="tableRows" type="number" min="1" max="20"
                    class="form-control" />
            </div>

            <div class="mb-3">
                <label for="table-cols" class="form-label">Número de colunas:</label>
                <BFormInput id="table-cols" v-model.number="tableCols" type="number" min="1" max="10"
                    class="form-control" />
            </div>

            <div class="mb-3">
                <BFormCheckbox v-model="tableWithHeader" class="form-check">
                    Incluir linha de cabeçalho
                </BFormCheckbox>
            </div>

            <div class="d-flex justify-content-end gap-2">
                <BButton variant="secondary" @click="cancelTableInsert">
                    Cancelar
                </BButton>
                <BButton variant="primary" @click="insertTableWithConfig">
                    Inserir Tabela
                </BButton>
            </div>
        </BModal>
    </div>
</template>

<style scoped>
.hovered-link-tooltip {
    position: fixed;
    background: #333;
    color: white;
    padding: 6px 10px;
    border-radius: 4px;
    font-size: 13px;
    z-index: 9999;
    pointer-events: none;
    white-space: nowrap;
}

.editor-content :deep(a) {
    cursor: pointer !important;
    text-decoration: underline;
}

.editor-container {
    position: relative;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-family: Arial, sans-serif;
    background: #fff;
    font-size: 32px;
    width: 100%;
    display: flex;
    flex-direction: column;
    min-height: v-bind(minHeight);
}

.editor-content-wrapper {
    flex-grow: 1;
    cursor: text;
}

.ProseMirror [style] {
    font-size: inherit !important;
}

.editor-content {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    border: 1px solid #ccc;
    border-radius: 4px;
    cursor: text;
    min-height: 150px;
    resize: none;
    box-sizing: border-box;
    padding: 8px;
    line-height: 1.5;
}

.tiptap-ProseMirror {
    height: 100%;
    width: 100%;
}

.editor-content::-webkit-scrollbar {
    width: 8px;
}

.editor-content::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
}

.editor-content::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 4px;
}

.editor-content::-webkit-scrollbar-thumb:hover {
    background: #555;
}

.text-uppercase-icon {
    font-size: 18px;
    font-weight: bold;
    text-transform: uppercase;
}

.text-lowercase-icon {
    font-size: 18px;
    font-weight: bold;
    text-transform: lowercase;
}

.resizer {
    width: 100%;
    height: 5px;
    background: #ddd;
    cursor: ns-resize;
    text-align: center;
    font-size: 10px;
    color: #555;
    user-select: none;
}

.toolbar {
    display: flex;
    gap: 12px;
    padding: 4px;
    border-bottom: 1px solid #ecebeb;
    border-radius: 10px;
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

.overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(200, 200, 200, 0.5);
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

.font-size-container {
    display: flex;
    align-items: center;
    gap: 4px;
}

.font-size-container select {
    border: 1px solid #ccc;
    padding: 1px;
    font-size: 14px;
}

.toolbar svg {
    color: #646363 !important;
    fill: #646363 !important;
}

table {
    border-collapse: collapse;
    margin: 0;
    overflow: hidden;
    table-layout: fixed;
    width: 100%;
    border-width: 1px;

    td,
    th {
        border: 1px solid #555 !important;
        border-width: 1px;
        box-sizing: border-box;
        min-width: 1em;
        padding: 6px 8px;
        position: relative;
        vertical-align: center;
        text-align: center !important;

        >* {
            margin-bottom: 0;
        }
    }

    th {
        background-color: var(--gray-1);
        font-weight: bold;
        text-align: left;
        border-width: 1px;
    }

    .selectedCell:after {
        background: var(--gray-2);
        content: '';
        left: 0;
        right: 0;
        top: 0;
        bottom: 0;
        pointer-events: none;
        position: absolute;
        z-index: 2;
    }

    .column-resize-handle {
        background-color: var(--purple);
        bottom: -2px;
        pointer-events: none;
        position: absolute;
        right: -2px;
        top: 0;
        width: 4px;
    }
}

thead,
tbody,
tfoot,
tr,
td,
th {
    border-color: inherit;
    border-style: solid;
    border-width: 1px !important;
}

.link-input-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-top: 1px solid #ddd;
    background-color: #f9f9f9;
    margin-bottom: 4px;
}

.link-input-bar input {
    flex: 1;
    padding: 6px 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 14px;
    min-width: 250px;
}

.link-input-bar button {
    padding: 6px 12px;
    font-size: 14px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}

.link-tooltip {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 6px 12px;
    margin-top: 4px;
    background: #f0f0f0;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 14px;
}

.link-tooltip .link-text {
    color: #007bff;
    text-decoration: underline;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 300px;
}

.link-tooltip button {
    background-color: #eee;
    border: none;
    border-radius: 4px;
    padding: 4px 8px;
    cursor: pointer;
    font-size: 13px;
}

.link-tooltip button:hover {
    background-color: #ddd;
}
</style>
