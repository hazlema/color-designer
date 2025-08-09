<script lang="ts">
    import { Palette, Brush, Eye, Minus, Plus, Copy, X } from "@lucide/svelte"
    import Collapsible from "./Collapsible.svelte"
    import chroma from "chroma-js"
    import ColorPicker from "./ColorPicker.svelte"

    // Set the root variable colors
    // Don't need to call this directly, autotriggered when a colors state changes
    const doUpdates = () => {
        const root: any = document.querySelector(":root")

        root.style.setProperty("--color-fg", colors["fg"].hex())
        root.style.setProperty("--color-bg", colors["bg"].hex())

        console.log(`[update]: ${colors["fg"].css("hsl")}, ${colors["bg"].css("hsl")}`)
    }

    //#region toasts
    let nextToastId: number = $state(1)
    let toasts: Toast[] = $state([])

    function showToast(type: ToastType, title: string, message: string, duration: number = 5000) {
        let newToast = {
            id: nextToastId++,
            type,
            title,
            message,
            duration,
        } as Toast
        toasts.push(newToast)

        setTimeout(() => removeToast(newToast.id), duration)
    }

    function removeToast(id: number) {
        toasts = toasts.filter((t) => t.id !== id)
    }
    //#endregion

    //#region colors
    type colorTypes = "fg" | "bg"

    // type ColorsMap = { fg: chroma.Color; bg: chroma.Color }
    // let colors = $state<ColorsMap>({
    //     fg: chroma("#60A5FA"),
    //     bg: chroma("#FBBF25"),
    // })

    let colors: Record<string, any> = $state({
        fg: chroma("#fbbf25"),
        bg: chroma("#60a5fa"),
    })

    // Modern, concise helpers (no chroma): parse/normalize to #RRGGBB
    const toHexByte = (n: number): string =>
        Math.max(0, Math.min(255, Math.round(n)))
            .toString(16)
            .toUpperCase()
            .padStart(2, "0")

    const rgbaStringToHex = (input: string): string | null => {
        // Supports: rgb(r, g, b) and rgba(r, g, b, a)
        const m = input.match(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)/i)
        if (!m) return null
        const [, rs, gs, bs] = m
        const r = parseInt(rs, 10)
        const g = parseInt(gs, 10)
        const b = parseInt(bs, 10)
        if ([r, g, b].some((n) => Number.isNaN(n) || n < 0 || n > 255)) return null
        return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`
    }

    const normalizeHex = (color: string): string | null => {
        if (typeof color !== "string" || color.length === 0) return null
        const trimmed = color.trim()
        // EyeDropper returns #RRGGBB
        const longHex = trimmed.match(/^#([0-9a-fA-F]{6})$/)
        if (longHex) return `#${longHex[1].toUpperCase()}`
        // Expand #RGB -> #RRGGBB
        const shortHex = trimmed.match(/^#([0-9a-fA-F]{3})$/)
        if (shortHex) {
            const [r, g, b] = shortHex[1].split("")
            return `#${r}${r}${g}${g}${b}${b}`.toUpperCase()
        }
        if (/^rgba?/i.test(trimmed)) return rgbaStringToHex(trimmed)
        return null
    }

    function setColor(color: string, type: colorTypes) {
        const hex = normalizeHex(color)
        if (!hex) {
            showToast("error", "Invalid Color", "Please enter a valid color")
            return
        }
        colors[type] = chroma(hex)
        console.log(`[setColor]: ${type} set to ${colors[type].hex()}, ${colors[type].css("hsl")}, ${colors[type].css("oklch")}`)
    }

    async function pickColor(type: colorTypes) {
        try {
            const EyeDropperCtor = (window as any).EyeDropper
            if (!EyeDropperCtor) {
                showToast("error", "Eyedropper unavailable", "Your browser does not support the EyeDropper API")
                return
            }

            const result = await new EyeDropperCtor().open()
            const source = (result as any)?.sRGBHex ?? (result as any)?.color ?? ""

            if (!source || !chroma.valid(source)) {
                showToast("error", "Invalid pick", "No valid color was picked")
                return
            }

            const hex: string | null = normalizeHex(typeof source === "string" ? source : "")

            if (!hex) {
                showToast("error", "Invalid pick", "No valid color was picked")
                return
            }

            console.log(`[pickColor]: ${type} picked ${hex}`)
            setColor(hex, type)
            showToast("success", "Picked!", `${type.toUpperCase()} color applied`)
        } catch (error: any) {
            if (error?.name === "AbortError") return
            console.error(error)
            showToast("error", "Pick failed", "Unable to pick color")
        }
    }
    //#endregion

    const colorSpaceUpdate = (event: any) => {
        let keys: string[] = Object.keys(event)
        let values: string[] = Object.keys(colors)

        let space = keys.includes("space") ? event.space : null
        let color = keys.includes("color") ? event.color : null

        if (space != null && color != null && values.includes(space)) {
            colors[space] = chroma(color)
        } else {
            console.log(`Color space ${space} does not exist!`)
        }
    }

    // Update the root variables when the colors state changes
    $effect(() => doUpdates())
