<script setup lang="ts">
import StarterKit from '@tiptap/starter-kit'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(
    defineProps<{
        modelValue: string
        label: string
        disabled?: boolean
        error?: string
        placeholder?: string
    }>(),
    {
        placeholder: 'Введите текст статьи...',
    },
)

const emit = defineEmits<{
    'update:modelValue': [value: string]
}>()

const editor = useEditor({
    content: props.modelValue,
    extensions: [StarterKit],
    editable: !props.disabled,
    editorProps: {
        attributes: {
            class: 'rich-editor__content',
            'data-placeholder': props.placeholder,
        },
    },
    onUpdate: ({ editor: currentEditor }) => {
        emit('update:modelValue', currentEditor.getHTML())
    },
})

watch(
    () => props.modelValue,
    value => {
        if (!editor.value) {
            return
        }

        if (editor.value.getHTML() === value) {
            return
        }

        editor.value.commands.setContent(value, { emitUpdate: false })
    },
)

watch(
    () => props.disabled,
    disabled => {
        editor.value?.setEditable(!disabled)
    },
)

onBeforeUnmount(() => {
    editor.value?.destroy()
})

function toggleBold() {
    editor.value?.chain().focus().toggleBold().run()
}

function toggleItalic() {
    editor.value?.chain().focus().toggleItalic().run()
}

function toggleHeading(level: 2 | 3) {
    editor.value?.chain().focus().toggleHeading({ level }).run()
}

function toggleBulletList() {
    editor.value?.chain().focus().toggleBulletList().run()
}

function toggleOrderedList() {
    editor.value?.chain().focus().toggleOrderedList().run()
}

function toggleBlockquote() {
    editor.value?.chain().focus().toggleBlockquote().run()
}

function undo() {
    editor.value?.chain().focus().undo().run()
}

function redo() {
    editor.value?.chain().focus().redo().run()
}
</script>

<template>
    <div
        class="rich-editor"
        :class="{
            'rich-editor--error': error,
            'rich-editor--disabled': disabled,
        }">
        <span class="rich-editor__label">{{ label }}</span>

        <div
            v-if="editor"
            class="rich-editor__box">
            <div
                class="rich-editor__toolbar"
                role="toolbar"
                aria-label="Форматирование текста">
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Жирный"
                    :disabled="disabled"
                    @click="toggleBold">
                    B
                </button>
                <button
                    type="button"
                    class="toolbar-btn toolbar-btn--italic"
                    title="Курсив"
                    :disabled="disabled"
                    @click="toggleItalic">
                    I
                </button>
                <span class="toolbar-divider" />
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Заголовок 2"
                    :disabled="disabled"
                    @click="toggleHeading(2)">
                    H2
                </button>
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Заголовок 3"
                    :disabled="disabled"
                    @click="toggleHeading(3)">
                    H3
                </button>
                <span class="toolbar-divider" />
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Маркированный список"
                    :disabled="disabled"
                    @click="toggleBulletList">
                    •
                </button>
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Нумерованный список"
                    :disabled="disabled"
                    @click="toggleOrderedList">
                    1.
                </button>
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Цитата"
                    :disabled="disabled"
                    @click="toggleBlockquote">
                    “
                </button>
                <span class="toolbar-divider" />
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Отменить"
                    :disabled="disabled"
                    @click="undo">
                    ↶
                </button>
                <button
                    type="button"
                    class="toolbar-btn"
                    title="Повторить"
                    :disabled="disabled"
                    @click="redo">
                    ↷
                </button>
            </div>

            <EditorContent
                class="rich-editor__editor"
                :editor="editor" />
        </div>

        <span
            v-if="error"
            class="rich-editor__error">
            {{ error }}
        </span>
    </div>
</template>

<style scoped>
.rich-editor {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
}

.rich-editor__label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
}

.rich-editor__box {
    overflow: hidden;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    background: #fff;
    transition: border-color 0.15s ease;
}

.rich-editor--error .rich-editor__box {
    border-color: #dc2626;
}

.rich-editor--disabled .rich-editor__box {
    background: #f3f4f6;
}

.rich-editor__toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem;
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
}

.toolbar-btn {
    min-width: 2rem;
    height: 2rem;
    padding: 0 0.5rem;
    border: 1px solid transparent;
    border-radius: 0.25rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: #374151;
    background: transparent;
    cursor: pointer;
}

.toolbar-btn--italic {
    font-style: italic;
}

.toolbar-btn:hover:not(:disabled) {
    background: #e5e7eb;
}

.toolbar-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.toolbar-divider {
    width: 1px;
    height: 1.25rem;
    margin: 0 0.25rem;
    background: #d1d5db;
}

.rich-editor__editor {
    min-height: 16rem;
}

.rich-editor__editor :deep(.tiptap) {
    min-height: 16rem;
    padding: 0.75rem 1rem;
    outline: none;
    color: #111827;
    line-height: 1.6;
}

.rich-editor__editor :deep(.tiptap p.is-editor-empty:first-child::before) {
    float: left;
    height: 0;
    color: #9ca3af;
    pointer-events: none;
    content: attr(data-placeholder);
}

.rich-editor__editor :deep(.tiptap h2) {
    margin: 1rem 0 0.5rem;
    font-size: 1.375rem;
}

.rich-editor__editor :deep(.tiptap h3) {
    margin: 0.75rem 0 0.5rem;
    font-size: 1.125rem;
}

.rich-editor__editor :deep(.tiptap ul),
.rich-editor__editor :deep(.tiptap ol) {
    margin: 0.5rem 0;
    padding-left: 1.5rem;
}

.rich-editor__editor :deep(.tiptap blockquote) {
    margin: 0.75rem 0;
    padding-left: 1rem;
    border-left: 3px solid #d1d5db;
    color: #4b5563;
}

.rich-editor__error {
    font-size: 0.8125rem;
    color: #dc2626;
}
</style>
