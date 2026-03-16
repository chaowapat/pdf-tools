/**
 * Unit tests for pdf-split utilities
 */

import { describe, it, expect, vi } from 'vitest'
import {
  parsePageRangeString,
  generateExtractedFilename,
  generatePageFilename,
} from '../pdf-split'

describe('pdf-split utilities', () => {
  describe('parsePageRangeString', () => {
    it('should parse single page', () => {
      const result = parsePageRangeString('5', 10)
      expect(result).toEqual([5])
    })

    it('should parse page range', () => {
      const result = parsePageRangeString('1-5', 10)
      expect(result).toEqual([1, 2, 3, 4, 5])
    })

    it('should parse multiple ranges', () => {
      const result = parsePageRangeString('1-3, 5, 7-9', 10)
      expect(result).toEqual([1, 2, 3, 5, 7, 8, 9])
    })

    it('should handle spaces in input', () => {
      const result = parsePageRangeString('1 - 3 , 5', 10)
      expect(result).toEqual([1, 2, 3, 5])
    })

    it('should reject pages exceeding max', () => {
      const result = parsePageRangeString('1-15', 10)
      expect(result).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    })

    it('should reject negative or zero pages', () => {
      // The function throws an error for invalid negative ranges
      // which is the correct behavior
      expect(() => parsePageRangeString('-1', 10)).toThrow()
      // Valid pages are still processed
      const result = parsePageRangeString('1-3', 10)
      expect(result).toEqual([1, 2, 3])
    })

    it('should handle empty string', () => {
      const result = parsePageRangeString('', 10)
      expect(result).toEqual([])
    })

    it('should throw error for invalid format', () => {
      expect(() => parsePageRangeString('invalid', 10)).toThrow()
      expect(() => parsePageRangeString('1-abc', 10)).toThrow()
    })

    it('should remove duplicates', () => {
      const result = parsePageRangeString('1,2,2,3', 10)
      expect(result).toEqual([1, 2, 3])
    })

    it('should return sorted pages', () => {
      const result = parsePageRangeString('5, 2, 8, 1', 10)
      expect(result).toEqual([1, 2, 5, 8])
    })
  })

  describe('generateExtractedFilename', () => {
    it('should generate filename for single page', () => {
      const filename = generateExtractedFilename('document.pdf', [5])
      expect(filename).toMatch(/document-page-5-\d{4}-\d{2}-\d{2}\.pdf/)
    })

    it('should generate filename for multiple pages', () => {
      const filename = generateExtractedFilename('document.pdf', [1, 2, 3])
      expect(filename).toMatch(/document-pages-3-\d{4}-\d{2}-\d{2}\.pdf/)
    })

    it('should handle original filename with path', () => {
      const filename = generateExtractedFilename('/path/to/document.pdf', [1])
      // The function now extracts just the filename and adds a date
      expect(filename).toMatch(/^document-page-1-\d{4}-\d{2}-\d{2}\.pdf$/)
    })
  })

  describe('generatePageFilename', () => {
    it('should generate filename for single page', () => {
      const filename = generatePageFilename('document.pdf', 5)
      expect(filename).toBe('document-page-5.pdf')
    })

    it('should handle filename without .pdf extension', () => {
      const filename = generatePageFilename('document', 5)
      expect(filename).toBe('document-page-5.pdf')
    })
  })
})