</script>

<!-- Toast Container -->
<div class="toast-container">
    {#each toasts as toast (toast.id)}
        <div class="toast {toast.type} show">
            <div class="toast-header">
                <div class="toast-title">{toast.title}</div>
                <button class="toast-close" onclick={() => removeToast(toast.id)}>
                    <span class="h-4 w-4 flex items-center justify-center">
                        <X size={16} />
                    </span>
                </button>
            </div>
            <div class="toast-message">{toast.message}</div>
        </div>
    {/each}
</div>

<div class="w-full max-w-5xl rounded-lg bg-white p-6 shadow-lg">
    <h1
        class="mb-4 flex iteo
			ms-center text-3xl font-bold text-gray-800"
    >
        <span class="mr-2 h-8 w-8 text-blue-600 flex items-center justify-center">
            <Palette size={32} />
        </span>
        Color Designer and Converter
    </h1>
    <p class="mb-6 text-gray-600">Supported color spaces are CSS Names, Rgb, Hex, Hsl and Oklch!</p>
    <div class="mb-6 grid grid-cols-2 gap-6">
        <!-- FG Swatch (Column 1) -->
        <div class="flex flex-col items-center">
            <div class="mb-2 text-sm font-semibold text-gray-700">Foreground Color</div>
            <div
                class="relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-md shadow-md transition-all duration-200 hover:ring-2 hover:ring-blue-500"
                style="background-color: var(--color-fg)"
            >
                <div>
                    <Brush class="h-24 w-24" style="color: var(--color-bg)" />
                </div>
                <button
                    class="btns-dropper absolute flex items-center justify-center rounded-full shadow-md"
                    style="
								width: var(--eyedropper-size);
								height: var(--eyedropper-size);
								top: var(--eyedropper-inset);
								right: var(--eyedropper-inset);
								box-shadow: 0 4px 6px var(--button-shadow-color);
							"
                    title="Pick Foreground Color"
                    onclick={() => pickColor("fg")}
                >
                    <div class="text-white">
                        <Eye />
                    </div>
                </button>
                <!-- FG Preview Swatch -->
                <div
                    class="absolute flex items-center justify-center rounded-md shadow-sm"
                    style="
								width: var(--preview-swatch-size);
								height: var(--preview-swatch-size);
								background-color: var(--color-bg);
								bottom: var(--preview-inset);
								left: var(--preview-inset);
							"
                >
                    <div>
                        <Palette class="h-8 w-8" style="color: var(--color-fg)" />
                    </div>
                </div>
            </div>
            <div class="mt-4 flex w-full items-stretch gap-2">
                <ColorPicker
                    space="fg"
                    callback={(e: any) => colorSpaceUpdate(e)}
                    title="🎨"
                    css={{
                        container: "flex-1 items-stretch gap-2", // no border/padding here
                        input: "h-11 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none",
                        button: "h-11 px-4 btns rounded-md shadow-md",
                    }}
                />
                <button
                    class="btns h-11 px-4 font-semibold shadow-md"
                    style="box-shadow: 0 4px 6px var(--button-shadow-color)"
                    title="Clear Foreground Color"
                >
                    🧹
                </button>
                <button
                    class="btns h-11 px-4 font-semibold shadow-md"
                    style="box-shadow: 0 4px 6px var(--button-shadow-color)"
                    title="Apply Foreground Color"
                >
                    🚀
                </button>
            </div>
            <!-- FG Fine-Tune Controls -->
            <Collapsible isOpen={false} title="Fine-Tune Controls">
                <div id="fg-fine-tune" class="panel-content p-4 shadow-md">
                    <div class="space-y-4">
                        <!-- Luma Slider -->
                        <div class="flex items-center space-x-2">
                            <label class="w-16 text-xs font-semibold text-gray-700" for="fg-luma">Luma</label>
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Decrease Luma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Minus />
                                </span>
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value="50"
                                id="fg-luma"
                                class="h-2 w-full cursor-pointer rounded-lg bg-gray-200"
                                aria-label="Foreground Luma"
                            />
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Increase Luma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Plus />
                                </span>
                            </button>
                        </div>
                        <!-- Chroma Slider -->
                        <div class="flex items-center space-x-2">
                            <label class="w-16 text-xs font-semibold text-gray-700" for="fg-chroma">Chroma</label>
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Decrease Chroma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Minus />
                                </span>
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value="50"
                                id="fg-chroma"
                                class="h-2 w-full cursor-pointer rounded-lg bg-gray-200"
                                aria-label="Foreground Chroma"
                            />
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Increase Chroma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Plus />
                                </span>
                            </button>
                        </div>
                        <!-- Hue Slider -->
                        <div class="flex items-center space-x-2">
                            <label class="w-16 text-xs font-semibold text-gray-700" for="fg-hue">Hue</label>
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Decrease Hue"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Minus />
                                </span>
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="360"
                                value="180"
                                id="fg-hue"
                                class="h-2 w-full cursor-pointer rounded-lg bg-gray-200"
                                aria-label="Foreground Hue"
                            />
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Increase Hue"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Plus />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </Collapsible>

            <!-- FG Converted Codes Panel -->
            <Collapsible isOpen={false} title="Converted Codes">
                <div id="fg-code-panel" class="panel-content p-4 shadow-md">
                    <div class="space-y-2">
                        <div class="flex items-center space-x-2">
                            <div class="w-16 text-xs font-semibold text-gray-700">HEX</div>
                            <div
                                class="w-full rounded-md bg-gray-100 p-2 font-mono text-sm text-gray-800 select-none"
                                aria-label="Foreground HEX code"
                            >
                                {colors["fg"].hex()}
                            </div>
                            <button
                                class="btns-copy rounded-full p-2 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Copy Foreground HEX"
                                onclick={() => {
                                    navigator.clipboard.writeText(colors["fg"].hex())
                                    showToast("success", "Copied!", "Foreground HEX color copied to clipboard")
                                }}
                            >
                                <span class="h-4 w-4 text-white flex items-center justify-center">
                                    <Copy size={16} />
                                </span>
                            </button>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-16 text-xs font-semibold text-gray-700">HSL</div>
                            <div
                                class="w-full rounded-md bg-gray-100 p-2 font-mono text-sm text-gray-800 select-none"
                                aria-label="Foreground HSL code"
                            >
                                {colors["fg"].css("hsl")}
                            </div>
                            <button
                                class="btns-copy rounded-full p-2 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Copy Foreground HSL"
                                onclick={() => {
                                    navigator.clipboard.writeText(colors["fg"].css("hsl"))
                                    showToast("success", "Copied!", "Foreground HSL color copied to clipboard")
                                }}
                            >
                                <span class="h-4 w-4 text-white flex items-center justify-center">
                                    <Copy size={16} />
                                </span>
                            </button>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-16 text-xs font-semibold text-gray-700">OKLCH</div>
                            <div
                                class="w-full rounded-md bg-gray-100 p-2 font-mono text-sm text-gray-800 select-none"
                                aria-label="Foreground OKLCH code"
                            >
                                {colors["fg"].css("oklch")}
                            </div>
                            <button
                                class="btns-copy rounded-full p-2 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Copy Foreground OKLCH"
                                onclick={() => {
                                    navigator.clipboard.writeText(colors["fg"].css("oklch"))
                                    showToast("success", "Copied!", "Foreground OKLCH color copied to clipboard")
                                }}
                            >
                                <span class="h-4 w-4 text-white flex items-center justify-center">
                                    <Copy size={16} />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </Collapsible>
        </div>
        <!-- BG Swatch (Column 2) -->
        <div class="flex flex-col items-center">
            <div class="mb-2 text-sm font-semibold text-gray-700">Background Color</div>
            <div
                class="relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-md shadow-md transition-all duration-200 hover:ring-2 hover:ring-amber-500"
                style="background-color: var(--color-bg)"
            >
                <div>
                    <Palette class="h-24 w-24" style="color: var(--color-fg)" />
                </div>
                <button
                    class="btns-dropper absolute flex items-center justify-center rounded-full shadow-md"
                    style="		width: var(--eyedropper-size);
								height: var(--eyedropper-size);
								top: var(--eyedropper-inset);
								right: var(--eyedropper-inset);
								box-shadow: 0 4px 6px var(--button-shadow-color);
							"
                    title="Pick Background Color"
                    onclick={() => pickColor("bg")}
                >
                    <div class="text-white">
                        <Eye />
                    </div>
                </button>
                <!-- BG Preview Swatch -->
                <div
                    class="absolute flex items-center justify-center rounded-md shadow-sm"
                    style="
								width: var(--preview-swatch-size);
								height: var(--preview-swatch-size);
								background-color: var(--color-fg);
								bottom: var(--preview-inset);
								left: var(--preview-inset);
							"
                >
                    <div>
                        <Brush class="h-8 w-8" style="color: var(--color-bg)" />
                    </div>
                </div>
            </div>
            <div class="mt-4 flex w-full items-stretch gap-2">
                <ColorPicker
                    space="bg"
                    callback={(e: any) => colorSpaceUpdate(e)}
                    title="🎨"
                    css={{
                        container: "flex-1 items-stretch gap-2", // no border/padding here
                        input: "h-11 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none",
                        button: "h-11 px-4 btns rounded-md shadow-md",
                    }}
                />
                <button
                    class="btns h-11 px-4 font-semibold shadow-md"
                    style="box-shadow: 0 4px 6px var(--button-shadow-color)"
                    title="Clear Background Color"
                >
                    🧹
                </button>
                <button
                    class="btns h-11 px-4 font-semibold shadow-md"
                    style="box-shadow: 0 4px 6px var(--button-shadow-color)"
                    title="Apply Background Color"
                >
                    🚀
                </button>
            </div>
            <!-- BG Fine-Tune Controls -->
            <Collapsible isOpen={false} title="Fine-Tune Controls">
                <div id="bg-fine-tune" class="panel-content p-4 shadow-md">
                    <div class="space-y-4">
                        <!-- Luma Slider -->
                        <div class="flex items-center space-x-2">
                            <label class="w-16 text-xs font-semibold text-gray-700" for="bg-luma">Luma</label>
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Decrease Luma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Minus />
                                </span>
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value="50"
                                id="bg-luma"
                                class="h-2 w-full cursor-pointer rounded-lg bg-gray-200"
                                aria-label="Background Luma"
                            />
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Increase Luma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Plus />
                                </span>
                            </button>
                        </div>
                        <!-- Chroma Slider -->
                        <div class="flex items-center space-x-2">
                            <label class="w-16 text-xs font-semibold text-gray-700" for="bg-chroma">Chroma</label>
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Decrease Chroma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Minus />
                                </span>
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value="50"
                                id="bg-chroma"
                                class="h-2 w-full cursor-pointer rounded-lg bg-gray-200"
                                aria-label="Background Chroma"
                            />
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Increase Chroma"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Plus />
                                </span>
                            </button>
                        </div>
                        <!-- Hue Slider -->
                        <div class="flex items-center space-x-2">
                            <label class="w-16 text-xs font-semibold text-gray-700" for="bg-hue">Hue</label>
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Decrease Hue"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Minus />
                                </span>
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="360"
                                value="180"
                                id="bg-hue"
                                class="h-2 w-full cursor-pointer rounded-lg bg-gray-200"
                                aria-label="Background Hue"
                            />
                            <button
                                class="btns-fine rounded-full p-1 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Increase Hue"
                            >
                                <span class="h-4 w-4 text-white">
                                    <Plus />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </Collapsible>
            <!-- BG Converted Codes Panel -->
            <Collapsible isOpen={false} title="Converted Codes">
                <div id="bg-code-panel" class="panel-content p-4 shadow-md">
                    <div class="space-y-2">
                        <div class="flex items-center space-x-2">
                            <div class="w-16 text-xs font-semibold text-gray-700">HEX</div>
                            <div
                                class="w-full rounded-md bg-gray-100 p-2 font-mono text-sm text-gray-800 select-none"
                                aria-label="Background HEX code"
                            >
                                {colors["bg"].hex()}
                            </div>
                            <button
                                class="btns-copy rounded-full p-2 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Copy Background HEX"
                                onclick={() => {
                                    navigator.clipboard.writeText(colors["bg"].hex())
                                    showToast("success", "Copied!", "Background HEX color copied to clipboard")
                                }}
                            >
                                <span class="h-4 w-4 text-white flex items-center justify-center">
                                    <Copy size={16} />
                                </span>
                            </button>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-16 text-xs font-semibold text-gray-700">HSL</div>
                            <div
                                class="w-full rounded-md bg-gray-100 p-2 font-mono text-sm text-gray-800 select-none"
                                aria-label="Background HSL code"
                            >
                                {colors["bg"].css("hsl")}
                            </div>
                            <button
                                class="btns-copy rounded-full p-2 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Copy Background HSL"
                                onclick={() => {
                                    navigator.clipboard.writeText(colors["bg"].css("hsl"))
                                    showToast("success", "Copied!", "Background HSL color copied to clipboard")
                                }}
                            >
                                <span class="h-4 w-4 text-white flex items-center justify-center">
                                    <Copy size={16} />
                                </span>
                            </button>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-16 text-xs font-semibold text-gray-700">OKLCH</div>
                            <div
                                class="w-full rounded-md bg-gray-100 p-2 font-mono text-sm text-gray-800 select-none"
                                aria-label="Background OKLCH code"
                            >
                                {colors["bg"].css("oklch")}
                            </div>
                            <button
                                class="btns-copy rounded-full p-2 shadow-md"
                                style="box-shadow: 0 2px 4px var(--button-shadow-color)"
                                title="Copy Background OKLCH"
                                onclick={() => {
                                    navigator.clipboard.writeText(colors["bg"].css("oklch"))
                                    showToast("success", "Copied!", "Background OKLCH color copied to clipboard")
                                }}
                            >
                                <span class="h-4 w-4 text-white flex items-center justify-center">
                                    <Copy size={16} />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </Collapsible>
        </div>
    </div>
</div>
