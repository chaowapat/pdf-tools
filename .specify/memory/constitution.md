# PDF Tools - Project Constitution

## Project Principles

### Core Values
1. **Privacy First** - All PDF processing happens client-side. No files are uploaded to any server.
2. **Performance** - Fast, responsive UI with minimal bundle size.
3. **Simplicity** - Clean, intuitive interface that anyone can use.
4. **Open Source** - Free and open for everyone to use and contribute.

### Technical Standards
1. **Client-Side Only** - Use pdf-lib and pdfjs-dist for browser-based PDF processing.
2. **Modern Stack** - Vue 3 with Composition API, TypeScript, Vite, Tailwind CSS.
3. **Type Safety** - All code must be written in TypeScript.
4. **Clean Code** - Follow Vue 3 best practices, maintainable and well-documented code.

### Development Guidelines
1. **Testing** - Test PDF merge/split with various file sizes and types.
2. **Accessibility** - Ensure the app is keyboard accessible and screen reader friendly.
3. **Progressive Enhancement** - Core functionality must work without JavaScript.
4. **Error Handling** - Provide clear, user-friendly error messages.

### Deployment
1. **Static Hosting** - Deploy to Cloudflare Pages as a static site.
2. **No Backend** - No server-side processing required.
3. **CDN** - Leverage Cloudflare's global CDN for fast loading.
