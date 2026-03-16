/**
 * PDF Split utilities using pdf-lib
 */

import { PDFDocument } from 'pdf-lib'
import type { PageRange, SplitOptions } from '@/types/pdf'

/**
 * Extract specific pages from a PDF
 */
export async function extractPages(
  file: File,
  pageNumbers: number[],
  options?: SplitOptions
): Promise<Uint8Array> {
  if (pageNumbers.length === 0) {
    throw new Error('No pages selected for extraction')
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    const source = await PDFDocument.load(arrayBuffer)
    const totalPages = source.getPageCount()

    // Validate page numbers (convert to 0-based and check bounds)
    const validPages = pageNumbers
      .map(n => n - 1) // Convert to 0-based
      .filter(n => n >= 0 && n < totalPages)
      .sort((a, b) => a - b) // Sort ascending

    if (validPages.length === 0) {
      throw new Error('No valid pages selected')
    }

    const newPdf = await PDFDocument.create()
    const pages = await newPdf.copyPages(source, validPages)
    pages.forEach(page => newPdf.addPage(page))

    options?.onProgress?.(1, 1)

    return await newPdf.save()
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to extract pages: ${error.message}`)
    }
    throw new Error('Failed to extract pages')
  }
}

/**
 * Split PDF by page ranges
 * Returns an array of PDFs, one for each range
 */
export async function splitByRanges(
  file: File,
  ranges: PageRange[],
  options?: SplitOptions
): Promise<Uint8Array[]> {
  if (ranges.length === 0) {
    throw new Error('No ranges provided for splitting')
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    const source = await PDFDocument.load(arrayBuffer)
    const totalPages = source.getPageCount()

    const results: Uint8Array[] = []

    for (let i = 0; i < ranges.length; i++) {
      const { start, end } = ranges[i]

      // Validate and convert to 0-based
      const startIdx = Math.max(0, start - 1)
      const endIdx = Math.min(totalPages - 1, end - 1)

      if (startIdx > endIdx || startIdx >= totalPages) {
        throw new Error(`Invalid range: ${start}-${end}`)
      }

      const pageIndices = Array.from(
        { length: endIdx - startIdx + 1 },
        (_, j) => startIdx + j
      )

      const newPdf = await PDFDocument.create()
      const pages = await newPdf.copyPages(source, pageIndices)
      pages.forEach(page => newPdf.addPage(page))

      results.push(await newPdf.save())

      options?.onProgress?.(i + 1, ranges.length)
    }

    return results
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to split PDF: ${error.message}`)
    }
    throw new Error('Failed to split PDF')
  }
}

/**
 * Split PDF into individual pages
 * Returns an array of PDFs, one per page
 */
export async function splitToPages(
  file: File,
  options?: SplitOptions
): Promise<Uint8Array[]> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const source = await PDFDocument.load(arrayBuffer)
    const totalPages = source.getPageCount()

    const results: Uint8Array[] = []

    for (let i = 0; i < totalPages; i++) {
      const newPdf = await PDFDocument.create()
      const [page] = await newPdf.copyPages(source, [i])
      newPdf.addPage(page)
      results.push(await newPdf.save())

      options?.onProgress?.(i + 1, totalPages)
    }

    return results
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to split PDF: ${error.message}`)
    }
    throw new Error('Failed to split PDF')
  }
}

/**
 * Parse page range string (e.g., "1-5, 8, 10-12")
 * Returns array of page numbers
 */
export function parsePageRangeString(rangeStr: string, maxPages: number): number[] {
  const pages: number[] = []

  // Handle empty string
  if (!rangeStr || rangeStr.trim() === '') {
    return pages
  }

  // Split by comma and process each part
  const parts = rangeStr.split(',').map(p => p.trim()).filter(p => p !== '')

  for (const part of parts) {
    if (part.includes('-')) {
      // Range like "1-5"
      const [start, end] = part.split('-').map(n => parseInt(n.trim()))
      if (isNaN(start) || isNaN(end)) {
        throw new Error(`Invalid range: ${part}`)
      }
      for (let i = start; i <= end; i++) {
        if (i > 0 && i <= maxPages && !pages.includes(i)) {
          pages.push(i)
        }
      }
    } else {
      // Single page
      const page = parseInt(part)
      if (isNaN(page)) {
        throw new Error(`Invalid page number: ${part}`)
      }
      if (page > 0 && page <= maxPages && !pages.includes(page)) {
        pages.push(page)
      }
    }
  }

  return pages.sort((a, b) => a - b)
}

/**
 * Generate filename for extracted/split PDF
 */
export function generateExtractedFilename(originalName: string, pages: number[]): string {
  const date = new Date()
  const dateStr = date.toISOString().split('T')[0]
  // Extract just the filename, not the path
  const baseName = originalName.split('/').pop()!.split('\\').pop()!.replace('.pdf', '')

  if (pages.length === 1) {
    return `${baseName}-page-${pages[0]}-${dateStr}.pdf`
  }

  return `${baseName}-pages-${pages.length}-${dateStr}.pdf`
}

/**
 * Generate filename for single page extraction
 */
export function generatePageFilename(originalName: string, pageNumber: number): string {
  const baseName = originalName.replace('.pdf', '')
  return `${baseName}-page-${pageNumber}.pdf`
}
