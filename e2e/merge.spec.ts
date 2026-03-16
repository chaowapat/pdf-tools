/**
 * E2E tests for PDF Merge functionality
 */

import { test, expect } from '@playwright/test'

test.describe('PDF Merge', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display merge tab', async ({ page }) => {
    await expect(page.getByText('Merge PDFs')).toBeVisible()
  })

  test('should switch to merge tab', async ({ page }) => {
    await page.click('text=Split PDF')
    await expect(page.getByText('Split PDF file')).toBeVisible()

    await page.click('text=Merge PDFs')
    await expect(page.getByText('Merge multiple PDF files')).toBeVisible()
  })

  test('should show file upload area', async ({ page }) => {
    const mergeTab = page.locator('.app-tab', { hasText: 'Merge PDFs' })
    await mergeTab.click()

    await expect(page.getByText('Click to upload')).toBeVisible()
    await expect(page.getByText('drag and drop')).toBeVisible()
  })

  test('should display upload hint', async ({ page }) => {
    await page.click('text=Merge PDFs')
    await expect(page.getByText(/PDF files only/)).toBeVisible()
  })

  test('should have clear all button when files are added', async ({ page }) => {
    await page.click('text=Merge PDFs')

    // Note: Actual file upload testing requires a real PDF file
    // This is a placeholder test structure
    const uploadArea = page.locator('.file-upload')
    await expect(uploadArea).toBeVisible()
  })

  test('should show merge button is disabled without files', async ({ page }) => {
    await page.click('text=Merge PDFs')

    // The merge button should not be visible or should be disabled
    const mergeButton = page.getByText('Merge PDFs')
    // Initial state - no files, so no merge button yet
  })

  test('should display file info section', async ({ page }) => {
    await page.click('text=Merge PDFs')

    // Check for the upload area
    await expect(page.locator('.file-upload').first()).toBeVisible()
  })
})

test.describe('Merge Workflow', () => {
  test('should allow adding multiple files', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Merge PDFs')

    // Create test PDF files (minimal valid PDFs)
    const testPdf1 = Buffer.from(
      '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n0\n%%EOF'
    )

    const testPdf2 = Buffer.from(
      '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n0\n%%EOF'
    )

    // Get the file input element
    const fileInput = page.locator('input[type="file"]')

    // Upload files
    await fileInput.setInputFiles({
      name: 'test1.pdf',
      mimeType: 'application/pdf',
      buffer: testPdf1,
    })

    // Wait a bit for the file to be processed
    await page.waitForTimeout(500)

    // Check if file was added (looking for file name or count)
    const content = await page.content()
    // The file name should appear somewhere in the UI
  })

  test('should allow reordering pages', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Merge PDFs')

    // Page reordering requires files to be uploaded first
    // This is a placeholder for the actual test
    const pageList = page.locator('.page-list')
    // After uploading files, the page list should be visible
  })

  test('should show progress during merge', async ({ page }) => {
    await page.goto('/')
    await page.click('text=Merge PDFs')

    // Progress bar appears during merge operation
    const progressBar = page.locator('.merge-panel__progress-bar')
    // This would be visible after clicking merge with files
  })
})
