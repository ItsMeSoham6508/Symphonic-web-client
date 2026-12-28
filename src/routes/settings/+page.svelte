<script>
    import { server, checkServerConnection } from '#lib/api.svelte.js'
</script>


<h2>
    Settings
</h2>
<h4>
    NOTE: Everything here is stored locally, not on a cloud server.
</h4>


<div>
    <div>
        <div class="settings-title">
            ↳ Configure Symphonic API
            {#if server.configured}
                (Status: Online)
                <span style="color: #0CAD13;">●</span>
            {:else}
                (Status: Not Online)
                <span style="color: red;">●</span>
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
</div>



<style>
    h2 {
        font-weight: 400;
        font-style: italic;
    }

    h4 {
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

    input {
        font-family: 'JetBrains Mono';
    }

    input[type="url"] {
        width: 25rem;
        min-width: 0;
    }
</style>