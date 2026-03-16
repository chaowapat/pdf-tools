/**
 * Composable for PDF Merge functionality
 */

import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import type { PDFFile, PDFPage } from '@/types/pdf'
import {
  mergePDFs,
  getPDFPageCount,
  generateMergedFilename,
  isValidPDFFile,
  formatFileSize,
  isFileSizeValid
} from '@/lib/pdf-merge'

export interface UsePDFMergeReturn {
  // State
  files: Ref<PDFFile[]>
  pages: Ref<PDFPage[]>
  isProcessing: Ref<boolean>
  progress: Ref<number>
  error: Ref<string | null>

  // Computed
  hasFiles: Ref<boolean>
  totalPageCount: Ref<number>
  canMerge: Ref<boolean>

  // Actions
  addFiles: (newFiles: File[]) => Promise<void>
  removeFile: (id: string) => void
  movePage: (fromIndex: number, toIndex: number) => void
  removePage: (id: string) => void
  merge: () => Promise<Blob | null>
  clearAll: () => void
  clearError: () => void
}

const MAX_FILE_SIZE_MB = 50
const MAX_FILES = 20

export function usePDFMerge(): UsePDFMergeReturn {
  // State
  const files = ref<PDFFile[]>([])
  const pages = ref<PDFPage[]>([])
  const isProcessing = ref(false)
  const progress = ref(0)
  const error = ref<string | null>(null)

  // Computed
  const hasFiles = computed(() => files.value.length > 0)
  const totalPageCount = computed(() => pages.value.length)
  const canMerge = computed(() => files.value.length >= 2 && !isProcessing.value)

  /**
   * Generate unique ID
   */
  const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Add files to the merge list
   */
  const addFiles = async (newFiles: File[]): Promise<void> => {
    clearError()

    // Check file limit
    if (files.value.length + newFiles.length > MAX_FILES) {
      error.value = `Maximum ${MAX_FILES} files allowed`
      return
    }

    for (const file of newFiles) {
      // Validate file type
      if (!isValidPDFFile(file)) {
        error.value = `"${file.name}" is not a PDF file`
        continue
      }

      // Validate file size
      if (!isFileSizeValid(file, MAX_FILE_SIZE_MB)) {
        error.value = `"${file.name}" exceeds ${MAX_FILE_SIZE_MB}MB limit`
        continue
      }

      // Check for duplicates
      if (files.value.some(f => f.name === file.name && f.size === file.size)) {
        error.value = `"${file.name}" is already added`
        continue
      }

      const pdfFile: PDFFile = {
        id: generateId(),
        file,
        name: file.name,
        size: file.size,
      }

      files.value.push(pdfFile)

      // Get page count
      try {
        const pageCount = await getPDFPageCount(file)
        pdfFile.pageCount = pageCount

        // Add pages to the list
        const startPageIndex = pages.value.length
        for (let i = 0; i < pageCount; i++) {
          pages.value.push({
            id: generateId(),
            pageNumber: i + 1,
            fileIndex: files.value.length - 1,
          })
        }
      } catch (err) {
        error.value = `Failed to read "${file.name}"`
        files.value.pop()
      }
    }
  }

  /**
   * Remove a file and its pages
   */
  const removeFile = (id: string): void => {
    const fileIndex = files.value.findIndex(f => f.id === id)
    if (fileIndex === -1) return

    // Remove the file
    files.value.splice(fileIndex, 1)

    // Remove all pages from this file
    pages.value = pages.value.filter(p => p.fileIndex !== fileIndex)

    // Update file indices for remaining pages
    pages.value.forEach(p => {
      if (p.fileIndex > fileIndex) {
        p.fileIndex--
      }
    })
  }

  /**
   * Move a page to a new position
   */
  const movePage = (fromIndex: number, toIndex: number): void => {
    if (fromIndex === toIndex) return

    const [moved] = pages.value.splice(fromIndex, 1)
    pages.value.splice(toIndex, 0, moved)
  }

  /**
   * Remove a single page
   */
  const removePage = (id: string): void => {
    pages.value = pages.value.filter(p => p.id !== id)
  }

  /**
   * Merge all files
   */
  const merge = async (): Promise<Blob | null> => {
    if (!canMerge.value) return null

    clearError()
    isProcessing.value = true
    progress.value = 0

    try {
      const pdfFiles = files.value.map(f => f.file)
      const mergedPdf = await mergePDFs(pdfFiles, {
        onProgress: (current, total) => {
          progress.value = Math.round((current / total) * 100)
        }
      })

      const blob = new Blob([mergedPdf], { type: 'application/pdf' })
      return blob
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to merge PDFs'
      return null
    } finally {
      isProcessing.value = false
      progress.value = 0
    }
  }

  /**
   * Clear all files and pages
   */
  const clearAll = (): void => {
    files.value = []
    pages.value = []
    error.value = null
  }

  /**
   * Clear error message
   */
  const clearError = (): void => {
    error.value = null
  }

  return {
    // State
    files,
    pages,
    isProcessing,
    progress,
    error,

    // Computed
    hasFiles,
    totalPageCount,
    canMerge,

    // Actions
    addFiles,
    removeFile,
    movePage,
    removePage,
    merge,
    clearAll,
    clearError,
  }
}

// Export utility functions
export { formatFileSize }
