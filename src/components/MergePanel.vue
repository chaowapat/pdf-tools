<script setup lang="ts">
import { ref } from 'vue'
import FileUpload from './FileUpload.vue'
import PageList from './PageList.vue'
import DownloadButton from './DownloadButton.vue'
import { usePDFMerge, formatFileSize } from '@/composables/usePDFMerge'
import type { PDFFile } from '@/types/pdf'

// Composable
const {
  files,
  pages,
  isProcessing,
  progress,
  error,
  hasFiles,
  totalPageCount,
  canMerge,
  addFiles,
  removeFile,
  movePage,
  removePage,
  merge,
  clearAll,
  clearError,
} = usePDFMerge()

// Local state
const mergedPdf = ref<Blob | null>(null)
const mergedFilename = ref('')

/**
 * Handle file selection from upload
 */
const handleFilesSelected = async (selectedFiles: File[]): Promise<void> => {
  await addFiles(selectedFiles)
}

/**
 * Handle merge action
 */
const handleMerge = async (): Promise<void> => {
  clearError()
  const result = await merge()

  if (result) {
    mergedPdf.value = result
    mergedFilename.value = `merged-${files.value.length}-pdfs.pdf`
  }
}

/**
 * Handle remove file
 */
const handleRemoveFile = (id: string): void => {
  removeFile(id)
  // Clear merged result if files changed
  mergedPdf.value = null
}

/**
 * Handle move page
 */
const handleMovePage = (fromIndex: number, toIndex: number): void => {
  movePage(fromIndex, toIndex)
  // Clear merged result if order changed
  mergedPdf.value = null
}

/**
 * Handle remove page
 */
const handleRemovePage = (id: string): void => {
  removePage(id)
  // Clear merged result if pages changed
  mergedPdf.value = null
}

/**
 * Clear everything and start over
 */
const handleClearAll = (): void => {
  clearAll()
  mergedPdf.value = null
}
</script>

<template>
  <div class="merge-panel">
    <!-- Error display -->
    <div v-if="error" class="merge-panel__error">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{{ error }}</span>
      <button class="merge-panel__error-close" @click="clearError">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Upload section -->
    <div v-if="!hasFiles" class="merge-panel__upload">
      <FileUpload
        multiple
        @files-selected="handleFilesSelected"
      />
    </div>

    <!-- Files section -->
    <div v-else class="merge-panel__files">
      <div class="merge-panel__files-header">
        <h3 class="merge-panel__files-title">
          Uploaded Files ({{ files.length }})
        </h3>
        <button
          v-if="hasFiles"
          class="merge-panel__clear"
          @click="handleClearAll"
        >
          Clear All
        </button>
      </div>

      <!-- File list -->
      <div class="merge-panel__file-list">
        <div
          v-for="file in files"
          :key="file.id"
          class="merge-panel__file-item"
        >
          <div class="merge-panel__file-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div class="merge-panel__file-info">
            <span class="merge-panel__file-name">{{ file.name }}</span>
            <span class="merge-panel__file-meta">
              {{ file.pageCount }} pages · {{ formatFileSize(file.size) }}
            </span>
          </div>
          <button
            class="merge-panel__file-remove"
            @click="handleRemoveFile(file.id)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Add more files -->
      <div class="merge-panel__add-more">
        <FileUpload
          multiple
          @files-selected="handleFilesSelected"
        />
      </div>
    </div>

    <!-- Pages section -->
    <div v-if="hasFiles" class="merge-panel__pages">
      <div class="merge-panel__pages-header">
        <h3 class="merge-panel__pages-title">
          Pages ({{ totalPageCount }})
        </h3>
        <p class="merge-panel__pages-hint">
          Drag pages to reorder them before merging
        </p>
      </div>

      <PageList
        :pages="pages"
        :files="files"
        @move-page="handleMovePage"
        @remove-page="handleRemovePage"
      />
    </div>

    <!-- Actions section -->
    <div v-if="hasFiles" class="merge-panel__actions">
      <!-- Progress -->
      <div v-if="isProcessing" class="merge-panel__progress">
        <div class="merge-panel__progress-bar">
          <div
            class="merge-panel__progress-fill"
            :style="{ width: `${progress}%` }"
          />
        </div>
        <span class="merge-panel__progress-text">Merging... {{ progress }}%</span>
      </div>

      <!-- Merge button -->
      <button
        v-else
        class="merge-panel__merge-button"
        :class="{ 'merge-panel__merge-button--disabled': !canMerge }"
        :disabled="!canMerge"
        @click="handleMerge"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
        </svg>
        Merge PDFs
      </button>

      <!-- Download button -->
      <DownloadButton
        v-if="mergedPdf"
        :blob="mergedPdf"
        :filename="mergedFilename"
        label="Download Merged PDF"
      />
    </div>
  </div>
</template>

<style scoped>
.merge-panel {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.merge-panel__error {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  color: #dc2626;
}

.merge-panel__error svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.merge-panel__error span {
  flex: 1;
  font-size: 0.875rem;
}

.merge-panel__error-close {
  padding: 0.25rem;
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.merge-panel__error-close:hover {
  opacity: 1;
}

.merge-panel__error-close svg {
  width: 1rem;
  height: 1rem;
}

.merge-panel__files,
.merge-panel__pages {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.merge-panel__files-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.merge-panel__files-title,
.merge-panel__pages-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
}

.merge-panel__clear {
  padding: 0.375rem 0.75rem;
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}

.merge-panel__clear:hover {
  background-color: #f1f5f9;
  color: #1e293b;
}

.merge-panel__file-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.merge-panel__file-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
}

.merge-panel__file-icon {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #dbeafe;
  border-radius: 0.375rem;
  color: #3b82f6;
}

.merge-panel__file-icon svg {
  width: 1.25rem;
  height: 1.25rem;
}

.merge-panel__file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.merge-panel__file-name {
  font-weight: 500;
  font-size: 0.875rem;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.merge-panel__file-meta {
  font-size: 0.75rem;
  color: #64748b;
}

.merge-panel__file-remove {
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.merge-panel__file-remove:hover {
  background-color: #fef2f2;
  color: #dc2626;
}

.merge-panel__file-remove svg {
  width: 0.875rem;
  height: 0.875rem;
}

.merge-panel__pages-header {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.merge-panel__pages-hint {
  margin: 0;
  font-size: 0.75rem;
  color: #64748b;
}

.merge-panel__actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.merge-panel__progress {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.merge-panel__progress-bar {
  flex: 1;
  height: 0.5rem;
  background-color: #e2e8f0;
  border-radius: 0.25rem;
  overflow: hidden;
}

.merge-panel__progress-fill {
  height: 100%;
  background-color: #3b82f6;
  transition: width 0.3s ease;
}

.merge-panel__progress-text {
  font-size: 0.875rem;
  color: #64748b;
  white-space: nowrap;
}

.merge-panel__merge-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.875rem 1.5rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.merge-panel__merge-button:hover:not(.merge-panel__merge-button--disabled) {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.merge-panel__merge-button--disabled {
  background-color: #93c5fd;
  cursor: not-allowed;
  opacity: 0.7;
}

.merge-panel__merge-button svg {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
