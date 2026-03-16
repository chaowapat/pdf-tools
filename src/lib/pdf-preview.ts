/**
 * PDF Preview rendering using pdfjs-dist
 */

import * as pdfjs from 'pdfjs-dist'

// Configure pdfjs worker
// Using CDN version that matches the installed pdfjs-dist version
const PDFJS_VERSION = pdfjs.version
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.mjs`

/**
 * Preview cache to avoid re-rendering the same pages
 */
const previewCache = new Map<string, string>()

/**
 * Render a PDF page as a data URL
 */
export async function renderPagePreview(
  file: File,
  pageNumber: number = 1,
  scale: number = 0.5
): Promise<string> {
  const cacheKey = `${file.name}-${file.size}-${pageNumber}-${scale}`

  // Check cache first
  if (previewCache.has(cacheKey)) {
    return previewCache.get(cacheKey)!
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
    const pdf = await loadingTask.promise
    const page = await pdf.getPage(pageNumber)

    const viewport = page.getViewport({ scale })

    // Create canvas
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')!

    canvas.width = viewport.width
    canvas.height = viewport.height

    // Render page
    await page.render({
      canvasContext: context,
      viewport
    }).promise

    // Convert to data URL
    const dataUrl = canvas.toDataURL('image/png', 0.7)

    // Cache the result
    previewCache.set(cacheKey, dataUrl)

    // Clean up
    canvas.remove()

    return dataUrl
  } catch (error) {
    console.error('Failed to render page preview:', error)
    throw new Error(`Failed to render page ${pageNumber}`)
  }
}

/**
 * Render multiple pages from a PDF
 */
export async function renderPagePreviews(
  file: File,
  pageNumbers: number[],
  scale: number = 0.3
): Promise<Map<number, string>> {
  const results = new Map<number, string>()

  // Render pages in parallel batches of 3
  const batchSize = 3
  for (let i = 0; i < pageNumbers.length; i += batchSize) {
    const batch = pageNumbers.slice(i, i + batchSize)
    const promises = batch.map(async pageNum => {
      try {
        const preview = await renderPagePreview(file, pageNum, scale)
        return { pageNum, preview }
      } catch {
        return { pageNum, preview: '' }
      }
    })

    const results_batch = await Promise.all(promises)
    results_batch.forEach(({ pageNum, preview }) => {
      if (preview) {
        results.set(pageNum, preview)
      }
    })
  }

  return results
}

/**
 * Get page count of a PDF file
 */
export async function getPDFPageCount(file: File): Promise<number> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
    const pdf = await loadingTask.promise
    return pdf.numPages
  } catch (error) {
    console.error('Failed to get page count:', error)
    throw new Error('Failed to read PDF file')
  }
}

/**
 * Clear the preview cache
 */
export function clearPreviewCache(): void {
  previewCache.clear()
}

/**
 * Get preview size based on container width
 */
export function getPreviewScale(containerWidth: number): number {
  // Base scale on container width, assuming standard PDF is ~600px wide
  return Math.max(0.2, Math.min(1.0, containerWidth / 800))
}
