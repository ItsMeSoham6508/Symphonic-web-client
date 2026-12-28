export const server = $state({
    apiUrl: '',
    configured: false
})

export const currentlyPlaying = $state({
  playing: false,
  currentSong: null,
  src: ''
})




export async function checkServerConnection() {
    const url = server.apiUrl
    server.configured = false
    if (!url) return

    try {
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        if (data.data === "yup") {
          console.log("this is a symphonic backend")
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