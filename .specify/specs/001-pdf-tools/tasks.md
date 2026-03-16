# PDF Tools - Implementation Tasks

## Phase 1: Project Setup [P]

### Task 1.1: Initialize Vue 3 + Vite Project
```bash
npm create vite@latest . -- --template vue-ts
npm install
```
- [ ] Create Vue 3 project with TypeScript template
- [ ] Verify development server runs (`npm run dev`)

### Task 1.2: Install PDF Libraries
```bash
npm install pdf-lib pdfjs-dist
```
- [ ] Install pdf-lib for PDF operations
- [ ] Install pdfjs-dist for rendering previews
- [ ] Verify installations in package.json

### Task 1.3: Setup Tailwind CSS
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```
- [ ] Install Tailwind CSS dependencies
- [ ] Create tailwind.config.js
- [ ] Create postcss.config.js
- [ ] Add Tailwind directives to src/style.css

### Task 1.4: Configure TypeScript
- [ ] Create src/types/pdf.ts with PDF-related types
- [ ] Configure tsconfig.json for strict mode
- [ ] Setup path aliases (@/components, @/lib, etc.)

## Phase 2: Core PDF Utilities [Parallel]

### Task 2.1: Create PDF Merge Utility
**File:** `src/lib/pdf-merge.ts`
- [ ] Implement `mergePDFs()` function
- [ ] Add error handling for invalid PDFs
- [ ] Add progress callback support
- [ ] Export types for merge options

### Task 2.2: Create PDF Split Utility
**File:** `src/lib/pdf-split.ts`
- [ ] Implement `extractPages()` function
- [ ] Implement `splitByRanges()` function
- [ ] Add error handling for out-of-range page numbers
- [ ] Export types for split operations

### Task 2.3: Create PDF Preview Utility
**File:** `src/lib/pdf-preview.ts`
- [ ] Configure pdfjs worker
- [ ] Implement `renderPagePreview()` function
- [ ] Add caching for rendered previews
- [ ] Handle cleanup of canvas elements

## Phase 3: Composables [Parallel]

### Task 3.1: Create PDF Merge Composable
**File:** `src/composables/usePDFMerge.ts`
- [ ] State for uploaded files
- [ ] State for page order
- [ ] `addFile()` function
- [ ] `removeFile()` function
- [ ] `reorderPages()` function
- [ ] `mergePDFs()` function with loading state
- [ ] Error handling

### Task 3.2: Create PDF Split Composable
**File:** `src/composables/usePDFSplit.ts`
- [ ] State for uploaded file
- [ ] State for page count
- [ ] State for selected pages/ranges
- [ ] `loadFile()` function
- [ ] `selectPages()` function
- [ ] `extractPages()` function with loading state
- [ ] Error handling

## Phase 4: UI Components [Sequential]

### Task 4.1: FileUpload Component
**File:** `src/components/FileUpload.vue`
- [ ] Drag and drop zone
- [ ] File picker button
- [ ] File list display
- [ ] Remove file button
- [ ] File validation (PDF only, 50MB max)
- [ ] Error messages
- [ ] Styling with Tailwind

### Task 4.2: PagePreview Component
**File:** `src/components/PagePreview.vue`
- [ ] Display page thumbnail
- [ ] Show page number
- [ ] Lazy loading
- [ ] Loading placeholder
- [ ] Error state
- [ ] Styling with Tailwind

### Task 4.3: PageList Component
**File:** `src/components/PageList.vue`
- [ ] Grid layout for pages
- [ ] Drag-to-reorder functionality
- [ ] Remove page button
- [ ] Page number display
- [ ] Responsive design
- [ ] Styling with Tailwind

### Task 4.4: PageRangeSelector Component
**File:** `src/components/PageRangeSelector.vue`
- [ ] Input for page ranges (e.g., 1-5, 8, 10-12)
- [ ] Validation of ranges
- [ ] Preview of selected pages
- [ ] Clear selection button
- [ ] Styling with Tailwind

### Task 4.5: DownloadButton Component
**File:** `src/components/DownloadButton.vue`
- [ ] Download button with loading state
- [ ] Generate unique filename
- [ ] Trigger browser download
- [ ] Disabled state when no result
- [ ] Styling with Tailwind

## Phase 5: Feature Panels [Parallel]

### Task 5.1: MergePanel Component
**File:** `src/components/MergePanel.vue`
- [ ] Integrate FileUpload (multi-file mode)
- [ ] Integrate PageList with drag-to-reorder
- [ ] Merge button
- [ ] DownloadButton integration
- [ ] Progress indicator during merge
- [ ] Error display
- [ ] Styling with Tailwind

### Task 5.2: SplitPanel Component
**File:** `src/components/SplitPanel.vue`
- [ ] Integrate FileUpload (single file mode)
- [ ] Page preview grid
- [ ] PageRangeSelector integration
- [ ] Extract button
- [ ] DownloadButton integration (single/batch)
- [ ] Progress indicator during split
- [ ] Error display
- [ ] Styling with Tailwind

## Phase 6: Main App

### Task 6.1: App.vue Structure
**File:** `src/App.vue`
- [ ] Header with title
- [ ] Tab navigation (Merge | Split)
- [ ] Content area for panels
- [ ] Footer with info
- [ ] Styling with Tailwind

### Task 6.2: Tab Navigation
- [ ] Active tab state
- [ ] Switch between Merge/Split panels
- [ ] Keyboard navigation
- [ ] Mobile-friendly design
- [ ] Styling with Tailwind

### Task 6.3: Main Styling
**File:** `src/style.css`
- [ ] Global styles
- [ ] Tailwind directives
- [ ] Custom animations
- [ ] Dark mode support (optional)

## Phase 7: Build & Deploy [Sequential]

### Task 7.1: Build Configuration
**File:** `vite.config.ts`
- [ ] Configure Vue plugin
- [ ] Set build target
- [ ] Optimize chunk size
- [ ] Configure path aliases

### Task 7.2: Production Build
- [ ] Run `npm run build`
- [ ] Verify no TypeScript errors
- [ ] Check bundle size
- [ ] Test production build locally

### Task 7.3: Cloudflare Pages Setup
- [ ] Create Cloudflare Pages project
- [ ] Configure build command (`npm run build`)
- [ ] Configure output directory (`dist`)
- [ ] Deploy to Cloudflare Pages
- [ ] Test deployed application

### Task 7.4: Optional - Git Integration
- [ ] Initialize git repo
- [ ] Create .gitignore
- [ ] Commit initial code
- [ ] Connect to GitHub
- [ ] Configure auto-deploy on push

## Task Execution Order

```
Phase 1 (Setup)
  ├─ Task 1.1 → Task 1.2 → Task 1.3 → Task 1.4

