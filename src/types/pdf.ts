/**
 * PDF-related type definitions
 */

export interface PDFPage {
  id: string
  pageNumber: number
  fileIndex: number
  preview?: string
}

export interface PDFFile {
  id: string
  file: File
  name: string
  size: number
  pageCount?: number
  preview?: string
}

export interface PageRange {
  start: number
  end: number
}

export interface MergeOptions {
  onProgress?: (current: number, total: number) => void
}

export interface SplitOptions {
  onProgress?: (current: number, total: number) => void
}

export interface PDFMergeResult {
  blob: Blob
  filename: string
}

export interface PDFSplitResult {
  blobs: Blob[]
  filename: string
}
