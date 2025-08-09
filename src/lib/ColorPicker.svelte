<script lang="ts">
    import ColorPicker from "svelte-awesome-color-picker"
    import chroma from "chroma-js"

    let {
        callback = undefined,
        space = "fg",
        title = "🎨 Color Picker",
        isShowText = true,
		isDebug = false,
        css = {
            container: "",
            input: "",
            button: "",
        },
    } = $props()

    // This is what svelte-awesome-color-picker returns (more or less)
	interface ColorUpdateEvent {
        hsv: { h: number; s: number; v: number; a: number } | null
        rgb: { r: number; g: number; b: number; a: number } | null
        hex: string | null
        color: any
    }

	// State variables
	let showPicker = $state<boolean>(false)
    let popupLeft  = $state<number>(0)
    let popupTop   = $state<number>(0)
    let hex        = $state<string>("")

    /**
     * Toggles the color picker popup visibility and positions it at the click location
     * @param event - Mouse event containing client coordinates
     */
    function togglePicker(event: MouseEvent) {
        if (!showPicker) {
            popupLeft = event.clientX
            popupTop = event.clientY
        }
        showPicker = !showPicker
    }

    /**
     * Updates the color value and calls the callback with validated color data
     * @param event - Color update event containing hex value or empty object for text input
     */
    function update(event: any) {
        let packet = {
            space: space,
            color: event.hex || hex,
        }

        if (chroma.valid(packet.color)) {
			if (isDebug) console.log(`[Picker Data]: ${JSON.stringify(packet)}`);

			if (callback) {
				callback(packet)
			}
        }
    }

    // Reactive: Outside-click close
    $effect(() => {
        if (showPicker) {
            const handleOutsideClick = (event: MouseEvent) => {
                const target = event.target as HTMLElement // TS cast: No type meltdowns
                if (!target.closest(".picker-popup") && !target.closest("button")) {
                    showPicker = false
                }
            }
            window.addEventListener("click", handleOutsideClick)
            return () => window.removeEventListener("click", handleOutsideClick) // Cleanup: No cosmic clutter
        }
    })
</script>

<div class="container">
    <div class="input-group {css.container}">
        {#if isShowText}
            <input class={css.input} type="text" bind:value={hex} placeholder="Enter hex code" oninput={() => update({})} />
        {/if}
        <div>
            <button class={css.button} onclick={togglePicker}>{title}</button>
        </div>
    </div>
    {#if showPicker}
        <div class="picker-popup" style:left="{popupLeft}px" style:top="{popupTop}px">
            <ColorPicker bind:hex label="Pick your Force color" isDialog={false} isAlpha={false} isTextInput={false} onInput={update} />
        </div>
    {/if}
</div>

<style>
    .container {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 0;
        margin: 0 auto;
        background-color: transparent;
        color: black;
    }

    .input-group {
        display: flex;
        align-items: center;
        width: 100%;
    }

    button {
        cursor: pointer;
        display: flex;
        align-items: center;
        white-space: nowrap;
    }

    input[type="text"] {
        background-color: white;
        flex: 1;
    }

    .picker-popup {
        border: 0;
        padding: 0;
        margin: 0;
        position: fixed;
        z-index: 10;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        border-radius: 8px;
        animation: fadeIn 0.3s ease;
        transform: translate(-10px, -10px);
        max-width: 300px;
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translate(-10px, -20px);
        }
        to {
            opacity: 1;
            transform: translate(-10px, -10px);
        }
    }
</style>
