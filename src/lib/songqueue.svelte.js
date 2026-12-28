// @ts-nocheck
export class SongQueue {
  constructor() {
    this.data = $state([])
    this.size = $state(0)
  }

  isEmpty() {
    return this.size === 0
  }

  getSize() {
    return this.size
  }

  addSong(song) {
    if (song != null) {
      this.data.push(song)
      this.size++
    }
  }

  removeSong() {
    if (this.isEmpty()) {
      return null
    }
    const removed = this.data.shift()
    this.size--
    return removed
  }

  peek() {
    if (this.isEmpty()) {
      return null
    }
    return this.data.at(0)
  }

  clearQueue() {
    this.data = []
    this.size = 0
  }

  returnCopy() {
    const s = new SongQueue()
    this.data.forEach(i => {
      s.addSong(i)
    })
    return s
  }
}