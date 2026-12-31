<script>
// @ts-nocheck
    import { onMount } from "svelte"
    import { getPlaylists, getSongs, server, currentlyPlaying, checkServerConnection, setQueue, startQueuePlayback, clearEverything, nextSong } from "#lib/api.svelte.js"
    import { flip } from "svelte/animate";
    
    let view = $state('Songs')
    let songs = $state([])
    let playlists = $state([])
    let search = $state('')
    let filteredSongs = $state([])
    let ytdlp = $state('')
    let downloadServerOutput = $state('')
    let uploadServerOutput = $state('')
    let snackbarMsg = $state('')
    let pName = $state('')
    let pDesc = $state('')
    let selectedPlaylist = $state(null)
    let selectedPlaylistItems = $state([])
    
    $effect(() => {
      if (currentlyPlaying.playing) {
        currentlyPlaying.startPlay()
      }
    })

    function playSong(song) {
      if (server.configured) {
        setQueue([song])
        startQueuePlayback()
      }
    }

    async function deleteSong(song) {
      const confirmation = confirm('Sure you want to delete this?')
      if (confirmation) {
        const response = await fetch(server.apiUrl + "/api/songs-manager/songs?delete_id=" + song.id, {
          method: 'DELETE',
        })
        if (response.ok) {
          changeView('Songs')
        }
      }
    }

    onMount(() => {
      view = sessionStorage.getItem("library_view") ?? 'Songs'
      checkServerConnection()
    })
    
    $effect(() => {
      if (server.configured && (view === "Songs" || view === "Playlists")) {
        changeView(view)
      }
    })

    $effect(() => {
      const query = search.trim().toLowerCase()
      console.log(query)
      if (query.length > 0) {
        filteredSongs = songs.filter((item) => {
          const relevantFields = [item.title, item.artist, item.album]
          if (relevantFields.some((item) => item != null ? item.trim().toLowerCase().includes(query) : false)) {
            return item
          }
        })
      } else {
        filteredSongs = songs
      }  
        
      })

    $effect(() => {
      if (uploadServerOutput != "") {
        var ugly = uploadServerOutput;
        var pretty = JSON.stringify(ugly, undefined, 4);
        document.getElementById('uploadoutput').value = pretty;
      }
    })

    $effect(() => {
      if (selectedPlaylist != null) {
        loadPlaylist(selectedPlaylist)
      }
    })

    async function loadPlaylist(p) {
      if (server.configured) {
        const response = await fetch(server.apiUrl + "/api/songs-manager/songs-list/" + p.id)
        if (response.ok) {
          const data = await response.json()
          selectedPlaylistItems = data.data
        }
      }
    }
    
    async function changeView(s) {
      view = s
      sessionStorage.setItem("library_view", s)
      if (view === "Songs") {
        const songList = await getSongs()
        if (songList != null) {
          songs = songList.data
        }
      }
      if (view === "Playlists") {
        const playlistsList = await getPlaylists()
        if (playlistsList != null) {
          playlists = playlistsList.data
        }
      }
    }

    async function downloadSongs() {
      if (ytdlp === "") {
        return
      }
      const payload = {
        "url_list": ytdlp.split('\n')
      }
      // console.log(payload)
      const response = await fetch('http://127.0.0.1:8000/api/ytdlp/download-song', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
      });
      if (response.ok) {
        const data = await response.json()
        downloadServerOutput = data.data.status
      }
    }

    function addToQueue(song) {
        currentlyPlaying.queue.addSong(song)

        if (!currentlyPlaying.currentSong) {
          startQueuePlayback()
        }
    }  

    async function uploadFiles() {
      if (!server.configured) return
      const fileList = document.getElementById('uploadinput')?.files ?? []
      if (fileList.length > 0) {
        let payload = new FormData()
        payload.append("file", fileList[0])
        let url = server.apiUrl + "/api/upload/upload-single"
        if (fileList.length > 1) {
          url = server.apiUrl + "/api/upload/upload-multiple"
          payload.delete("file")
          for (const file of fileList) {
            payload.append('file', file)
          }
          console.log(payload)
        }
        const response = await fetch(url, {
          method: 'POST',
          body: payload
        })
        const data = await response.json()
        if (response.ok) {
          uploadServerOutput = data
        } else {
          uploadServerOutput = data.detail
        }
      }
    }    

    async function createPlaylist() {
      if (pDesc === '' || pName === '') {
        return
      }
      const url = server.apiUrl + "/api/songs-manager/playlist"
      const payload = {
        "playlist_name": pName,
        "description": pDesc
      }
      console.log(payload)
      const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        changeView('Playlists')
      }
    }
