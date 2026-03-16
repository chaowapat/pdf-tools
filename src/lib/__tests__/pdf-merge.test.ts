/**
 * Unit tests for pdf-merge utilities
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  isValidPDFFile,
  isFileSizeValid,
  formatFileSize,
  generateMergedFilename,
  getPDFPageCount,
  mergePDFs
} from '../pdf-merge'
import { PDFDocument } from 'pdf-lib'

// Mock pdf-lib
vi.mock('pdf-lib', () => ({
  PDFDocument: {
    create: vi.fn(),
    load: vi.fn(),
  },
}))

describe('pdf-merge utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('isValidPDFFile', () => {
    it('should accept PDF files by MIME type', () => {
      const file = new File([''], 'test.pdf', { type: 'application/pdf' })
      expect(isValidPDFFile(file)).toBe(true)
    })

    it('should accept PDF files by extension', () => {
      const file = new File([''], 'test.pdf', { type: 'application/octet-stream' })
      expect(isValidPDFFile(file)).toBe(true)
    })

    it('should reject non-PDF files', () => {
      const file = new File([''], 'test.txt', { type: 'text/plain' })
      expect(isValidPDFFile(file)).toBe(false)
    })
  })

  describe('isFileSizeValid', () => {
    it('should accept files within limit', () => {
      const file = new File(['x'.repeat(10 * 1024 * 1024)], 'test.pdf') // 10MB
      expect(isFileSizeValid(file, 50)).toBe(true)
    })

    it('should reject files exceeding limit', () => {
      const file = new File(['x'.repeat(51 * 1024 * 1024)], 'test.pdf') // 51MB
      expect(isFileSizeValid(file, 50)).toBe(false)
    })

    it('should use 50MB as default limit', () => {
      const file = new File(['x'.repeat(51 * 1024 * 1024)], 'test.pdf')
      expect(isFileSizeValid(file)).toBe(false)
    })
  })

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(0)).toBe('0 Bytes')
      expect(formatFileSize(500)).toBe('500 Bytes')
    })

    it('should format KB', () => {
      expect(formatFileSize(1024)).toBe('1 KB')
      expect(formatFileSize(1536)).toBe('1.5 KB')
    })

    it('should format MB', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1 MB')
      expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB')
    })

    it('should format GB', () => {
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB')
    })
  })

  describe('generateMergedFilename', () => {
    it('should generate filename with count and date', () => {
      const filename = generateMergedFilename(3)
      expect(filename).toMatch(/merged-3-pdfs-\d{4}-\d{2}-\d{2}\.pdf/)
    })
  })

  describe('getPDFPageCount', () => {
    it('should return page count for valid PDF', async () => {
      const mockPdf = {
        getPageCount: vi.fn().mockReturnValue(5),
      }
      vi.mocked(PDFDocument.load).mockResolvedValue(mockPdf as any)

      const file = new File([''], 'test.pdf', { type: 'application/pdf' })
      const count = await getPDFPageCount(file)

      expect(count).toBe(5)
      expect(PDFDocument.load).toHaveBeenCalled()
    })

    it('should throw error for invalid PDF', async () => {
      vi.mocked(PDFDocument.load).mockRejectedValue(new Error('Invalid PDF'))

      const file = new File([''], 'test.pdf', { type: 'application/pdf' })

      await expect(getPDFPageCount(file)).rejects.toThrow('Failed to read PDF')
    })
  })

  describe('mergePDFs', () => {
    it('should throw error for empty file list', async () => {
      await expect(mergePDFs([])).rejects.toThrow('No files provided')
    })

    it('should return single file as-is', async () => {
      const file = new File([''], 'test.pdf', { type: 'application/pdf' })
      const result = await mergePDFs([file])

      expect(result).toBeInstanceOf(ArrayBuffer)
    })

    it('should merge multiple files', async () => {
      const mockMergedPdf = {
        save: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
        addPage: vi.fn(),
        copyPages: vi.fn().mockResolvedValue([]),
      }

      const mockPdf = {
        getPageIndices: vi.fn().mockReturnValue([0, 1]),
      }

      vi.mocked(PDFDocument.create).mockResolvedValue(mockMergedPdf as any)
      vi.mocked(PDFDocument.load).mockResolvedValue(mockPdf as any)

      const file1 = new File([''], 'test1.pdf', { type: 'application/pdf' })
      const file2 = new File([''], 'test2.pdf', { type: 'application/pdf' })

      const result = await mergePDFs([file1, file2])

      expect(result).toBeInstanceOf(Uint8Array)
      expect(PDFDocument.create).toHaveBeenCalled()
    })
  })
})
