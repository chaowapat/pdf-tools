<script setup lang="ts">
import { ref } from 'vue'
import FileUpload from './FileUpload.vue'
import PagePreview from './PagePreview.vue'
import PageRangeSelector from './PageRangeSelector.vue'
import DownloadButton from './DownloadButton.vue'
import { usePDFSplit, generateExtractedFilename, generatePageFilename } from '@/composables/usePDFSplit'
import { formatFileSize } from '@/composables/usePDFMerge'

// Composable
const {
  file,
  pageCount,
  selectedPages,
  pageRange,
  previews,
  isProcessing,
  isExtracting,
  progress,
  error,
  hasFile,
  hasSelection,
  selectedPageNumbers,
  canExtract,
  loadFile,
  clearFile,
  togglePage,
  selectRange,
  selectAll,
  clearSelection,
  extractToSingle,
  extractToSeparate,
  clearError,
} = usePDFSplit()

// Local state
const extractedPdf = ref<Blob | null>(null)
const extractedFilename = ref('')
const extractedPdfs = ref<Blob[]>([])
const extractMode = ref<'single' | 'separate'>('single')

/**
 * Handle file selection from upload
 */
const handleFileSelected = async (selectedFiles: File[]): Promise<void> => {
  if (selectedFiles.length > 0) {
    await loadFile(selectedFiles[0])
  }
}

/**
 * Handle page range apply
 */
const handleRangeApply = (): void => {
  selectRange(pageRange.value)
}

/**
 * Handle page click
 */
const handlePageClick = (pageNumber: number): void => {
  togglePage(pageNumber)
}

/**
 * Handle extract to single PDF
 */
const handleExtractSingle = async (): Promise<void> => {
  clearError()
  const result = await extractToSingle()

  if (result) {
    extractedPdf.value = result
    extractedPdfs.value = []
    extractedFilename.value = generateExtractedFilename(file.value!.name, selectedPageNumbers.value)
  }
}

/**
 * Handle extract to separate PDFs
 */
const handleExtractSeparate = async (): Promise<void> => {
  clearError()
  const results = await extractToSeparate()

  if (results && results.length > 0) {
    extractedPdfs.value = results
    extractedPdf.value = null
    extractedFilename.value = ''
  }
}

/**
 * Download all extracted PDFs as separate files
 */
const downloadAllExtracted = (): void => {
  extractedPdfs.value.forEach((blob, index) => {
    const pageNumber = selectedPageNumbers.value[index]
    const filename = generatePageFilename(file.value!.name, pageNumber)

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setTimeout(() => URL.revokeObjectURL(url), 100)
  })
}

/**
 * Clear and start over
 */
const handleClear = (): void => {
  clearFile()
  extractedPdf.value = null
  extractedPdfs.value = []
}
</script>