</script>`

<h2>
    Your music library
</h2>

<div class="container">
    <div role="button" class="nav-item" onclick={() => changeView('Songs')}>Songs</div>
    <div role="button" class="nav-item" onclick={() => changeView('Playlists')}>Playlists</div>
    <div role="button" class="nav-item" onclick={() => changeView('Queue')}>Queue</div>
    <div role="button" class="nav-item" onclick={() => changeView('Upload')}>Upload</div>
    <div role="button" class="nav-item" onclick={() => changeView('Ytdlp')}>Ytdlp</div>
</div>

<div class="main-container pb-cont">
    <div class="main-container-title">
        {view}
    </div>
    <div class="library-content">
        {#if view === "Songs"}
            <div class="form">
                <form onsubmit={(event) => event.preventDefault()}>
                    ↳ Search: <input id="search-song" type="text" placeholder="Search songs..." bind:value={search}>
                </form>
            </div>
           {#each filteredSongs as song}
               <!-- svelte-ignore a11y_click_events_have_key_events -->
               <!-- svelte-ignore a11y_no_static_element_interactions -->
               <div itemid="{song.id}" class="song-entry-container" >
                   <div class="sflex-row">
                       <div class="song-entry">
                           <button id="play" type="button" aria-label={`Play ${song.title}`} onclick={() => playSong(song)}>
                               <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                   <path d="M6 3v18l15-9z" />
                               </svg>
                           </button>
                           <div>
                               <strong>{song.title}</strong>
                               <div style="font-style: italic;">{song.artist}</div>
                           </div>
                           <div class="album">
                               {song.album}
                               <div>{song.release_year}</div>
                           </div>
                           <button type="button" class="delete" aria-label={`Delete ${song.title}`} onclick={() => deleteSong(song)}>
                               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                   <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
                               </svg>
                           </button>
                       </div>
                       <div class="pl">
                           <div title="Add to Queue" class="add-q" onclick={() => addToQueue(song)}>
                               +
                           </div>
                       </div>
                   </div>
                   
               </div>
           {/each} 
        {/if}
        {#if view === "Playlists"}
            <div class="flexbox">
                <div class="pt pb flex-row av">
                    <button class="f nav-item" onclick={() => createPlaylist()}>
                        Create Playlist
                    </button>
                    <div class="pl">
                        Name: 
                    </div>
                    <div class="pi">
                        <form action="">
                            <input class="f" type="text" placeholder="Enter Name..." bind:value={pName}>
                        </form>
                    </div>
                    <div class="pi">
                        Description: 
                    </div>
                    <div class="pi">
                        <form action="">
                            <input style="width: 20rem;" placeholder="Short and sweet... " class="f" type="text" bind:value={pDesc}>
                        </form>
                    </div>
                </div>
                <div class="pflex-row">
                    <div class="flex-col">
                        {#each playlists as playlist (playlist.id)}
                            <div class="pb pflex-row av">
                                <div class="song-entry">
                                    <span style="font-size: 22px;">☷</span>
                                    <div>
                                        <strong>{playlist.playlist_name}</strong>
                                        <div style="font-style: italic;">
                                            {playlist.description}
                                        </div>
                                    </div>
                                </div>
                                <div class="pi">
                                    <button class="f nav-item pi" onclick={() => {
                                      selectedPlaylist = playlist
                                    }}>
                                        →
                                    </button>
                                </div>
                            </div>
                        {/each}
                    </div>
                    
                    <div class="pl flex-col">
                        <div class="flex-row">
                            Selected Playlist
                        </div>
                        <div class="flex-row">
                            {#if selectedPlaylist != null && selectedPlaylistItems.length > 0}
                                {#each selectedPlaylistItems as item}
                                    fds
                                {/each}
                            {:else if selectedPlaylist != null && selectedPlaylistItems.length === 0}
                            <div class="pt">
                                {selectedPlaylist.playlist_name} does not have any items...
                            </div>
                            {:else if selectedPlaylist === null}
                                <div class="pt">
                                    No List Selected...
                                </div>
                            {/if}
                        </div>
                    </div>
                </div>
                
            </div>
            
            {#if playlists.length === 0} 
                <div id='ytdlp-note'>
                    No playlists yet...
                </div>
            {/if}
        {/if}
        {#if view === "Ytdlp"}
            <div id="ytdlp-note">
                ↳ NOTE: Enter valid youtube urls here (include https://) and separate them by line.
            </div>
            <div class="flexbox">
                <div class="flex-row">
                    <div class="flex-col">
                        <div>
                            <textarea id="ytdlp" name="ytdlp" placeholder="Enter urls here" bind:value={ytdlp}></textarea>
                        </div>
                        <!-- svelte-ignore a11y_click_events_have_key_events -->
                        <!-- svelte-ignore a11y_no_static_element_interactions -->
                        <div class="pt" onclick={() => downloadSongs()}>
                            <div class="nav-item ytdlp-dl ">Download</div>
                        </div>
                    </div>
                    <div class="pl flex-col">
                        <div class="flex-row">
                            <div class="flex-col">
                                <div>
                                    Server Output ->
                                </div>
                                <div class="flex-row pt">
                                    <button class="nav-item pi f" onclick={() => {
                                      if (downloadServerOutput != '') {
                                        navigator.clipboard.writeText(downloadServerOutput)
                                      } 
                                    }}>
                                        <div class="">
                                            Copy
                                        </div>
                                    </button>
                                </div>
                                
                            </div>
                            <div class="pl">
                                <textarea readonly id="ytdlp" class="center-align" name="downloadServerOutput" placeholder="Server output pops up here..." bind:value={downloadServerOutput}></textarea>
                            </div>
                        </div>
                        
                    </div>
                </div>
            </div>
            
            <div>
            </div>
        {/if}
        {#if view === "Queue"}
           <div class="flexbox">
               <div class="qflex-row">
                   <div class="flex-col pt">
                       <div class="flex-row">
                           <div id="currently-playing">
                            {#if currentlyPlaying.currentSong != null} 
                                ↳ Currently Playing 
                            {:else}
                                ↳ Nothing's on rn....
                            {/if}
                           </div>
                       </div>
                       <div class="flex-row">
                           <div id="song-title" class="pt">
                               {#if currentlyPlaying.currentSong != null}
                                   {currentlyPlaying.currentSong.title}
                                {/if}
                           </div>
                       </div>
                       <div class="flex-row">
                           {#if currentlyPlaying.currentSong != null}
                               <div class="pt pb">
                                   <img id='songimg' src={currentlyPlaying.imgSrc} alt="currentSong album cover" />
                               </div>
                            {/if}
                       </div>
                       <div class="flex-row">
                            {#if currentlyPlaying.currentSong != null}
                                <div class="flex-col">
                                    <div class="flex-row">
                                        <div class="flex-row">
                                            <div class="pr">
                                                Artist: 
                                            </div>
                                            <div class="subtext">
                                                {currentlyPlaying.currentSong.artist}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex-row pt">
                                        <div class="flex-row">
                                            <div class="pr">
                                                Album:
                                            </div>
                                            <div class="subtext">
                                                {currentlyPlaying.currentSong.album}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex-row pt pb">
                                        <div class="flex-row">
                                            <div class="pr">
                                                Year:
                                            </div>
                                            <div class="subtext">
                                                {currentlyPlaying.currentSong.release_year}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- <div class="gflex-row pt player-node">
                                        <div class="flex-col pr">
                                            <div class="flex-row pbtn" id="p-loop">
                                                ⬇️
                                            </div>
                                        </div>
                                        <div class="flex-col pl pr">
                                            <div class="flex-row pbtn" id="p-back">
                                                ⏮
                                            </div>
                                        </div>
                                        <div class="flex-col pl pr ">
                                            <div class="flex-row pbtn" id="p-pause">
                                                ⏯
                                            </div>
                                            
                                        </div>
                                        <div class="flex-col pl pr">
                                            <div class="flex-row pbtn" id="p-forward" onclick={nextSong}>
                                                ⏭
                                            </div>
                                            
                                        </div>
                                        <div class="flex-col pl pr">
                                            <div class="flex-row pbtn" id="p-loop" onclick={() => loop()}>
                                                🔁
                                            </div>
                                            
                                        </div>
                                    </div> -->
                                </div>
                                
                            {/if}
                       </div>
                   </div>
                   <div class="flex-col pt">
                       <div class="flex-row">
                           <div id="currently-playing">
                               ↳ Music Queue 
                           </div>
                       </div>
                       <div class="container pt">
                            <div class="nav-item" onclick={clearEverything}>
                                Clear Queue
                            </div>
                            <div class="nav-item" onclick={() => currentlyPlaying.loop = !currentlyPlaying.loop}>
                                Loop Current
                            </div>
                       </div>
                       <div class="flex-col">
                           {#if !currentlyPlaying.queue.isEmpty()}
                               {#each currentlyPlaying.queue.data as song}
                                   <div class="flex-col">
                                       <div class="flex-row pt">
                                               {#if currentlyPlaying.currentSong != null && currentlyPlaying.currentSong.id === song.id}
                                                   <div style="font-style: italic; font-weight: 500;" class="pr">
                                                       Current:
                                                   </div>
                                               {/if}
                                               <div>
                                                   {song.title}
                                               </div>
                                               {#if currentlyPlaying.loop && currentlyPlaying.currentSong.id === song.id}
                                                   <div style="text-decoration: underline; font-style: italic;" class="pl">
                                                       On Loop
                                                   </div>
                                                {/if}
                                       </div>
                                   </div>
                               {/each}
                               {:else}
                               Nothing's on rn...
                           {/if}
                       </div>
                   </div>
               </div>
           </div>
        {/if}
        {#if view === "Upload"}
            <div class="flexbox">
                <div class="flex-row">
                    <div class="flex-col">
                        <div id="ytdlp-note">
                            ↳ Choose audio files to upload to the server. Currently, MP3 files are supported.
                        </div>
                        <div class="">
                            <form action="">
                                <div>
                                    <input style="max-width: 300px;" type="file" name="uploadinput" id="uploadinput" accept="audio/mpeg" multiple>
                                </div>
                                <div class="pt">
                                    <input class="nav-item f" type="submit" value="Upload Files To Server" onclick={uploadFiles} />
                                </div>
                                <div class="pt">
                                    <button class="nav-item pi f" onclick={() => {  
                                      document.getElementById('uploadinput').value = ''
                                    }}>
                                        Clear Selected Files
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                    <div class="flex-col pl">
                        <div class="flex-row">
                             ↓ Server Output (Upload Job Breakdown)
                        </div>
                        <div class="flex-row pt">
                            <textarea readonly class="upload" name="uploadoutput" id="uploadoutput" placeholder="Server Output..." bind:value={uploadServerOutput} ></textarea>
                        </div>
                        <div class="flex-row pt">
                            <button class="nav-item f pi" onclick={() => {
                              if (uploadServerOutput != '') {
                                navigator.clipboard.writeText(uploadServerOutput)
                                snackbarMsg = "ok"
                              }
                            }}>
                                Copy
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        {/if}
    </div>
</div>

<style>
    h2 {
        font-weight: 400;
        font-style: italic;
    }

    .container {
        display: flex;
        flex-direction: row;
        gap: 1rem;
        margin-bottom: 2.5rem;
    }

    .nav-item {
        font-weight: 130;
        font-size: .95rem;
        padding: .4rem;
        padding-inline: 1%;
        border: 1px solid var(--text);
        border-radius: 1rem;
        cursor: pointer;
        transition: .3s;
    }

    .nav-item:hover {
        background-color: var(--text);
        color: var(--bg);
    }

    .main-container {
    }

    .main-container-title {
        padding-bottom: .5rem;
        width: vw;
        border-bottom: 1px solid var(--border);
    }

    .library-content {
        padding-top: 1rem;
    }

    .song-entry {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 12px 16px;
        border: 1px solid var(--border);
        background-color: var(--surface);
        border-radius: .5rem;
        font-size: 13px;
        line-height: 1.6;
        color: var(--subtext);
        overflow-wrap: anywhere;
        transition: .2s ease;
        width: 100%;
    }

    .song-entry strong {
        color: var(--text);
    }

    .song-entry:hover {
        font-weight: 800;
        cursor: pointer;
        border-color: var(--text);
        transform: perspective(800px) rotateX(-3deg) rotateY(2deg) scale(1.05);   
    }

    .song-entry:hover button#play {
        color: var(--accent);
    }

    .album {
        margin-left: auto;
        text-align: right;
    }

    .song-entry button {
        display: grid;
        flex: none;
        padding: 9px;
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
    }

    .song-entry svg {
        width: 18px;
        height: 18px;
    }

    .song-entry button:hover { color: var(--accent); }
    .song-entry .delete:hover { color: var(--danger); }

    @media (max-width: 600px) {
        .song-entry { gap: .5rem; padding-inline: .5rem; }
    }

    .song-entry-container {
        padding-bottom: 15px;
    }

    #ytdlp-note {
        font-weight: 130;
        font-size: 13px;
        padding: 5px;
        padding-bottom: 25px;
    }

    #ytdlp {
        width: 400px;
        height: 200px;
        border-radius: .5rem;
        font-size: 15px;
    }

    .upload {
        width: 500px;
        height: 300px;
        border-radius: .5rem;
        font-size: 15px;
    }

    #search-song {
        font-family: 'JetBrains Mono';
        background-color: transparent;
        color: var(--text);
        border: none;
    }

    #search-song:focus {
        outline: none;
        border-bottom: 1px solid var(--accent);
    }

    .form {
        padding-bottom: 20px;
    }

    .ytdlp-dl {
        width: fit-content;
        text-align: center;
        padding-inline: 1rem;
    }

    .flexbox {
        width: 100%;
    }

    .sflex-row {
        display: flex;
        flex-direction: row;
        align-items: center;
    }

    .flex-row {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        justify-content: flex-start;
    }

    .qflex-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 2rem;
    }

    .flex-col {
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
    }

    .pflex-row {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        width: 100%;
    }

    .pflex-row > .flex-col {
        flex: 1;
        min-width: 0;
    }
    

    .pl {
        padding-left: 2rem;
    }

    .pt {
        padding-top: 1rem;
    }

    .pb {
        padding-bottom: 2rem;
    }

    .pr {
        padding-right: 2rem;
    }

    .center-align {
        text-align: center;
    }

    #currently-playing {
        font-weight: 100;
        font-style: italic;
    }

    #song-title {
        font-weight: 600;
        font-size: 2rem;
        font-style: italic;
        letter-spacing: .6px;
    }

    #songimg {
        width: 100%;
        max-width: inherit;
        height: auto;
        display: block;
    }

    .pb-cont {
        padding-bottom: 10rem;
    }

    .subtext {
        color: var(--subtext);
        font-weight: 130;
        font-style: italic;
    }

    .gflex-row {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
    }

    .gflex-row.player-node {
        justify-content: center;
    }

    .pbtn {
        font-size:1.5rem;
        padding-bottom: .2rem;
        padding-top: .2rem;
        padding-inline: 1.3rem;
        border: 1px solid var(--text);
        border-radius: 1rem;
        color: var(--text);
        transition: .3s ease;
    }

    .pbtn:hover {
        cursor: pointer;
        color: var(--bg);
        background-color: var(--text);
    }

    /*#p-pause:hover {
        transform: scale(1.1);
    }*/

    #p-pause {
        padding-inline: 1.5rem;
    }

    #p-back:hover {
        transform: perspective(800px) rotateX(-5deg) rotateY(20deg) scale(1.1);
        /*border-radius: 2rem;*/
    }

    #p-forward:hover {
        transform: perspective(800px) rotateX(-5deg) rotateY(-20deg) scale(1.05);
        /*border-radius: 2rem;*/
    }

    #p-loop:hover {
        transform: perspective(800px) rotateX(-20deg) scale(1.05);
    }

    .add-q {
        border: 1px solid var(--text);
        padding-top: 10px;
        padding-bottom: 10px;
        padding-inline: 15px;
        transition: .3s ease;
        color: var(--text);
        border-radius: 50%;
    }

    .add-q:hover {
        cursor: pointer;
        color: var(--bg);
        background-color: var(--text);
    }

    #uploadinput {
        font-family: 'JetBrains Mono';
        font-size: 1rem;
    }

    .f {
        font-family: 'JetBrains Mono';
    }

    .pi {
        padding-inline: 10px;
    }

    .av {
        align-items: center;
    }
</style>