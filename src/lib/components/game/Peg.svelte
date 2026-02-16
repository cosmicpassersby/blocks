<script lang="ts">
	import { board } from "$lib/stores/board.svelte.js";
	import { drag } from "$lib/stores/drag.svelte.js";
	import type { PegState } from "$lib/types.js";

	let { peg }: { peg: PegState } = $props();

	let isOccupied = $derived(peg.blockId !== null);

	/**
	 * When a block is being dragged, this peg might be part of the
	 * preview footprint. We calculate which block-cell (if any) maps
	 * to this peg's position, and whether the placement is valid.
	 */
	let preview = $derived.by(() => {
		if (!drag.active || !drag.boardTarget) return null;

		const block = drag.active;
		const origin = drag.boardTarget;
		// When moving a block, treat its current cells as free so shifting right/left shows valid
		const ignoreBlockId = drag.moveContext?.instanceId;

		const valid = board.canPlace(block, origin, ignoreBlockId);

		for (const bc of block.cells) {
			if (origin.row + bc.row === peg.cell.row && origin.col + bc.col === peg.cell.col) {
				return { color: bc.color, valid };
			}
		}

		return null;
	});

	let isPreview = $derived(preview !== null);

	function handleMouseEnter() {
		board.setHoveredPeg(peg.cell);
	}

	function handleMouseLeave() {
		board.setHoveredPeg(null);
	}
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
	class="peg"
	class:peg--occupied={isOccupied}
	class:peg--preview={isPreview && preview?.valid}
	class:peg--preview-invalid={isPreview && !preview?.valid}
	style:--peg-color={peg.color}
	style:--preview-color={preview?.color}
	onmouseenter={handleMouseEnter}
	onmouseleave={handleMouseLeave}
	role="gridcell"
	aria-label="Peg at row {peg.cell.row + 1}, column {peg.cell.col + 1}"
>
	<span class="peg__dot"></span>
</div>

<style>
	.peg {
		--size: 3rem;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--size);
		height: var(--size);
		border: none;
		border-radius: 0.5rem;
		background: transparent;
		cursor: default;
		padding: 0;
	}

	/* Default empty peg: small beige circle */
	.peg__dot {
		display: block;
		width: 0.875rem;
		height: 0.875rem;
		border-radius: 50%;
		background: var(--peg-color, #d4c5a9);
		box-shadow:
			inset 0 1px 3px rgba(0, 0, 0, 0.1),
			0 1px 2px rgba(0, 0, 0, 0.06);
		transition:
			background 180ms ease,
			box-shadow 180ms ease,
			opacity 180ms ease,
			width 180ms ease,
			height 180ms ease,
			border-radius 180ms ease;
	}

	/*
	 * Occupied: peg sits under the block overlay.
	 * Show as a small raised circle (the peg poking through the block hole).
	 */
	.peg--occupied .peg__dot {
		width: 1.125rem;
		height: 1.125rem;
		border-radius: 50%;
		background: var(--peg-color, #d4c5a9);
		box-shadow:
			inset 0 -2px 3px rgba(0, 0, 0, 0.12),
			inset 0 2px 3px rgba(255, 255, 255, 0.3),
			0 1px 3px rgba(0, 0, 0, 0.08);
	}

	/* Valid preview: ghost of where the block will land */
	.peg--preview .peg__dot {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 0.625rem;
		background: var(--preview-color, #d4c5a9);
		opacity: 0.45;
		box-shadow:
			0 0 0 2px rgba(0, 0, 0, 0.06),
			0 4px 12px rgba(0, 0, 0, 0.08);
	}

	/* Invalid preview */
	.peg--preview-invalid .peg__dot {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 0.625rem;
		background: #e8a0a0;
		opacity: 0.3;
		box-shadow: 0 0 0 2px rgba(200, 60, 60, 0.15);
	}
</style>
