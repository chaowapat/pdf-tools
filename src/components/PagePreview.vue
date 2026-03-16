<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  preview?: string
  pageNumber?: number
  selected?: boolean
  selectable?: boolean
  loading?: boolean
  size?: 'sm' | 'md' | 'lg'
}

interface Emits {
  (e: 'click'): void
}

const props = withDefaults(defineProps<Props>(), {
  selected: false,
  selectable: false,
  loading: false,
  size: 'md',
})

const emit = defineEmits<Emits>()

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'page-preview--sm'
    case 'lg':
      return 'page-preview--lg'
    default:
      return ''
  }
})

const handleClick = (): void => {
  if (props.selectable && !props.loading) {
    emit('click')
  }
}
</script>

<template>
  <div
    class="page-preview"
    :class="[
      sizeClasses,
      {
        'page-preview--selected': selected,
        'page-preview--selectable': selectable,
        'page-preview--loading': loading,
      }
    ]"
    @click="handleClick"
  >
    <!-- Loading state -->
    <div v-if="loading" class="page-preview__loading">
      <svg class="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>

    <!-- Preview image -->
    <img
      v-else-if="preview"
      :src="preview"
      :alt="`Page ${pageNumber}`"
      class="page-preview__image"
    />

    <!-- Empty state -->
    <div v-else class="page-preview__empty">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </div>

    <!-- Page number badge -->
    <div v-if="pageNumber" class="page-preview__number">
      {{ pageNumber }}
    </div>

    <!-- Selection indicator -->
    <div v-if="selectable && selected" class="page-preview__check">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.page-preview {
  position: relative;
  background-color: #f1f5f9;
  border-radius: 0.5rem;
  overflow: hidden;
  cursor: default;
  transition: all 0.2s ease;
  aspect-ratio: 0.707; /* A4 ratio */
}

.page-preview--sm {
  width: 100px;
}

.page-preview--lg {
  width: 200px;
}

.page-preview--selectable {
  cursor: pointer;
}

.page-preview--selectable:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.page-preview--selected {
  ring: 2px solid #3b82f6;
  ring-offset: 2px;
}

.page-preview__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.page-preview__empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #cbd5e1;
}

.page-preview__empty svg {
  width: 2rem;
  height: 2rem;
}

.page-preview__loading {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.page-preview__loading svg {
  width: 1.5rem;
  height: 1.5rem;
}

.page-preview__number {
  position: absolute;
  bottom: 0.25rem;
  left: 0.25rem;
  background-color: rgba(0, 0, 0, 0.75);
  color: white;
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
}

.page-preview__check {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  background-color: #3b82f6;
  color: white;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-preview__check svg {
  width: 0.875rem;
  height: 0.875rem;
  stroke-width: 2.5;
}
</style>
