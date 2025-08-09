<script lang="ts">
	import ColorPicker from './lib/Colors.svelte';
	import ColorPickerTest from './lib/ColorComponentTest.svelte';
	import ParseTest from './lib/parseTest.svelte';

	let params = new URLSearchParams(window.location.search);
</script>


<main class="m-0 text-[#f5f7ff] font-mono flex items-center justify-center min-h-screen p-8">
	{#if params.has('popup')}
		<ColorPickerTest />
	{:else if params.has('parse')}
		<ParseTest />
	{:else}
		<ColorPicker />
	{/if}
</main>
