# PDF Tools - Implementation Plan

## Tech Stack

### Frontend
- **Framework:** Vue 3.4+ with Composition API + `<script setup>`
- **Language:** TypeScript 5.3+
- **Build Tool:** Vite 5.0+
- **Styling:** Tailwind CSS 3.4+ with PostCSS

### PDF Processing
- **pdf-lib 1.17+** - For PDF merge and split operations
- **pdfjs-dist 4.0+** - For rendering PDF page previews

### Deployment
- **Hosting:** Cloudflare Pages (static site)
- **Type:** Client-side only, no backend

## Architecture

### Project Structure
```
pdf-tools/
├── .specify/                    # Spec Kit artifacts
├── .claude/                     # Claude Code commands
├── src/
│   ├── components/
│   │   ├── MergePanel.vue       # PDF merge interface
│   │   ├── SplitPanel.vue       # PDF split interface
│   │   ├── FileUpload.vue       # Drag & drop file upload
│   │   ├── PagePreview.vue      # PDF page thumbnail
│   │   ├── PageList.vue         # List of pages with drag-to-reorder
│   │   ├── PageRangeSelector.vue # Page range input for split
│   │   └── DownloadButton.vue   # Download processed PDF
│   ├── lib/
│   │   ├── pdf-merge.ts         # Merge logic using pdf-lib
│   │   ├── pdf-split.ts         # Split logic using pdf-lib
│   │   └── pdf-preview.ts       # Preview rendering using pdfjs
│   ├── composables/
│   │   ├── usePDFMerge.ts       # Merge state management
│   │   └── usePDFSplit.ts       # Split state management
│   ├── types/
│   │   └── pdf.ts               # TypeScript types
│   ├── App.vue                  # Main app with tabs
│   ├── main.ts                  # App entry point
│   └── style.css                # Global styles
├── public/                      # Static assets
├── index.html                   # HTML template
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind configuration
├── tsconfig.json                # TypeScript configuration
└── package.json                 # Dependencies
```

### Component Hierarchy
```
App.vue
├── Header (title + tabs)
└── Main Content
    ├── MergePanel
    │   ├── FileUpload (multi-file)
    │   ├── PageList (with drag-to-reorder)
    │   └── DownloadButton
    └── SplitPanel
        ├── FileUpload (single file)
        ├── PagePreview (all pages)
        ├── PageRangeSelector
        └── DownloadButton
```

## Implementation Details

### Phase 1: Project Setup

#### Initialize Vue 3 Project
```bash
npm create vite@latest pdf-tools -- --template vue-ts
cd pdf-tools
npm install
```

#### Install Dependencies
```bash
# PDF libraries
npm install pdf-lib pdfjs-dist

# Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

#### Configure Tailwind CSS
```js
// tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Phase 2: Core PDF Features

#### PDF Merge Implementation (pdf-merge.ts)
```typescript
import { PDFDocument } from 'pdf-lib'

export async function mergePDFs(files: File[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create()

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer())
    const pages = await merged.copyPages(pdf, pdf.getPageIndices())
    pages.forEach(page => merged.addPage(page))
  }

  return merged.save()
}
```

#### PDF Split Implementation (pdf-split.ts)
```typescript
import { PDFDocument } from 'pdf-lib'

export async function extractPages(
  file: File,
  pageNumbers: number[]
): Promise<Uint8Array> {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const newPdf = await PDFDocument.create()
  const pages = await newPdf.copyPages(source, pageNumbers)
  pages.forEach(page => newPdf.addPage(page))
  return newPdf.save()
}

export async function splitByRanges(
  file: File,
  ranges: Array<[number, number]>
): Promise<Uint8Array[]> {
  const source = await PDFDocument.load(await file.arrayBuffer())
  const results: Uint8Array[] = []

  for (const [start, end] of ranges) {
    const newPdf = await PDFDocument.create()
    const pageIndices = Array.from(
      { length: end - start + 1 },
      (_, i) => start + i
    )
    const pages = await newPdf.copyPages(source, pageIndices)
    pages.forEach(page => newPdf.addPage(page))
    results.push(await newPdf.save())
  }

  return results
}
```

#### PDF Preview Implementation (pdf-preview.ts)
```typescript
import * as pdfjs from 'pdfjs-dist'

// Configure worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`

export async function renderPagePreview(
  file: File,
  pageNumber: number = 1,
  scale: number = 0.5
): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument(arrayBuffer).promise
  const page = await pdf.getPage(pageNumber)
  const viewport = page.getViewport({ scale })

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  canvas.width = viewport.width
  canvas.height = viewport.height

  await page.render({ canvasContext: context, viewport }).promise
  return canvas.toDataURL()
}
```

### Phase 3: UI Components

#### FileUpload Component
- Drag and drop zone
- File picker button
- File list display
- Remove file button
- File validation (PDF only, size limit)

#### MergePanel Component
- Multi-file upload
- Page preview for each file
- Drag-to-reorder pages
- Merge button
- Download button

#### SplitPanel Component
- Single file upload
- Page grid preview
- Page range selector
- Extract button
- Download buttons

### Phase 4: Styling with Tailwind CSS

#### Color Scheme
```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: '#3b82f6',  // blue-500
      secondary: '#64748b', // slate-500
      success: '#22c55e',  // green-500
      error: '#ef4444',    // red-500
    }
  }
}
```

#### Responsive Design
- Mobile: 1 column, stacked layout
- Tablet: 2 columns for page previews
- Desktop: 3-4 columns for page previews

### Phase 5: Build & Deploy

#### Build Configuration
```ts
// vite.config.ts
export default defineConfig({
  plugins: [vue()],
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1000,
  },
})
```

#### Cloudflare Pages Deployment
```bash
# Build
npm run build

# Deploy
npx wrangler pages deploy dist
```

Or connect Git repo for automatic deployments.

## External Dependencies

### Package.json
```json
{
  "name": "pdf-tools",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "pdf-lib": "^1.17.1",
    "pdfjs-dist": "^4.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "vue-tsc": "^1.8.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

## Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Considerations
- Lazy load pdfjs worker
- Use virtual scrolling for large page lists
- Cache rendered page previews
- Compress PDF output when possible
- Progressive loading for page thumbnails
