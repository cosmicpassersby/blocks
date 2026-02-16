<script lang="ts">
	import type { PlacedBlock } from "$lib/types.js";
	import BlockPiece from "./BlockPiece.svelte";
	import { customBlocksStore } from "$lib/stores/customBlocks.svelte.js";
	import { drag } from "$lib/stores/drag.svelte.js";

	let {
		placed,
		cellPx,
		gapPx,
	}: {
		placed: PlacedBlock;
		cellPx: number;
		gapPx: number;
	} = $props();

	let stepPx = $derived(cellPx + gapPx);

	let top = $derived(placed.origin.row * stepPx);
	let left = $derived(placed.origin.col * stepPx);

	let definition = $derived.by(() => {
		if (placed.definitionSnapshot) {
			return placed.definitionSnapshot;
		}
		const all = customBlocksStore.allBlockDefinitions;
		return (
			all.find((b) => b.id === placed.definitionId) ?? {
				id: placed.definitionId,
				name: placed.name ?? placed.definitionId,
				cells: placed.cells.map((c) => ({
					row: c.row - placed.origin.row,
					col: c.col - placed.origin.col,
					color: c.color,
				})),
			}
		);
	});

	let displayName = $derived(placed.name ?? definition.name ?? placed.definitionId ?? "Block");
	let showTooltip = $state(false);

	function handlePointerEnter() {
		showTooltip = true;
	}

	function handlePointerLeave() {
		showTooltip = false;
	}

	function handlePointerDown(e: PointerEvent) {
		e.preventDefault();
		drag.start(definition, e.clientX, e.clientY, {
			instanceId: placed.instanceId,
			origin: { ...placed.origin },
		});
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="placed-overlay"
	class:placed-overlay--dragging={drag.isDragging &&
		drag.moveContext?.instanceId === placed.instanceId}
	style:top="{top}px"
	style:left="{left}px"
	role="button"
	tabindex="-1"
	onpointerdown={handlePointerDown}
	onpointerenter={handlePointerEnter}
	onpointerleave={handlePointerLeave}
	aria-label="Move {displayName} block"
>
	<span class="placed-overlay__block">
		<BlockPiece block={definition} cellSize={cellPx} gap={gapPx} scale={1} />
	</span>
	{#if showTooltip}
		<div class="placed-overlay__tooltip" role="tooltip">{displayName}</div>
	{/if}
</div>

<style>
	.placed-overlay {
		position: absolute;
		z-index: 1;
		pointer-events: auto;
		cursor: grab;
		touch-action: none;
		filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.1));
	}

	.placed-overlay__block {
		display: inline-block;
		line-height: 0;
	}

	.placed-overlay__tooltip {
		position: absolute;
		left: 50%;
		bottom: 100%;
		transform: translate(-50%, -0.5rem);
		padding: 0.35rem 0.625rem;
		font-size: 0.75rem;
		font-weight: 700;
		color: #2d2a26;
		background: #e5dccd;
		border-radius: 0.25rem;
		white-space: nowrap;
		pointer-events: none;
		z-index: 2;
		border: 1px solid rgba(0, 0, 0, 0.1);
		box-shadow:
			inset 0 1px 0 rgba(255, 255, 255, 0.5),
			inset 0 -1px 0 rgba(0, 0, 0, 0.06),
			0 2px 6px rgba(0, 0, 0, 0.15);
		letter-spacing: 0.02em;
	}

	.placed-overlay__tooltip::after {
		content: "";
		position: absolute;
		top: 100%;
		left: 50%;
		transform: translateX(-50%);
		border: 0.25rem solid transparent;
		border-top-color: #c9bfad;
		filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.08));
	}

	.placed-overlay:active {
		cursor: grabbing;
	}

	.placed-overlay--dragging {
		opacity: 0.35;
		pointer-events: none;
	}

	.placed-overlay--dragging .placed-overlay__tooltip {
		display: none;
	}
</style>
