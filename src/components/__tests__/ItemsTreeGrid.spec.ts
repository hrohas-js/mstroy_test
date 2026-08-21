import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ItemsTreeGrid from '@/components/ItemsTreeGrid.vue'
import { useItemsStore } from '@/stores/items'
import type { ColDef, ValueGetterParams } from 'ag-grid-community'
import type { Item } from '@/types'

type GridItem = Item & { parent: string | null }

describe('ItemsTreeGrid', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  function mountGrid() {
    return mount(ItemsTreeGrid, {
      global: {
        stubs: {
          AgGridVue: {
            name: 'AgGridVue',
            props: [
              'rowData',
              'columnDefs',
              'defaultColDef',
              'treeData',
              'treeDataDisplayType',
              'treeDataParentIdField',
              'groupDefaultExpanded',
              'animateRows',
              'getRowId',
            ],
            template: '<div class="ag-grid-stub" />',
          },
        },
      },
    })
  }

  it('renders themed container', () => {
    const wrapper = mountGrid()
    expect(wrapper.find('.items-tree-grid').exists()).toBe(true)
    expect(wrapper.find('.ag-theme-quartz').exists()).toBe(true)
  })

  it('passes normalized rowData to AgGrid', () => {
    const wrapper = mountGrid()
    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    const rowData = grid.props('rowData') as GridItem[]

    expect(rowData).toHaveLength(8)

    const root = rowData.find((r) => r.id === 1)
    expect(root?.parent).toBeNull()

    const childOfRoot = rowData.find((r) => r.id === '91064cee')
    expect(childOfRoot?.parent).toBe('1')

    const nested = rowData.find((r) => r.id === 4)
    expect(nested?.parent).toBe('91064cee')
  })

  it('configures tree data props', () => {
    const wrapper = mountGrid()
    const grid = wrapper.findComponent({ name: 'AgGridVue' })

    expect(grid.props('treeData')).toBe(true)
    expect(grid.props('treeDataParentIdField')).toBe('parent')
    expect(grid.props('treeDataDisplayType')).toBe('custom')
    expect(grid.props('groupDefaultExpanded')).toBe(-1)
  })

  it('defines columns in expected order', () => {
    const wrapper = mountGrid()
    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    const columnDefs = grid.props('columnDefs') as ColDef<GridItem>[]
    const headers = columnDefs.map((c) => c.headerName)

    expect(headers).toEqual(['№ п\\п', 'Категория', 'Наименование'])
  })

  it('category valueGetter returns Группа or Элемент', () => {
    const wrapper = mountGrid()
    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    const columnDefs = grid.props('columnDefs') as ColDef<GridItem>[]
    const categoryCol = columnDefs.find((c) => c.headerName === 'Категория')
    const valueGetter = categoryCol?.valueGetter

    expect(typeof valueGetter).toBe('function')
    if (typeof valueGetter !== 'function') return

    const asGroup = valueGetter({
      data: { id: 1, parent: null, label: 'Айтем 1' },
    } as ValueGetterParams<GridItem>)
    const asElement = valueGetter({
      data: { id: 7, parent: 4, label: 'Айтем 7' },
    } as ValueGetterParams<GridItem>)

    expect(asGroup).toBe('Группа')
    expect(asElement).toBe('Элемент')
  })

  it('updates rowData after store mutations', async () => {
    const wrapper = mountGrid()
    const store = useItemsStore()
    const grid = wrapper.findComponent({ name: 'AgGridVue' })

    store.addItem({ id: 9, parent: 3, label: 'Айтем 9' })
    await flushPromises()
    await wrapper.vm.$nextTick()

    expect((grid.props('rowData') as GridItem[]).some((r) => r.id === 9)).toBe(true)

    store.removeItem('91064cee')
    await flushPromises()
    await wrapper.vm.$nextTick()

    const rowData = grid.props('rowData') as GridItem[]
    expect(rowData.map((r) => r.id)).toEqual([1, 3, 9])
  })
})
