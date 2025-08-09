<script lang="ts">
	let { isOpen, title, children }: {
		isOpen: boolean
		title: string
		children: any
	} = $props()
</script>

<div class="collapsible-container container w-full">
	<button
		class="collapsible-toggle mt-4 flex w-full items-center justify-between rounded-t-md p-2"
		onclick={() => (isOpen = !isOpen)}
		title="{title}"
	>
		<span class="text-sm font-semibold text-gray-700">{title}</span>
		<span class="h-5 w-5 text-gray-700 flex items-center justify-center">
			{#if isOpen}
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<polyline points="18,15 12,9 6,15"></polyline>
				</svg>
			{:else}
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<polyline points="6,9 12,15 18,9"></polyline>
				</svg>
			{/if}
		</span>
	</button>
	{#if isOpen}
		{@render children()}
	{/if}
</div>

<style>
	.collapsible-container {
		border-radius: var(--panel-border-radius);
	}

	.collapsible-toggle {
		background-color: var(--panel-normal);
		transition: background-color 0.2s ease-in-out;
		cursor: pointer;
	}

	.collapsible-toggle:hover {
		background-color: var(--panel-hover);
		cursor: pointer;
	}

	.collapsible-content {
		background-color: var(--panel-lighter);
		transition: background-color 0.2s ease-in-out;
	}
</style> 