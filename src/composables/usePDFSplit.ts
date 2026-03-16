/**
 * Composable for PDF Split functionality
 */

import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import type { PDFFile, PageRange } from '@/types/pdf'
import {
  extractPages,
  splitToPages,
  parsePageRangeString,
  generateExtractedFilename,
  generatePageFilename
} from '@/lib/pdf-split'
import { isValidPDFFile, isFileSizeValid } from '@/lib/pdf-merge'
import { getPDFPageCount, renderPagePreview, clearPreviewCache } from '@/lib/pdf-preview'

export interface UsePDFSplitReturn {
  // State
  file: Ref<PDFFile | null>
  pageCount: Ref<number>
  selectedPages: Ref<Set<number>>
  pageRange: Ref<string>
  previews: Ref<Map<number, string>>
  isProcessing: Ref<boolean>
  isExtracting: Ref<boolean>
  progress: Ref<number>
  error: Ref<string | null>

  // Computed
  hasFile: Ref<boolean>
  hasSelection: Ref<boolean>
  selectedPageNumbers: Ref<number[]>
  canExtract: Ref<boolean>

  // Actions
  loadFile: (file: File) => Promise<void>
  clearFile: () => void
  togglePage: (pageNumber: number) => void
  selectRange: (range: string) => void
  selectAll: () => void
  clearSelection: () => void
  extractToSingle: () => Promise<Blob | null>
  extractToSeparate: () => Promise<Blob[]> | null
  clearError: () => void
}

const MAX_FILE_SIZE_MB = 50

export function usePDFSplit(): UsePDFSplitReturn {
  // State
  const file = ref<PDFFile | null>(null)
  const pageCount = ref(0)
  const selectedPages = ref<Set<number>>(new Set())
  const pageRange = ref('')
  const previews = ref<Map<number, string>>(new Map())
  const isProcessing = ref(false)
  const isExtracting = ref(false)
  const progress = ref(0)
  const error = ref<string | null>(null)

  // Computed
  const hasFile = computed(() => file.value !== null)
  const hasSelection = computed(() => selectedPages.value.size > 0)
  const selectedPageNumbers = computed(() =>
    Array.from(selectedPages.value).sort((a, b) => a - b)
  )
  const canExtract = computed(() => hasFile.value && hasSelection.value && !isExtracting.value)

  /**
   * Generate unique ID
   */
  const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Load a PDF file
   */
  const loadFile = async (newFile: File): Promise<void> => {
    clearError()
    clearFile()
    isProcessing.value = true

    try {
      // Validate file type
      if (!isValidPDFFile(newFile)) {
        error.value = 'Please select a PDF file'
        return
      }

      // Validate file size
      if (!isFileSizeValid(newFile, MAX_FILE_SIZE_MB)) {
        error.value = `File size exceeds ${MAX_FILE_SIZE_MB}MB limit`
        return
      }

      // Get page count
      const numPages = await getPDFPageCount(newFile)

      file.value = {
        id: generateId(),
        file: newFile,
        name: newFile.name,
        size: newFile.size,
        pageCount: numPages,
      }

      pageCount.value = numPages

      // Generate previews (first few pages)
      const previewCount = Math.min(numPages, 10)
      const previewPages = Array.from({ length: previewCount }, (_, i) => i + 1)

      const previewResults = await Promise.allSettled(
        previewPages.map(async pageNum => {
          const preview = await renderPagePreview(newFile, pageNum, 0.3)
          return { pageNum, preview }
        })
      )

      previewResults.forEach(result => {
        if (result.status === 'fulfilled') {
          previews.value.set(result.value.pageNum, result.value.preview)
        }
      })

    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load PDF'
      clearFile()
    } finally {
      isProcessing.value = false
    }
  }

  /**
   * Clear the loaded file
   */
  const clearFile = (): void => {
    file.value = null
    pageCount.value = 0
    selectedPages.value.clear()
    pageRange.value = ''
    previews.value.clear()
    progress.value = 0
    clearPreviewCache()
  }

  /**
   * Toggle a page selection
   */
  const togglePage = (pageNumber: number): void => {
    if (selectedPages.value.has(pageNumber)) {
      selectedPages.value.delete(pageNumber)
    } else {
      selectedPages.value.add(pageNumber)
    }
  }

  /**
   * Select pages by range string
   */
  const selectRange = (range: string): void => {
    if (!file.value) return

    try {
      const pages = parsePageRangeString(range, pageCount.value)
      pageRange.value = range

      // Replace current selection with parsed range
      selectedPages.value.clear()
      pages.forEach(p => selectedPages.value.add(p))
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Invalid page range'
    }
  }

  /**
   * Select all pages
   */
  const selectAll = (): void => {
    for (let i = 1; i <= pageCount.value; i++) {
      selectedPages.value.add(i)
    }
    pageRange.value = `1-${pageCount.value}`
  }

  /**
   * Clear page selection
   */
  const clearSelection = (): void => {
    selectedPages.value.clear()
    pageRange.value = ''
  }

  /**
   * Extract selected pages to a single PDF
   */
  const extractToSingle = async (): Promise<Blob | null> => {
    if (!canExtract.value || !file.value) return null

    clearError()
    isExtracting.value = true
    progress.value = 0

    try {
      const pages = selectedPageNumbers.value
      const pdf = await extractPages(file.value.file, pages, {
        onProgress: (current, total) => {
          progress.value = Math.round((current / total) * 100)
        }
      })

      const blob = new Blob([pdf], { type: 'application/pdf' })
      return blob
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to extract pages'
      return null
    } finally {
      isExtracting.value = false
      progress.value = 0
    }
  }

  /**
   * Extract selected pages to separate PDFs
   */
  const extractToSeparate = (): Promise<Blob[]> | null => {
    if (!canExtract.value || !file.value) return null

    clearError()
    isExtracting.value = true
    progress.value = 0

    const pages = selectedPageNumbers.value
    const promises: Promise<Blob>[] = []

    let current = 0
    for (const pageNum of pages) {
      const promise = extractPages(file.value.file, [pageNum])
        .then(pdf => new Blob([pdf], { type: 'application/pdf' }))
        .catch(() => {
          throw new Error(`Failed to extract page ${pageNum}`)
        })
        .finally(() => {
          current++
          progress.value = Math.round((current / pages.length) * 100)
        })

      promises.push(promise)
    }

    return Promise.all(promises)
      .then(blobs => {
        isExtracting.value = false
        progress.value = 0
        return blobs
      })
      .catch(err => {
        isExtracting.value = false
        progress.value = 0
        error.value = err instanceof Error ? err.message : 'Failed to extract pages'
        return []
      })
  }

  /**
   * Clear error message
   */
  const clearError = (): void => {
    error.value = null
  }

  return {
    // State
    file,
    pageCount,
    selectedPages,
    pageRange,
    previews,
    isProcessing,
    isExtracting,
    progress,
    error,

    // Computed
    hasFile,
    hasSelection,
    selectedPageNumbers,
    canExtract,

    // Actions
    loadFile,
    clearFile,
    togglePage,
    selectRange,
    selectAll,
    clearSelection,
    extractToSingle,
    extractToSeparate,
    clearError,
  }
}

// Export utility functions
export { generateExtractedFilename, generatePageFilename }
