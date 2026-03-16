/**
 * Component tests for PagePreview
 */

import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PagePreview from '../PagePreview.vue'

describe('PagePreview component', () => {
  it('renders empty state without preview', () => {
    const wrapper = mount(PagePreview)
    expect(wrapper.find('.page-preview__empty').exists()).toBe(true)
  })

  it('renders image when preview is provided', () => {
    const wrapper = mount(PagePreview, {
      props: {
        preview: 'data:image/png;base64,iVBORw0KG...',
        pageNumber: 1,
      },
    })

    const img = wrapper.find('.page-preview__image')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('data:image/png;base64,iVBORw0KG...')
  })

  it('shows page number when provided', () => {
    const wrapper = mount(PagePreview, {
      props: { pageNumber: 5 },
    })

    expect(wrapper.text()).toContain('5')
  })

  it('applies selected class when selected', () => {
    const wrapper = mount(PagePreview, {
      props: {
        preview: 'data:image/png;base64,iVBORw0KG...',
        selected: true,
      },
    })

    expect(wrapper.find('.page-preview').classes()).toContain('page-preview--selected')
  })

  it('shows checkmark when selected', () => {
    const wrapper = mount(PagePreview, {
      props: {
        preview: 'data:image/png;base64,iVBORw0KG...',
        selectable: true,
        selected: true,
      },
    })

    // The checkmark is shown when selectable AND selected
    const checkmark = wrapper.find('.page-preview__check')
    expect(checkmark.exists()).toBe(true)
  })

  it('emits click event when selectable and clicked', async () => {
    const wrapper = mount(PagePreview, {
      props: {
        preview: 'data:image/png;base64,iVBORw0KG...',
        selectable: true,
      },
    })

    await wrapper.find('.page-preview').trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('does not emit click when not selectable', async () => {
    const wrapper = mount(PagePreview, {
      props: {
        preview: 'data:image/png;base64,iVBORw0KG...',
        selectable: false,
      },
    })

    await wrapper.find('.page-preview').trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
  })

  it('shows loading state when loading', () => {
    const wrapper = mount(PagePreview, {
      props: { loading: true },
    })

    expect(wrapper.find('.page-preview__loading').exists()).toBe(true)
  })

  it('applies size classes', () => {
    const wrapperSm = mount(PagePreview, {
      props: { size: 'sm' },
    })
    expect(wrapperSm.find('.page-preview').classes()).toContain('page-preview--sm')

    const wrapperLg = mount(PagePreview, {
      props: { size: 'lg' },
    })
    expect(wrapperLg.find('.page-preview').classes()).toContain('page-preview--lg')
  })
})
