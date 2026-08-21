import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createSampleTree } from '@/test/fixtures/items'
import { TreeStore, useItemsStore } from '@/stores/items'
import type { Item } from '@/types'

describe('TreeStore', () => {
  let store: TreeStore

  beforeEach(() => {
    store = createSampleTree()
  })

  describe('getAll', () => {
    it('returns all items', () => {
      const all = store.getAll()
      expect(all).toHaveLength(8)
      expect(all.map((i) => i.id)).toEqual([1, '91064cee', 3, 4, 5, 6, 7, 8])
    })
  })

  describe('getItem', () => {
    it('finds item by number id', () => {
      expect(store.getItem(1)?.label).toBe('Айтем 1')
    })

    it('finds item by string id', () => {
      expect(store.getItem('91064cee')?.label).toBe('Айтем 2')
    })

    it('returns undefined for missing id', () => {
      expect(store.getItem(999)).toBeUndefined()
    })
  })

  describe('getChildren', () => {
    it('returns direct children of root in insertion order', () => {
      expect(store.getChildren(1).map((i) => i.id)).toEqual(['91064cee', 3])
    })

    it('returns children of string-id parent', () => {
      expect(store.getChildren('91064cee').map((i) => i.id)).toEqual([4, 5, 6])
    })

    it('returns empty array for leaf', () => {
      expect(store.getChildren(7)).toEqual([])
    })
  })

  describe('getAllChildren', () => {
    it('returns all descendants of root in DFS order', () => {
      expect(store.getAllChildren(1).map((i) => i.id)).toEqual([
        '91064cee',
        4,
        7,
        8,
        5,
        6,
        3,
      ])
    })

    it('returns all descendants of string-id node', () => {
      expect(store.getAllChildren('91064cee').map((i) => i.id)).toEqual([4, 7, 8, 5, 6])
    })

    it('returns empty array for leaf', () => {
      expect(store.getAllChildren(8)).toEqual([])
    })
  })

  describe('getAllParents', () => {
    it('returns path from item to root with correct order', () => {
      expect(store.getAllParents(7).map((i) => i.id)).toEqual([7, 4, '91064cee', 1])
    })

    it('returns only itself for root', () => {
      expect(store.getAllParents(1).map((i) => i.id)).toEqual([1])
    })

    it('returns empty array for missing id', () => {
      expect(store.getAllParents(999)).toEqual([])
    })
  })

  describe('addItem', () => {
    it('appends a new item', () => {
      const item: Item = { id: 9, parent: 3, label: 'Айтем 9' }
      store.addItem(item)

      expect(store.getAll()).toHaveLength(9)
      expect(store.getItem(9)).toEqual(item)
      expect(store.getChildren(3).map((i) => i.id)).toEqual([9])
    })
  })

  describe('removeItem', () => {
    it('removes node and all descendants', () => {
      store.removeItem('91064cee')

      expect(store.getAll().map((i) => i.id)).toEqual([1, 3])
      expect(store.getItem('91064cee')).toBeUndefined()
      expect(store.getItem(4)).toBeUndefined()
      expect(store.getItem(7)).toBeUndefined()
    })

    it('is safe to call again for already removed id', () => {
      store.removeItem(7)
      store.removeItem(7)
      expect(store.getAll()).toHaveLength(7)
    })
  })

  describe('updateItem', () => {
    it('updates existing item fields', () => {
      store.updateItem({ id: 3, parent: 1, label: 'Обновлённый' })
      expect(store.getItem(3)?.label).toBe('Обновлённый')
    })

    it('can re-parent an item', () => {
      store.updateItem({ id: 3, parent: 4, label: 'Айтем 3' })
      // Order follows position in the flat array, not append-to-parent
      expect(store.getChildren(4).map((i) => i.id)).toEqual([3, 7, 8])
      expect(store.getChildren(1).map((i) => i.id)).toEqual(['91064cee'])
    })

    it('does nothing for missing id', () => {
      const before = store.getAll().map((i) => ({ ...i }))
      store.updateItem({ id: 999, parent: null, label: 'Nope' })
      expect(store.getAll()).toEqual(before)
    })
  })

  describe('mixed number/string ids', () => {
    it('resolves parent chain across mixed id types', () => {
      expect(store.getItem(4)?.parent).toBe('91064cee')
      expect(store.getAllParents(4).map((i) => i.id)).toEqual([4, '91064cee', 1])
    })
  })
})

describe('useItemsStore smoke', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('exposes TreeStore data via getItem', () => {
    const itemsStore = useItemsStore()
    expect(itemsStore.getItem(1)?.label).toBe('Айтем 1')
  })
})
