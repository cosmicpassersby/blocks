<script lang="ts">
	import { drag } from "$lib/stores/drag.svelte.js";
	import BlockPiece from "./BlockPiece.svelte";
</script>

{#if drag.isDragging && drag.active}
	<div class="drag-overlay" style:left="{drag.cursorX}px" style:top="{drag.cursorY}px">
		<BlockPiece block={drag.active} scale={0.7} />
	</div>
{/if}

<style>
	.drag-overlay {
		position: fixed;
		z-index: 9999;
		pointer-events: none;
		transform: translate(-50%, -50%);
		opacity: 0.88;
		filter: drop-shadow(0 8px 20px rgba(0, 0, 0, 0.2));
		transition: opacity 80ms ease;
	}
</style>
