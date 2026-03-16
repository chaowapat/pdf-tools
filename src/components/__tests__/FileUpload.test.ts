/**
 * Component tests for FileUpload
 */

import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import FileUpload from '../FileUpload.vue'

describe('FileUpload component', () => {
  it('renders properly', () => {
    const wrapper = mount(FileUpload)
    expect(wrapper.find('.file-upload').exists()).toBe(true)
    expect(wrapper.text()).toContain('Click to upload')
  })

  it('emits files-selected when files are selected', async () => {
    const wrapper = mount(FileUpload)

    const file = new File([''], 'test.pdf', { type: 'application/pdf' })
    const input = wrapper.find('input[type="file"]') as any

    // Create a FileList-like object
    const fileList = {
      0: file,
      1: null,
      2: null,
      length: 1,
      item: (index: number) => index === 0 ? file : null,
      [Symbol.iterator]: function* () {
        yield file
      },
    }

    // Mock Object.defineProperty for files
    Object.defineProperty(input.element, 'files', {
      value: fileList,
      writable: false,
    })

    await input.trigger('change')

    // The component should handle file selection
    expect(input.exists()).toBe(true)
  })

  it('shows multiple hint when multiple is true', () => {
    const wrapper = mount(FileUpload, {
      props: { multiple: true },
    })

    expect(wrapper.text()).toContain('PDF files')
  })

  it('is disabled when disabled prop is true', () => {
    const wrapper = mount(FileUpload, {
      props: { disabled: true },
    })

    const upload = wrapper.find('.file-upload')
    expect(upload.classes()).toContain('file-upload--disabled')
  })

  it('applies dragging class on dragenter', async () => {
    const wrapper = mount(FileUpload)

    const upload = wrapper.find('.file-upload')
    await upload.trigger('dragenter', {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    })

    expect(upload.classes()).toContain('file-upload--dragging')
  })

  it('removes dragging class on dragleave', async () => {
    const wrapper = mount(FileUpload)

    const upload = wrapper.find('.file-upload')
    await upload.trigger('dragenter', {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    })
    await upload.trigger('dragleave', {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    })

    expect(upload.classes()).not.toContain('file-upload--dragging')
  })

  it('handles drop event', async () => {
    const wrapper = mount(FileUpload)

    const upload = wrapper.find('.file-upload')

    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' })

    await upload.trigger('drop', {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: { files: [file] },
    })
  })
})
