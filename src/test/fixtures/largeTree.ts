import { TreeStore } from '@/stores/items'
import type { Item } from '@/types'

export interface LargeTreeOptions {
  targetCount?: number
  branching?: number
  maxDepth?: number
}

export interface LargeTreeResult {
  store: TreeStore
  rootId: number
  deepLeafId: number
  midSubtreeId: number
  count: number
}

/**
 * Builds a tree breadth-first until ~targetCount nodes.
 * Non-leaves get up to `branching` children while depth < maxDepth.
 */
export function buildLargeTree(options: LargeTreeOptions = {}): LargeTreeResult {
  const targetCount = options.targetCount ?? 10_000
  const branching = options.branching ?? 5
  const maxDepth = options.maxDepth ?? 10

  const items: Item[] = [{ id: 1, parent: null, label: 'Root' }]
  let nextId = 2

  type QueueNode = { id: number; depth: number }
  const queue: QueueNode[] = [{ id: 1, depth: 0 }]

  let deepLeafId = 1
  let midSubtreeId = 1
  let maxSeenDepth = 0

  while (queue.length > 0 && items.length < targetCount) {
    const current = queue.shift()!
    if (current.depth >= maxDepth) {
      if (current.depth > maxSeenDepth) {
        maxSeenDepth = current.depth
        deepLeafId = current.id
      }
      continue
    }

    const childrenToCreate = Math.min(branching, targetCount - items.length)
    for (let i = 0; i < childrenToCreate; i++) {
      const id = nextId++
      items.push({
        id,
        parent: current.id,
        label: `Node ${id}`,
      })
      queue.push({ id, depth: current.depth + 1 })

      if (current.depth + 1 > maxSeenDepth) {
        maxSeenDepth = current.depth + 1
        deepLeafId = id
      }

      // Pick a mid-level subtree root (depth ~3) for remove benchmarks
      if (current.depth + 1 === 3 && midSubtreeId === 1) {
        midSubtreeId = id
      }
    }
  }

  // Any remaining queued nodes without children are leaves
  for (const node of queue) {
    if (node.depth >= maxSeenDepth) {
      deepLeafId = node.id
      maxSeenDepth = node.depth
    }
  }

  return {
    store: new TreeStore(items),
    rootId: 1,
    deepLeafId,
    midSubtreeId,
    count: items.length,
  }
}

/** One root with many direct leaf children. */
export function buildWideTree(leafCount = 5_000): LargeTreeResult {
  const items: Item[] = [{ id: 1, parent: null, label: 'Root' }]
  for (let i = 0; i < leafCount; i++) {
    const id = i + 2
    items.push({ id, parent: 1, label: `Leaf ${id}` })
  }

  return {
    store: new TreeStore(items),
    rootId: 1,
    deepLeafId: leafCount + 1,
    midSubtreeId: 1,
    count: items.length,
  }
}
