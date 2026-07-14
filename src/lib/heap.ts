/** Binary min-heap with a custom comparator. */
export class MinHeap<T> {
  private items: T[] = []
  private readonly compare: (a: T, b: T) => number

  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare
  }

  get size(): number {
    return this.items.length
  }

  push(item: T): void {
    this.items.push(item)
    this.bubbleUp(this.items.length - 1)
  }

  pop(): T | undefined {
    const { items } = this
    if (items.length === 0) return undefined
    const top = items[0]
    const last = items.pop()!
    if (items.length > 0) {
      items[0] = last
      this.bubbleDown(0)
    }
    return top
  }

  private bubbleUp(i: number): void {
    const { items, compare } = this
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (compare(items[i], items[parent]) >= 0) break
      ;[items[i], items[parent]] = [items[parent], items[i]]
      i = parent
    }
  }

  private bubbleDown(i: number): void {
    const { items, compare } = this
    const n = items.length
    for (;;) {
      const l = 2 * i + 1
      const r = l + 1
      let smallest = i
      if (l < n && compare(items[l], items[smallest]) < 0) smallest = l
      if (r < n && compare(items[r], items[smallest]) < 0) smallest = r
      if (smallest === i) break
      ;[items[i], items[smallest]] = [items[smallest], items[i]]
      i = smallest
    }
  }
}
