<script setup lang="ts">
import { ref, computed } from 'vue'
import { formatFileSize } from '@/composables/usePDFMerge'

interface Props {
  multiple?: boolean
  accept?: string
  disabled?: boolean
  maxSizeMB?: number
}

interface Emits {
  (e: 'files-selected', files: File[]): void
}

const props = withDefaults(defineProps<Props>(), {
  multiple: true,
  accept: '.pdf,application/pdf',
  disabled: false,
  maxSizeMB: 50,
})

const emit = defineEmits<Emits>()

const isDragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const maxSizeBytes = computed(() => props.maxSizeMB * 1024 * 1024)

/**
 * Handle drag events
 */
const handleDragEnter = (e: DragEvent): void => {
  e.preventDefault()
  e.stopPropagation()
  if (!props.disabled) {
    isDragging.value = true
  }
}

const handleDragLeave = (e: DragEvent): void => {
  e.preventDefault()
  e.stopPropagation()
  isDragging.value = false
}

const handleDragOver = (e: DragEvent): void => {
  e.preventDefault()
  e.stopPropagation()
}

const handleDrop = (e: DragEvent): void => {
  e.preventDefault()
  e.stopPropagation()
  isDragging.value = false

  if (props.disabled) return

  const droppedFiles = e.dataTransfer?.files
  if (!droppedFiles || droppedFiles.length === 0) return

  handleFiles(Array.from(droppedFiles))
}

/**
 * Handle file input change
 */
const handleInputChange = (e: Event): void => {
  const target = e.target as HTMLInputElement
  const selectedFiles = target.files
  if (!selectedFiles || selectedFiles.length === 0) return

  handleFiles(Array.from(selectedFiles))

  // Reset input to allow selecting same file again
  target.value = ''
}

/**
 * Process files
 */
const handleFiles = (files: File[]): void => {
  // Filter by type if accept is specified
  let validFiles = files
  if (props.accept) {
    const acceptedTypes = props.accept.split(',').map(t => t.trim())
    validFiles = files.filter(file => {
      return acceptedTypes.some(type => {
        if (type.startsWith('.')) {
          return file.name.toLowerCase().endsWith(type.toLowerCase())
        }
        return file.type === type
      })
    })
  }

  // Filter by size
  validFiles = validFiles.filter(file => file.size <= maxSizeBytes.value)

  if (validFiles.length > 0) {
    emit('files-selected', props.multiple ? validFiles : [validFiles[0]])
  }
}

/**
 * Trigger file input click
 */
const selectFiles = (): void => {
  fileInput.value?.click()
}
</script>

<template>
  <div
    class="file-upload"
    :class="{
      'file-upload--dragging': isDragging,
      'file-upload--disabled': disabled
    }"
    @dragenter="handleDragEnter"
    @dragleave="handleDragLeave"
    @dragover="handleDragOver"
    @drop="handleDrop"
  >
    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="handleInputChange"
      class="file-upload__input"
    />

    <div class="file-upload__content" @click="!disabled && selectFiles()">
      <!-- Icon -->
      <svg class="file-upload__icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>

      <!-- Text -->
      <p class="file-upload__text">
        <strong>Click to upload</strong> or drag and drop
      </p>
      <p class="file-upload__hint">
        PDF files only, up to {{ maxSizeMB }}MB
      </p>
    </div>
  </div>
</template>

<style scoped>
.file-upload {
  position: relative;
  border: 2px dashed #cbd5e1;
  border-radius: 0.75rem;
  padding: 3rem 2rem;
  text-align: center;
  transition: all 0.2s ease;
  cursor: pointer;
  background-color: #f8fafc;
}

.file-upload:hover:not(.file-upload--disabled) {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.file-upload--dragging {
  border-color: #3b82f6;
  background-color: #dbeafe;
  transform: scale(1.02);
}

.file-upload--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.file-upload__input {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
}

.file-upload__content {
  pointer-events: none;
}

.file-upload--disabled .file-upload__content {
  pointer-events: none;
}

.file-upload__icon {
  width: 3rem;
  height: 3rem;
  margin: 0 auto 1rem;
  color: #94a3b8;
}

.file-upload--dragging .file-upload__icon {
  color: #3b82f6;
}

.file-upload__text {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  color: #334155;
}

.file-upload__text strong {
  color: #1e293b;
}

.file-upload__hint {
  margin: 0;
  font-size: 0.875rem;
  color: #94a3b8;
}
</style>
