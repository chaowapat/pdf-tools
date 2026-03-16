<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  blob?: Blob | null
  filename?: string
  disabled?: boolean
  loading?: boolean
  label?: string
  icon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false,
  label: 'Download',
  icon: true,
})

const isDownloading = ref(false)

const downloadFile = async (): Promise<void> => {
  if (!props.blob || isDownloading.value || props.disabled) return

  isDownloading.value = true

  try {
    // Create download link
    const url = URL.createObjectURL(props.blob)
    const link = document.createElement('a')
    link.href = url
    link.download = props.filename || 'document.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // Clean up
    setTimeout(() => {
      URL.revokeObjectURL(url)
      isDownloading.value = false
    }, 100)
  } catch (error) {
    console.error('Download failed:', error)
    isDownloading.value = false
  }
}
</script>

<template>
  <button
    class="download-button"
    :class="{
      'download-button--disabled': disabled || !blob || loading,
      'download-button--loading': loading || isDownloading,
    }"
    :disabled="disabled || !blob || loading || isDownloading"
    @click="downloadFile"
  >
    <!-- Loading spinner -->
    <svg
      v-if="loading || isDownloading"
      class="download-button__spinner"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>

    <!-- Download icon -->
    <svg
      v-else-if="icon"
      class="download-button__icon"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>

    <span>{{ label }}</span>
  </button>
</template>

<style scoped>
.download-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background-color: #22c55e;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.download-button:hover:not(.download-button--disabled) {
  background-color: #16a34a;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
}

.download-button:active:not(.download-button--disabled) {
  transform: translateY(0);
}

.download-button--disabled {
  background-color: #86efac;
  cursor: not-allowed;
  opacity: 0.7;
}

.download-button__icon,
.download-button__spinner {
  width: 1.25rem;
  height: 1.25rem;
}

.download-button__spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