Phase 2 (Utilities) [After Phase 1, Parallel]
  ├─ Task 2.1
  ├─ Task 2.2
  └─ Task 2.3

Phase 3 (Composables) [After Phase 2, Parallel]
  ├─ Task 3.1 [uses 2.1]
  └─ Task 3.2 [uses 2.2, 2.3]

Phase 4 (Components) [After Phase 2-3]
  ├─ Task 4.1 → Task 4.2 → Task 4.3 → Task 4.4 → Task 4.5

Phase 5 (Panels) [After Phase 3-4, Parallel]
  ├─ Task 5.1 [uses 3.1, 4.1, 4.3, 4.5]
  └─ Task 5.2 [uses 3.2, 4.1, 4.2, 4.4, 4.5]

Phase 6 (Main App) [After Phase 5]
  ├─ Task 6.1
  ├─ Task 6.2
  └─ Task 6.3

Phase 7 (Build & Deploy) [After Phase 6]
  ├─ Task 7.1 → Task 7.2 → Task 7.3 → Task 7.4
```

## Checkpoints

### Checkpoint 1: Project Ready
After Phase 1, verify:
- [ ] Development server runs
- [ ] All dependencies installed
- [ ] Tailwind CSS configured

### Checkpoint 2: Core Utilities Ready
After Phase 2-3, verify:
- [ ] PDF merge works (test with sample files)
- [ ] PDF split works (test with sample files)
- [ ] Preview rendering works

### Checkpoint 3: UI Ready
After Phase 4-5, verify:
- [ ] All components render correctly
- [ ] Drag and drop works
- [ ] File validation works
- [ ] Panels are functional

### Checkpoint 4: App Complete
After Phase 6, verify:
- [ ] Tab navigation works
- [ ] Both merge and split panels work
- [ ] Responsive design works
- [ ] No console errors

### Checkpoint 5: Deployed
After Phase 7, verify:
- [ ] Production build succeeds
- [ ] App works on Cloudflare Pages
- [ ] Performance is acceptable
- [ ] All features work in production