<template>
  <div class="split-panel">
    <!-- Error display -->
    <div v-if="error" class="split-panel__error">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{{ error }}</span>
      <button class="split-panel__error-close" @click="clearError">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Upload section -->
    <div v-if="!hasFile" class="split-panel__upload">
      <FileUpload
        :multiple="false"
        @files-selected="handleFileSelected"
      />
    </div>

    <!-- File info & pages section -->
    <div v-else class="split-panel__content">
      <!-- File header -->
      <div class="split-panel__header">
        <div class="split-panel__file-info">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <div>
            <div class="split-panel__file-name">{{ file?.name }}</div>
            <div class="split-panel__file-meta">{{ pageCount }} pages · {{ formatFileSize(file!.size) }}</div>
          </div>
        </div>
        <button class="split-panel__clear" @click="handleClear">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          Remove
        </button>
      </div>

      <!-- Page range selector -->
      <div class="split-panel__selector">
        <PageRangeSelector
          v-model="pageRange"
          :page-count="pageCount"
          :disabled="isProcessing"
          @apply="handleRangeApply"
        />
      </div>

      <!-- Quick actions -->
      <div class="split-panel__quick-actions">
        <button class="split-panel__quick-btn" :disabled="isProcessing" @click="selectAll">
          Select All
        </button>
        <button class="split-panel__quick-btn" :disabled="isProcessing" @click="clearSelection">
          Clear Selection
        </button>
        <span class="split-panel__selection-count">
          {{ selectedPages.size }} page{{ selectedPages.size !== 1 ? 's' : '' }} selected
        </span>
      </div>

      <!-- Page grid -->
      <div class="split-panel__pages">
        <PagePreview
          v-for="pageNum in pageCount"
          :key="pageNum"
          :preview="previews.get(pageNum)"
          :page-number="pageNum"
          :selected="selectedPages.has(pageNum)"
          :selectable="true"
          :loading="isProcessing"
          size="sm"
          @click="handlePageClick(pageNum)"
        />
      </div>

      <!-- Extract mode -->
      <div class="split-panel__mode">
        <span class="split-panel__mode-label">Extract as:</span>
        <button
          class="split-panel__mode-btn"
          :class="{ 'split-panel__mode-btn--active': extractMode === 'single' }"
          :disabled="isProcessing"
          @click="extractMode = 'single'"
        >
          Single PDF
        </button>
        <button
          class="split-panel__mode-btn"
          :class="{ 'split-panel__mode-btn--active': extractMode === 'separate' }"
          :disabled="isProcessing"
          @click="extractMode = 'separate'"
        >
          Separate Files
        </button>
      </div>

      <!-- Actions -->
      <div class="split-panel__actions">
        <!-- Progress -->
        <div v-if="isExtracting" class="split-panel__progress">
          <div class="split-panel__progress-bar">
            <div
              class="split-panel__progress-fill"
              :style="{ width: `${progress}%` }"
            />
          </div>
          <span class="split-panel__progress-text">Extracting... {{ progress }}%</span>
        </div>

        <!-- Extract buttons -->
        <template v-else>
          <button
            v-if="extractMode === 'single'"
            class="split-panel__extract-button"
            :class="{ 'split-panel__extract-button--disabled': !canExtract }"
            :disabled="!canExtract"
            @click="handleExtractSingle"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Extract to Single PDF
          </button>

          <button
            v-else
            class="split-panel__extract-button"
            :class="{ 'split-panel__extract-button--disabled': !canExtract }"
            :disabled="!canExtract"
            @click="handleExtractSeparate"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Extract to Separate Files
          </button>
        </template>

        <!-- Download buttons -->
        <DownloadButton
          v-if="extractedPdf"
          :blob="extractedPdf"
          :filename="extractedFilename"
          :label="`Download (${selectedPages.size} pages)`"
        />

        <button
          v-if="extractedPdfs.length > 0"
          class="split-panel__download-all"
          @click="downloadAllExtracted"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download All ({{ extractedPdfs.length }} files)
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.split-panel {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.split-panel__error {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.5rem;
  color: #dc2626;
}

.split-panel__error svg {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.split-panel__error span {
  flex: 1;
  font-size: 0.875rem;
}

.split-panel__error-close {
  padding: 0.25rem;
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  opacity: 0.7;
}

.split-panel__error-close:hover {
  opacity: 1;
}

.split-panel__error-close svg {
  width: 1rem;
  height: 1rem;
}

.split-panel__content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.split-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
}

.split-panel__file-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.split-panel__file-info svg {
  width: 2rem;
  height: 2rem;
  color: #3b82f6;
}

.split-panel__file-name {
  font-weight: 600;
  font-size: 0.875rem;
  color: #1e293b;
}

.split-panel__file-meta {
  font-size: 0.75rem;
  color: #64748b;
}

.split-panel__clear {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}

.split-panel__clear:hover {
  background-color: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.split-panel__clear svg {
  width: 0.875rem;
  height: 0.875rem;
}

.split-panel__quick-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.split-panel__quick-btn {
  padding: 0.375rem 0.75rem;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.split-panel__quick-btn:hover:not(:disabled) {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
}

.split-panel__quick-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.split-panel__selection-count {
  margin-left: auto;
  font-size: 0.75rem;
  color: #64748b;
}

.split-panel__pages {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 1rem;
}

.split-panel__mode {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
}

.split-panel__mode-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}

.split-panel__mode-btn {
  padding: 0.5rem 1rem;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.split-panel__mode-btn:hover:not(:disabled) {
  background-color: #f1f5f9;
}

.split-panel__mode-btn--active {
  background-color: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.split-panel__mode-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.split-panel__actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.split-panel__progress {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.split-panel__progress-bar {
  flex: 1;
  height: 0.5rem;
  background-color: #e2e8f0;
  border-radius: 0.25rem;
  overflow: hidden;
}

.split-panel__progress-fill {
  height: 100%;
  background-color: #3b82f6;
  transition: width 0.3s ease;
}

.split-panel__progress-text {
  font-size: 0.875rem;
  color: #64748b;
  white-space: nowrap;
}

.split-panel__extract-button {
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

.split-panel__extract-button:hover:not(.split-panel__extract-button--disabled) {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.split-panel__extract-button--disabled {
  background-color: #93c5fd;
  cursor: not-allowed;
  opacity: 0.7;
}

.split-panel__extract-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.split-panel__download-all {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem 1.5rem;
  background-color: #22c55e;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.split-panel__download-all:hover {
  background-color: #16a34a;
}

.split-panel__download-all svg {
  width: 1rem;
  height: 1rem;
}
</style>
