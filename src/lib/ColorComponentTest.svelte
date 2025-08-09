<script lang="ts">
    import chroma from "chroma-js"
    import ColorPicker from "./ColorPicker.svelte"

    let colors: Record<string, any> = $state({
        fg: chroma("#fbbf25"),
        bg: chroma("#60a5fa"),
    })

    const colorSpaceUpdate = (event: any) => {
        let keys: string[]   = Object.keys(event)
        let values: string[] = Object.keys(colors)

        let space = keys.includes("space") ? event.space : null
        let color = keys.includes("color") ? event.color : null

        if (space != null && color != null && values.includes(space)) {
            colors[space] = chroma(color)
        } else {
            console.log(`Color space ${space} does not exist!`)
        }
    }
</script>

<div class="flex flex-col justify-center items-center w-2xl">
    <div class="flex justify-center items-center h-52 w-52 rounded-2xl gap-4" style="background-color: {colors.bg.hex()}">
        <div class="h-28 w-28 rounded-2xl" style="background-color: {colors.fg.hex()}">&nbsp;</div>
    </div>
    <div class="flex flex-col mt-4">
		<ColorPicker 
			space="fg" 
			callback={(e: any) => colorSpaceUpdate(e)} 
			title="🖌️" 
			css={{
				container: "p-3 text-white rounded-xl",
				input:     "p-3 border-white/50 border-2 text-red-900 rounded-tl-xl rounded-bl-xl hover:border-red-900",
				button:    "p-3 pl-5 pr-5 bg-slate-400 border-white/50 border-2 text-yellow-400 font-extrabold rounded-tr-xl rounded-br-xl hover:bg-gray-700 hover:translate-y-0.5 hover:translate-x-0.5 transition-all duration-300 ease-in-out"
			}}
		/>
		<ColorPicker 
			space="bg" 
			callback={(e: any) => colorSpaceUpdate(e)} 
			title="🎨" 
			css={{
				container: "p-3 text-white rounded-xl",
				input:     "p-3 border-white/50 border-2 text-red-900 rounded-tl-xl rounded-bl-xl hover:border-red-900",
				button:    "p-3 pl-5 pr-5 bg-slate-400 border-white/50 border-2 text-yellow-400 font-extrabold rounded-tr-xl rounded-br-xl hover:bg-gray-700 hover:translate-y-0.5 hover:translate-x-0.5 transition-all duration-300 ease-in-out"
			}} 
		/>
	</div>
</div>
