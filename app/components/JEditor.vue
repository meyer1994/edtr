<script setup lang="ts">
import type { EditorMentionMenuItem, EditorSuggestionMenuItem, EditorToolbarItem } from '@nuxt/ui'
import { Extension, type JSONContent, type KeyboardShortcutCommand } from '@tiptap/core'
import { Collaboration } from '@tiptap/extension-collaboration'
import { defineEmits, defineModel, defineProps } from 'vue'
import { WebsocketProvider } from 'y-websocket'
import * as Y from 'yjs'
import {
  JAi,
  JAiChat,
  JAiInput,
  JAudio,
  JAudioUpload,
  JGlobalAttrs,
  JImage,
  JImageUpload,
  JPdf,
  JPdfUpload,
  JPlaceholder,
  JVideo,
  JVideoUpload,
} from '~/components/editor/extensions'
import { Handlers } from '~/components/editor/handler'

type Props = { id: string }
const props = defineProps<Props>()
const model = defineModel<JSONContent>({ required: true })

export type JEventSave = { id: string, content: JSONContent }
type Emits = { (e: 'save', payload: JEventSave): void }
const emit = defineEmits<Emits>()

// left toolbar items
const itemsLeft: EditorToolbarItem<typeof Handlers>[][] = [
  [
    { kind: 'undo', icon: 'i-lucide-undo', tooltip: { text: 'Undo' } },
    { kind: 'redo', icon: 'i-lucide-redo', tooltip: { text: 'Redo' } },
  ],
  [
    {
      icon: 'i-lucide-heading',
      tooltip: { text: 'Headings' },
      content: { align: 'start' },
      items: [
        { kind: 'heading', level: 1, icon: 'i-lucide-heading-1', label: 'H1' },
        { kind: 'heading', level: 2, icon: 'i-lucide-heading-2', label: 'H2' },
        { kind: 'heading', level: 3, icon: 'i-lucide-heading-3', label: 'H3' },
      ],
    },
    {
      icon: 'i-lucide-list',
      tooltip: { text: 'Lists' },
      content: { align: 'start' },
      items: [
        { kind: 'bulletList', icon: 'i-lucide-list', label: 'Bullet List' },
        { kind: 'orderedList', icon: 'i-lucide-list-ordered', label: 'Ordered List' },
      ],
    },
    { kind: 'blockquote', icon: 'i-lucide-text-quote', tooltip: { text: 'Blockquote' } },
    { kind: 'codeBlock', icon: 'i-lucide-square-code', tooltip: { text: 'Code Block' } },
  ],
  [
    { kind: 'jImageUpload', icon: 'i-lucide-image', tooltip: { text: 'Image' } },
    { kind: 'jAudioUpload', icon: 'i-lucide-audio-lines', tooltip: { text: 'Audio' } },
    { kind: 'jPdfUpload', icon: 'i-lucide-file-text', tooltip: { text: 'PDF' } },
    { kind: 'jVideoUpload', icon: 'i-lucide-video', tooltip: { text: 'Video' } },
    { kind: 'jPlaceholder', icon: 'i-lucide-square-dashed', tooltip: { text: 'Placeholder' } },
    { kind: 'jAiChat', icon: 'i-lucide-bot', tooltip: { text: 'AI Chat' } },
  ],
  [
    { kind: 'mark', mark: 'bold', icon: 'i-lucide-bold', tooltip: { text: 'Bold' } },
    { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic', tooltip: { text: 'Italic' } },
    { kind: 'mark', mark: 'underline', icon: 'i-lucide-underline', tooltip: { text: 'Underline' } },
    { kind: 'mark', mark: 'strike', icon: 'i-lucide-strikethrough', tooltip: { text: 'Strikethrough' } },
    { kind: 'mark', mark: 'code', icon: 'i-lucide-code', tooltip: { text: 'Code' } },
  ],
]

// right toolbar items
const itemsRight: EditorToolbarItem[][] = [[{
  icon: 'i-lucide-save',
  tooltip: { text: 'Save' },
  onClick: () => emit('save', { id: props.id, content: model.value }),
  color: 'primary',
  variant: 'solid',
}]]

// commands
const commands: EditorSuggestionMenuItem[][] = [
  [
    { type: 'label', label: 'Text' },
    { kind: 'paragraph', label: 'Paragraph', icon: 'i-lucide-type' },
    { kind: 'heading', level: 1, label: 'Heading 1', icon: 'i-lucide-heading-1' },
    { kind: 'heading', level: 2, label: 'Heading 2', icon: 'i-lucide-heading-2' },
    { kind: 'heading', level: 3, label: 'Heading 3', icon: 'i-lucide-heading-3' },
  ],
  [
    { type: 'label', label: 'Lists' },
    { kind: 'bulletList', label: 'Bullet List', icon: 'i-lucide-list' },
    { kind: 'orderedList', label: 'Numbered List', icon: 'i-lucide-list-ordered' },
  ],
  [
    { type: 'label', label: 'Insert' },
    { kind: 'blockquote', label: 'Blockquote', icon: 'i-lucide-text-quote' },
    { kind: 'codeBlock', label: 'Code Block', icon: 'i-lucide-square-code' },
    { kind: 'horizontalRule', label: 'Divider', icon: 'i-lucide-separator-horizontal' },
    { kind: 'jAudioUpload', label: 'Audio', icon: 'i-lucide-audio-lines' },
    { kind: 'jImageUpload', label: 'Image', icon: 'i-lucide-image' },
    { kind: 'jPdfUpload', label: 'PDF', icon: 'i-lucide-file-text' },
    { kind: 'jVideoUpload', label: 'Video', icon: 'i-lucide-video' },
    { kind: 'jPlaceholder', label: 'Placeholder', icon: 'i-lucide-square-dashed' },
    { kind: 'jAiChat', label: 'AI Chat', icon: 'i-lucide-bot' },
  ],
]

// mentions
const mentions: EditorMentionMenuItem[] = [
  {
    label: 'username a',
    avatar: { icon: 'i-simple-icons-github' },
  },
  {
    label: 'username b',
    avatar: { icon: 'i-simple-icons-twitter' },
  },
  {
    label: 'username c',
    avatar: { icon: 'i-simple-icons-linkedin' },
  },
  {
    label: 'username d',
    avatar: { icon: 'i-simple-icons-deepseek' },
  },
  {
    label: 'username e',
    avatar: { icon: 'i-simple-icons-zdotai' },
  },
]

const doc = new Y.Doc()
const url = useRequestURL()

const ws = new WebsocketProvider(`ws://${url.host}/api/ws`, props.id, doc)
ws.on('status', s => console.log('status', s))

// extensions
const extensions = [
  JImage,
  JImageUpload,
  JAudio,
  JAudioUpload,
  JPdf,
  JPdfUpload,
  JPlaceholder,
  JVideo,
  JVideoUpload,
  JAiChat,
  JAi,
  JAiInput,

  JGlobalAttrs({ id: props.id }),

  // custom keymap
  Extension.create({
    name: 'editorKeymap',
    addKeyboardShortcuts(): Record<string, KeyboardShortcutCommand> {
      return {
        // save on ctrl+shift+enter
        'Mod-Shift-Enter': () => {
          emit('save', { id: props.id, content: model.value })
          return true
        },
      }
    },
  }),

  // collaboration
  Collaboration.configure({ document: doc }),
]

const aicommands: EditorSuggestionMenuItem[][] = [
  [
    { type: 'label', label: 'AI' },
    { kind: 'jAiChat', label: 'AI Chat', icon: 'i-lucide-bot' },
    { kind: 'jAiInput', label: 'AI Prompt', icon: 'i-lucide-wand-sparkles' },
  ],
]
</script>

<template>
  <UEditor
    v-slot="{ editor }"
    v-model="model"
    content-type="json"
    placeholder="/ for commands, ! for ai"
    :ui="{ base: 'px-4 h-full' }"
    :extensions="extensions"
    :handlers="Handlers"
    class="prose dark:prose-invert bg-default"
  >
    <div class="flex items-center justify-between">
      <UEditorToolbar
        :editor="editor"
        :items="itemsLeft"
        class="overflow-x-auto"
      />

      <UEditorToolbar
        :editor="editor"
        :items="itemsRight"
      />
    </div>

    <UEditorDragHandle
      :editor="editor"
      icon="i-lucide-grip-vertical"
    />

    <UEditorSuggestionMenu
      :editor="editor"
      :items="commands"
    />

    <UEditorSuggestionMenu
      char="!"
      :editor="editor"
      :items="aicommands"
    />

    <UEditorMentionMenu
      :editor="editor"
      :items="mentions"
    />
  </UEditor>
</template>
