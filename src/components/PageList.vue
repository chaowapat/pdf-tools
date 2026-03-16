<script setup lang="ts">
import { ref, computed } from 'vue'
import PagePreview from './PagePreview.vue'
import type { PDFPage, PDFFile } from '@/types/pdf'

interface Props {
  pages: PDFPage[]
  files: PDFFile[]
  previews?: Map<number, string>
  draggable?: boolean
  removable?: boolean
}

interface Emits {
  (e: 'move-page', fromIndex: number, toIndex: number): void
  (e: 'remove-page', id: string): void
}

const props = withDefaults(defineProps<Props>(), {
  draggable: true,
  removable: true,
})

const emit = defineEmits<Emits>()

const draggedIndex = ref<number | null>(null)

const handleDragStart = (e: DragEvent, index: number): void => {
  if (!props.draggable) return
  draggedIndex.value = index
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
  }
}

const handleDragOver = (e: DragEvent): void => {
  if (!props.draggable) return
  e.preventDefault()
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move'
  }
}

const handleDrop = (e: DragEvent, toIndex: number): void => {
  if (!props.draggable || draggedIndex.value === null) return
  e.preventDefault()

  const fromIndex = draggedIndex.value
  if (fromIndex !== toIndex) {
    emit('move-page', fromIndex, toIndex)
  }

  draggedIndex.value = null
}

const handleDragEnd = (): void => {
  draggedIndex.value = null
}

const handleRemovePage = (id: string): void => {
  emit('remove-page', id)
}

const getFileForPage = (page: PDFPage): PDFFile | undefined => {
  return props.files[page.fileIndex]
}
</script>

<template>
  <div class="page-list">
    <div
      v-for="(page, index) in pages"
      :key="page.id"
      class="page-list__item"
      :class="{ 'page-list__item--dragging': draggedIndex === index }"
      :draggable="draggable"
      @dragstart="handleDragStart($event, index)"
      @dragover="handleDragOver"
      @drop="handleDrop($event, index)"
      @dragend="handleDragEnd"
    >
      <!-- Page preview -->
      <div class="page-list__preview">
        <PagePreview
          :preview="previews?.get(page.pageNumber)"
          :page-number="page.pageNumber"
          size="sm"
        />
      </div>

      <!-- Page info -->
      <div class="page-list__info">
        <span class="page-list__number">Page {{ page.pageNumber }}</span>
        <span class="page-list__file">{{ getFileForPage(page)?.name }}</span>
      </div>

      <!-- Remove button -->
      <button
        v-if="removable"
        class="page-list__remove"
        @click="handleRemovePage(page.id)"
        title="Remove page"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Empty state -->
    <div v-if="pages.length === 0" class="page-list__empty">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      </svg>
      <p>No pages yet. Upload PDFs to get started.</p>
    </div>
  </div>
</template>

<style scoped>
.page-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.page-list__item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  background-color: white;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
  cursor: move;
  transition: all 0.2s ease;
}

.page-list__item:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-list__item--dragging {
  opacity: 0.5;
  cursor: grabbing;
}

.page-list__preview {
  align-self: center;
}

.page-list__info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.page-list__number {
  font-weight: 600;
  font-size: 0.875rem;
  color: #1e293b;
}

.page-list__file {
  font-size: 0.75rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.page-list__remove {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-list__remove:hover {
  background-color: #ef4444;
  border-color: #ef4444;
  color: white;
}

.page-list__remove svg {
  width: 0.875rem;
  height: 0.875rem;
}

.page-list__empty {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  color: #94a3b8;
  text-align: center;
}

.page-list__empty svg {
  width: 3rem;
  height: 3rem;
  margin-bottom: 1rem;
}

.page-list__empty p {
  margin: 0;
  font-size: 1rem;
}
</style>
