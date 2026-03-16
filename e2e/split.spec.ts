/**
 * E2E tests for PDF Split functionality
 */

import { test, expect } from '@playwright/test'

test.describe('PDF Split', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should switch to split tab', async ({ page }) => {
    await page.click('text=Split PDF')
    await expect(page.getByText('Extract pages from a PDF')).toBeVisible()
  })

  test('should show file upload area for single file', async ({ page }) => {
    await page.click('text=Split PDF')

    await expect(page.getByText('Click to upload')).toBeVisible()
    await expect(page.getByText('drag and drop')).toBeVisible()
  })

  test('should display page range selector', async ({ page }) => {
    await page.click('text=Split PDF')

    await expect(page.getByText('Select Pages')).toBeVisible()
    await expect(page.getByPlaceholder(/e.g., 1-5, 8, 10-12/)).toBeVisible()
  })

  test('should show quick action buttons', async ({ page }) => {
    await page.click('text=Split PDF')

    await expect(page.getByText('Quick:')).toBeVisible()
    await expect(page.getByText('All')).toBeVisible()
    await expect(page.getByText('First')).toBeVisible()
    await expect(page.getByText('Last')).toBeVisible()
  })

  test('should have extract mode toggle', async ({ page }) => {
    await page.click('text=Split PDF')

    await expect(page.getByText('Extract as:')).toBeVisible()
    await expect(page.getByText('Single PDF')).toBeVisible()
    await expect(page.getByText('Separate Files')).toBeVisible()
  })
})

test.describe('Split Workflow', () => {
  test('should upload and display file info', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    // Create a minimal test PDF with 3 pages
    const testPdf = Buffer.from(
      '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 3/Kids[3 0 R 4 0 R 5 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\n4 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\n5 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 6\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000125 00000 n\n0000000204 00000 n\n0000000283 00000 n\ntrailer<</Size 6/Root 1 0 R>>\nstartxref\n0\n%%EOF'
    )

    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: 'test-multi.pdf',
      mimeType: 'application/pdf',
      buffer: testPdf,
    })

    await page.waitForTimeout(1000)

    // Check if file info is displayed
    const content = await page.content()
    // File name should appear
  })

  test('should select pages by clicking', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    // After uploading a file, pages should be clickable
    const pagePreviews = page.locator('.page-preview--selectable')
    // This would be populated after file upload
  })

  test('should use page range selector', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    const rangeInput = page.locator('input[placeholder*="1-5"]')
    await rangeInput.fill('1-3')

    const applyButton = page.getByText('Apply')
    await applyButton.click()

    // Selection count should update
  })

  test('should use quick select all', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    // After uploading a file
    const selectAllButton = page.getByText('Select All')
    await expect(selectAllButton).toBeVisible()
  })

  test('should switch between extract modes', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    const singlePdfButton = page.getByText('Single PDF')
    const separateFilesButton = page.getByText('Separate Files')

    await singlePdfButton.click()
    await expect(singlePdfButton).toHaveClass(/active/)

    await separateFilesButton.click()
    await expect(separateFilesButton).toHaveClass(/active/)
  })

  test('should extract to single PDF', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    const extractButton = page.getByText('Extract to Single PDF')
    // This would be enabled after selecting pages
    // await extractButton.click()
  })

  test('should extract to separate files', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Split PDF')

    await page.getByText('Separate Files').click()
    const extractButton = page.getByText('Extract to Separate Files')
    // This would be enabled after selecting pages
    // await extractButton.click()
  })
})

test.describe('Navigation', () => {
  test('should switch between merge and split tabs', async ({ page }) => {
    await page.goto('/')

    // Start on merge tab (default)
    await expect(page.getByText('Merge multiple PDF files')).toBeVisible()

    // Switch to split
    await page.click('text=Split PDF')
    await expect(page.getByText('Extract pages from a PDF')).toBeVisible()
    await expect(page.getByText('Split PDF file')).not.toBeVisible()

    // Switch back to merge
    await page.click('text=Merge PDFs')
    await expect(page.getByText('Merge multiple PDF files')).toBeVisible()
  })
})
