import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Item } from '@/types'

export class TreeStore {
  constructor(public items: Item[]) {
    this.items = items
  }

  getAll(): Item[] {
    return this.items
  }

  getItem(id: number | string): Item | undefined {
    return this.items.find(item => item.id === id)
  } 

  getChildren(id: number | string): Item[] {
    return this.items.filter(item => item.parent === id)
  }

  getAllChildren(id: number | string): Item[] {
    const result: Item[] = []

    for (const child of this.getChildren(id)) {
      result.push(child)
      result.push(...this.getAllChildren(child.id))
    }

    return result
  }

  getAllParents(id: number | string): Item[] {
    const result: Item[] = []
    let current = this.getItem(id)

    while (current) {
      result.push(current)
      if (current.parent === null) break
      current = this.getItem(current.parent)
    }

    return result
  }

  addItem(item: Item): void {
    this.items.push(item)
  }

  removeItem(id: number | string): void {
    const idsToRemove = new Set([id, ...this.getAllChildren(id).map(item => item.id)])
    this.items = this.items.filter(item => !idsToRemove.has(item.id))
  }

  updateItem(item: Item): void {
    const index = this.items.findIndex(existing => existing.id === item.id)
    if (index !== -1) {
      this.items[index] = item
    }
  }
}

export const useItemsStore = defineStore('items', () => {
  const items = ref(new TreeStore([
    { id: 1, parent: null, label: 'Айтем 1' },
    { id: '91064cee', parent: 1, label: 'Айтем 2' },
    { id: 3, parent: 1, label: 'Айтем 3' },
    { id: 4, parent: '91064cee', label: 'Айтем 4' },
    { id: 5, parent: '91064cee', label: 'Айтем 5' },
    { id: 6, parent: '91064cee', label: 'Айтем 6' },
    { id: 7, parent: 4, label: 'Айтем 7' },
    { id: 8, parent: 4, label: 'Айтем 8' },
  ]))

  function getAll() {
    return items.value.getAll()
  }

  function getItem(id: number | string) {
    return items.value.getItem(id)
  }

  function getChildren(id: number | string) {
    return items.value.getChildren(id)
  }

  function getAllChildren(id: number | string) {
    return items.value.getAllChildren(id)
  }

  function getAllParents(id: number | string) {
    return items.value.getAllParents(id)
  }

  function addItem(item: Item) {
    items.value.addItem(item)
  }

  function removeItem(id: number | string) {
    items.value.removeItem(id)
  }

  function updateItem(item: Item) {
    items.value.updateItem(item)
  }

  return {
    items,
    getAll,
    getItem,
    getChildren,
    getAllChildren,
    getAllParents,
    addItem,
    removeItem,
    updateItem,
  }
})
