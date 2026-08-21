import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import App from '@/App.vue'

describe('App', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders title and ItemsTreeGrid', () => {
    const wrapper = mount(App, {
      global: {
        stubs: {
          ItemsTreeGrid: {
            name: 'ItemsTreeGrid',
            template: '<div class="items-tree-grid-stub" />',
          },
        },
      },
    })

    expect(wrapper.find('h1').text()).toContain('Пример отображения')
    expect(wrapper.findComponent({ name: 'ItemsTreeGrid' }).exists()).toBe(true)
  })
})
