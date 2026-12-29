import { SongQueue } from "./songqueue.svelte"

export const server = $state({
    apiUrl: '',
    configured: false
})

export const currentlyPlaying = $state({
  playing: false,
  currentSong: null,
  src: '',
  imgSrc: null,
  player: null,
  loop: false,
  queue: new SongQueue(),
  startPlay() {
    if (!currentlyPlaying.player || !currentlyPlaying.src) return;
		this.player.play().catch((error) => {
			if (error.name !== 'AbortError') console.error('Playback failed:', error);
		});
  }
})

/**
 * @param {Array<any>} queue
 */
export function setQueue(queue) {
  clearQueue()
  queue.forEach(i => {
    currentlyPlaying.queue.addSong(i)
  })
  console.log("set queue to: " + queue)
}

export function clearQueue() {
  currentlyPlaying.queue.clearQueue()
}

export function startQueuePlayback() {
  if (server.configured) {
    if (!currentlyPlaying.queue.isEmpty()) {
      // console.log("this is the damn queue" + currentlyPlaying.queue.data)
      currentlyPlaying.currentSong = currentlyPlaying.queue.peek()
      currentlyPlaying.playing = true
      currentlyPlaying.src = server.apiUrl + "/api/songs/test?song_id=" + currentlyPlaying.currentSong.id
      currentlyPlaying.imgSrc = server.apiUrl + "/api/songs/image?song_id=" + currentlyPlaying.currentSong.id
    } else {
      clearEverything()
    }
  }
}

export function nextSong() {
  if (currentlyPlaying.loop) {
    return
  }
  const prev = currentlyPlaying.queue.removeSong()

  if (currentlyPlaying.queue.isEmpty()) {
    clearEverything()
  } else {
    startQueuePlayback()
  
    if (!currentlyPlaying.queue.isEmpty() && prev.id === currentlyPlaying.currentSong.id) {
      currentlyPlaying.player.currentTime = 0
      currentlyPlaying.startPlay()
    }
  }
}

export function clearEverything() {
  // if (currentlyPlaying.queue.isEmpty()) {
  //   return
  // }
  currentlyPlaying.playing = false
  currentlyPlaying.currentSong = null
  currentlyPlaying.src = ''
  currentlyPlaying.imgSrc = null
  currentlyPlaying.player = null
  currentlyPlaying.loop = false
  currentlyPlaying.queue.clearQueue()
}

export async function checkServerConnection() {
    const url = server.apiUrl
    server.configured = false
    if (!url) return

    try {
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        if (data.data === "yup") {
          // console.log("this is a symphonic backend")
          server.configured = true
          localStorage.setItem('server_url', url)
        }
      }
    } catch {
        if (server.apiUrl === url) server.configured = false
    }
}

export async function getSongs() {
  if (!server.configured) {
    return null
  }
  const response = await fetch(server.apiUrl + "/api/songs-manager/songs")
  if (response.ok) {
    const data = await response.json()
    return data
  }
  return null
}

export async function getPlaylists() {
  if (!server.configured) {
    return null
  }
  const response = await fetch(server.apiUrl + "/api/songs-manager/playlist")
  if (response.ok) {
    const data = await response.json()
    return data
  }
  return null
}