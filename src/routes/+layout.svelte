<script>
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import '#lib/themes.css';
	import { server, checkServerConnection, currentlyPlaying, nextSong } from '#lib/api.svelte.js';
    

	/** @type {{children: import('svelte').Snippet}} */
	let { children } = $props();

	onMount(() => {
		server.apiUrl = localStorage.getItem('server_url') ?? '';
		checkServerConnection();
	});

	// let player = $state();
	// let isLoop = $state(false)

	// $effect(() => {
	// 	if (!currentlyPlaying.player || !currentlyPlaying.src) return;
	// 	currentlyPlaying.player.play().catch((error) => {
	// 		if (error.name !== 'AbortError') console.error('Playback failed:', error);
	// 	});
	// });


    function cancelSong() {
        currentlyPlaying.playing = false 
        currentlyPlaying.src = ''
        currentlyPlaying.currentSong = null
    }
    
    function handleBeforeUnload(event) {
        if (currentlyPlaying.playing === true) {
          event.preventDefault();
          const leave = confirm("Are you sure you want to leave? A song is currently playing.")
          if (leave) {
            event.returnValue = ''
          } else {
            return
          }
        }
        return
    }
</script>

<!-- <svelte:window></svelte:window> -->

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav>
    <div>
        <div class="logo">
            <a href="/">Symphonic</a>
        </div>
        <div class="logo-subtext">
            ↳ Local Music Server
        </div>
    </div>

    {#if currentlyPlaying.currentSong != null}
        <div class="flex-col">
            <div class="flex">
                <div id="playing">
                    Playing: 
                </div>
                <div id="playing-song">
                    {currentlyPlaying.currentSong.title}
                </div>
                <div id="playing" class="close-song" onclick={() => cancelSong()}>
                    ⓧ
                </div>
            </div>
            <div>
                <audio id="player" onplay={() => currentlyPlaying.playing = true} onpause={() => currentlyPlaying.playing = false} onended={nextSong} bind:this={currentlyPlaying.player} src={currentlyPlaying.src} controls loop={currentlyPlaying.loop}></audio>
            </div>
        </div>
        
    {/if}

    <div class="nav-links-container">
        <ul class="nav-links">
            <li><a href="/">Home</a></li>
            <li><a href="/library">Library</a></li>
            <li><a href="/settings">Settings</a></li>
        </ul>
    </div>
    
</nav>

<div class="container">
    {@render children()}
</div>

<style>
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Noto+Serif:ital,wght@0,100..900;1,100..900&display=swap');

    * {
        font-family: 'JetBrains Mono';
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    :global(body) {
        margin: 0;
        padding: 0;
        background-color: var(--bg);
        color: var(--text);
    }

    .flex {
        display: flex;
        flex-direction: row;
    }

    nav, .container {
        padding-inline: 5%;
    }

    nav {
        padding-block: 1rem;
        margin-bottom: 2rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .nav-links-container {
        border-bottom: 1px solid var(--border);
    }

    .logo {
        font-size: 1.8rem;
        font-weight: 100;
        letter-spacing: 1px;
        font-style: italic;
    }

    .logo a {
        color: inherit;
        text-decoration: none;
    }

    .logo-subtext {
        color: var(--subtext);
        font-size: 12px;
        font-weight: 150;
    }

    .nav-links {
        display: flex;
        list-style: none;
        gap: 2rem;
        margin-bottom: 10px;
    }

    .nav-links li a {
        position: relative;
        font-size: 1.05rem;
        font-weight: 300;
        text-decoration: none;
        color: var(--text);
        transition: .1s ease;
    }

    .nav-links li a:hover {
        color: var(--accent);
    }

    #playing {
        font-weight: 400;
        font-size: .85rem;
    }

    #playing-song {
        font-size: .85rem;
        font-style: italic;
        font-weight: 300;
        padding-inline: 10px;
        text-decoration: underline;
    }

    .close-song {
        cursor: pointer;
        transition: .2s ease-in;
    }

    .close-song:hover {
        color: var(--danger);
        transform: scale(1.2);
    }

    .flex-col {
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .loop {
        font-size: 1.4rem;
    }

</style>