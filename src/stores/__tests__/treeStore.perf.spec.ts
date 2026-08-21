import { describe, it, expect, beforeAll } from 'vitest'
import { buildLargeTree, buildWideTree } from '@/test/fixtures/largeTree'
import type { TreeStore } from '@/stores/items'

function measure(fn: () => void): number {
  const start = performance.now()
  fn()
  return performance.now() - start
}

describe('TreeStore performance', () => {
  let store: TreeStore
  let rootId: number
  let deepLeafId: number
  let midSubtreeId: number

  beforeAll(() => {
    const tree = buildLargeTree({ targetCount: 10_000, branching: 5, maxDepth: 10 })
    store = tree.store
    rootId = tree.rootId
    deepLeafId = tree.deepLeafId
    midSubtreeId = tree.midSubtreeId
    expect(tree.count).toBeGreaterThanOrEqual(9_000)
    console.info(`[perf] large tree size: ${tree.count}`)
  }, 30_000)

  it('getAll is fast', () => {
    store.getAll() // warm-up
    const elapsed = measure(() => {
      store.getAll()
    })
    console.info(`[perf] getAll: ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(5)
  })

  it('getChildren on wide root is fast', () => {
    const wide = buildWideTree(5_000)
    wide.store.getChildren(wide.rootId) // warm-up
    const elapsed = measure(() => {
      wide.store.getChildren(wide.rootId)
    })
    console.info(`[perf] getChildren(wide root): ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(20)
  })

  it('getAllChildren over ~10k tree is fast', () => {
    store.getAllChildren(rootId) // warm-up
    const elapsed = measure(() => {
      store.getAllChildren(rootId)
    })
    console.info(`[perf] getAllChildren(root): ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(5000)
  })

  it('getAllParents for deep leaf is fast', () => {
    store.getAllParents(deepLeafId) // warm-up
    const elapsed = measure(() => {
      store.getAllParents(deepLeafId)
    })
    console.info(`[perf] getAllParents(deepLeaf): ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(50)
  })

  it('addItem x1000 is fast', () => {
    const local = buildLargeTree({ targetCount: 100, branching: 3, maxDepth: 3 }).store
    const baseId = 100_000
    const elapsed = measure(() => {
      for (let i = 0; i < 1000; i++) {
        local.addItem({ id: baseId + i, parent: 1, label: `Perf ${i}` })
      }
    })
    console.info(`[perf] addItem x1000: ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(50)
  })

  it('updateItem x1000 is fast', () => {
    const tree = buildLargeTree({ targetCount: 2_000, branching: 5, maxDepth: 6 })
    const ids = tree.store.getAll().slice(0, 1000)
    // warm-up
    tree.store.updateItem({ ...ids[0], label: 'warm' })

    const elapsed = measure(() => {
      for (const item of ids) {
        tree.store.updateItem({ ...item, label: `Updated ${item.id}` })
      }
    })
    console.info(`[perf] updateItem x1000: ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(50)
  })

  it('removeItem of mid subtree is fast', () => {
    const tree = buildLargeTree({ targetCount: 10_000, branching: 5, maxDepth: 10 })
    const elapsed = measure(() => {
      tree.store.removeItem(tree.midSubtreeId)
    })
    console.info(`[perf] removeItem(midSubtree): ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(150)
  })

  it('removeItem of wide root is acceptable', () => {
    const wide = buildWideTree(5_000)
    const elapsed = measure(() => {
      wide.store.removeItem(wide.rootId)
    })
    console.info(`[perf] removeItem(wide root): ${elapsed.toFixed(2)} ms`)
    expect(elapsed).toBeLessThan(500)
    expect(wide.store.getAll()).toHaveLength(0)
  })
}, 30_000)
