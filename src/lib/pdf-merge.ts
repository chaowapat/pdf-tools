/**
 * PDF Merge utilities using pdf-lib
 */

import { PDFDocument } from 'pdf-lib'
import type { PDFFile, MergeOptions } from '@/types/pdf'

/**
 * Merge multiple PDF files into a single PDF
 */
export async function mergePDFs(
  files: File[],
  options?: MergeOptions
): Promise<Uint8Array> {
  if (files.length === 0) {
    throw new Error('No files provided for merging')
  }

  if (files.length === 1) {
    // Return single file as-is
    return await files[0].arrayBuffer()
  }

  try {
    const merged = await PDFDocument.create()

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await PDFDocument.load(arrayBuffer)
      const pages = await merged.copyPages(pdf, pdf.getPageIndices())
      pages.forEach(page => merged.addPage(page))

      options?.onProgress?.(i + 1, files.length)
    }

    return await merged.save()
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to merge PDFs: ${error.message}`)
    }
    throw new Error('Failed to merge PDFs')
  }
}

/**
 * Get page count of a PDF file
 */
export async function getPDFPageCount(file: File): Promise<number> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await PDFDocument.load(arrayBuffer)
    return pdf.getPageCount()
  } catch (error) {
    throw new Error(`Failed to read PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Generate filename for merged PDF
 */
export function generateMergedFilename(count: number): string {
  const date = new Date()
  const dateStr = date.toISOString().split('T')[0]
  return `merged-${count}-pdfs-${dateStr}.pdf`
}

/**
 * Validate PDF file
 */
export function isValidPDFFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.endsWith('.pdf')
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Check if file size is within limit (50MB)
 */
export function isFileSizeValid(file: File, maxSizeMB: number = 50): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  return file.size <= maxSizeBytes
}
