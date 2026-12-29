<script>
    import { onMount } from 'svelte'
    import { server, checkServerConnection } from '#lib/api.svelte.js'
    import { marked } from 'marked'

    let text = $state('')
    
    const themes = {
        dark: 'Dark', light: 'Light', midnight: 'Midnight', amoled: 'AMOLED',
        dracula: 'Dracula', nord: 'Nord', gruvbox: 'Gruvbox', 'tokyo-night': 'Tokyo Night',
        'rose-pine': 'Rose Pine', forest: 'Forest', ocean: 'Ocean', espresso: 'Espresso',
        cyberpunk: 'Cyberpunk', matrix: 'Matrix', crimson: 'Crimson', monochrome: 'Monochrome',
        sakura: 'Sakura', latte: 'Latte', parchment: 'Parchment', mint: 'Mint'
    }
    let theme = $state('dark')

    onMount(() => {
        const saved = document.documentElement.dataset.theme
        if (saved && Object.hasOwn(themes, saved)) theme = saved
        loadNote()
    })

    const loadNote = async () => {
      const response = await fetch('src/lib/developers_note.md')
      text = await response.text()
    }
    
    /** @param {string} name */
    function changeTheme(name) {
        theme = name
        document.documentElement.dataset.theme = name
        try {
            localStorage.setItem('theme', name)
        } catch {
            // The theme still applies for this visit.
        }
    }
</script>


<h2>
    Settings
</h2>
<h4>
    NOTE: Everything here is stored locally, not on a cloud server.
</h4>




<div class="main-container">
    <div>
        <div class="settings-title">
            <label for="theme">↳ Theme</label>
            <select id="theme" value={theme} onchange={(event) => changeTheme(event.currentTarget.value)}>
                {#each Object.entries(themes) as [name, label]}
                    <option value={name}>{label}</option>
                {/each}
            </select>
        </div>
    </div>
    <div>
        <div class="settings-title">
            ↳ Configure Symphonic API
            {#if server.configured}
                (Status: Online)
                <span style="color: var(--accent);">●</span>
            {:else}
                (Status: Not Online)
                <span style="color: var(--danger);">●</span>
            {/if}
        </div>
        <div class="settings-option">
            
            <form onsubmit={(event) => {
                event.preventDefault()
                checkServerConnection()
            }}>
                <label for="api-url">Enter API URL:</label>
                <input id="api-url" type="url" bind:value={server.apiUrl} oninput={() => server.configured = false} />
                <input type="submit" value="Save" />
            </form>
        </div>
    </div>
    <div class="pt">
        <div class="settings-title">
            ↳ Developers Note
        </div>
        <div class="subtext">
            {@html marked(text)}
        </div>
    </div>
</div>




<style>
    h2 {
        font-weight: 400;
        font-style: italic;
    }

    h4 {
        color: var(--subtext);
        font-weight: 200;
        font-style: italic;
        font-size: .8rem;
    }

    .settings-title {
        font-size: .9rem;
        padding-bottom: 10px;
    }

    .settings-option {
        font-size: .8rem;
    }

    form {
        display: flex;
        align-items: center;
        gap: .5rem;
        white-space: nowrap;
    }

    input, select {
        font: inherit;
        padding: .4rem .6rem;
        border-radius: .35rem;
    }

    select, input[type="submit"] {
        cursor: pointer;
    }

    select:hover, input[type="submit"]:hover {
        border-color: var(--accent);
    }

    input[type="url"] {
        width: 25rem;
        min-width: 0;
    }

    .pt {
        padding-top: 15px;
    }

    .subtext {
        font-weight: 100;
    }


    .main-container {
        padding-bottom: 10rem;
    }
</style>