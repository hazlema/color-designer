<script lang="ts">
    // Svelte 5 state for the raw input string
    let rawInput = $state<string>("")

    function runParser() {
        console.log("[parseTest] input:", rawInput)
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Enter") runParser()
    }

    /**
     * Returns a new string containing only digits (0-9) and regular spaces.
     */
    function stripToSpacesAndNumbers(input: string): string {
        return input.replace(/[^0-9 ]+/g, "")
    }

	


</script>

<div class="parse-test">
    <label for="parser-input" class="label">Parser Input</label>
    <div class="row">
        <input
            id="parser-input"
            class="input"
            type="text"
            placeholder="Enter a CSS color or library output"
            bind:value={rawInput}
            onkeydown={handleKeyDown}
            aria-label="Parser input"
        />
        <button class="button" onclick={runParser}>Parse</button>
    </div>
</div>

<style>
    .parse-test {
        display: grid;
        gap: 0.5rem;
        max-width: 640px;
        margin: 1rem auto;
    }
    .label {
        font-weight: 600;
        color: #374151;
    }
    .row {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 0.5rem;
        align-items: center;
    }
    .input {
        padding: 0.5rem 0.75rem;
        border: 1px solid #d1d5db;
        border-radius: 0.5rem;
        font-size: 0.95rem;
        outline: none;
    }
    .input:focus {
        border-color: #6366f1;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
    }
    .button {
        padding: 0.5rem 0.9rem;
        border-radius: 0.5rem;
        background: #111827;
        color: white;
        font-weight: 600;
        border: 1px solid #111827;
        cursor: pointer;
        transition: transform 120ms ease, background 120ms ease;
    }
    .button:hover { transform: translateY(-1px); }
    .button:active { transform: translateY(0); }
</style>


