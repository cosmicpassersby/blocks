<script lang="ts">
	import { board } from "$lib/stores/board.svelte.js";
	import { drag } from "$lib/stores/drag.svelte.js";
	import Peg from "./Peg.svelte";
	import PlacedBlockOverlay from "./PlacedBlockOverlay.svelte";

	const CELL_PX = 48;
	const GAP_PX = 4;
	const STEP_PX = CELL_PX + GAP_PX;

	let boardEl: HTMLDivElement | undefined = $state();

	function cellFromPoint(x: number, y: number): { row: number; col: number } | null {
		if (!boardEl) return null;
		const rect = boardEl.getBoundingClientRect();

		const paddingPx = 24;

		const localX = x - rect.left - paddingPx;
		const localY = y - rect.top - paddingPx;

		const col = Math.floor(localX / STEP_PX);
		const row = Math.floor(localY / STEP_PX);

		if (row < 0 || row >= board.rows || col < 0 || col >= board.cols) return null;
		return { row, col };
	}

	function handlePointerMove(e: PointerEvent) {
		if (!drag.isDragging) return;

		const cell = cellFromPoint(e.clientX, e.clientY);
		drag.setBoardTarget(cell);
	}

	function handlePointerLeave() {
		if (drag.isDragging) {
			drag.setBoardTarget(null);
		}
	}

	function handleAddCol() {
		board.addCol();
	}

	function handleAddRow() {
		board.addRow();
	}
</script>

<div class="board-wrapper">
	<div class="board">
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div
			class="board__surface"
			bind:this={boardEl}
			role="grid"
			onpointermove={handlePointerMove}
			onpointerleave={handlePointerLeave}
		>
			<div
				class="board__pegs"
				style:grid-template-columns={"repeat(" + board.cols + ", 3rem)"}
				style:grid-template-rows={"repeat(" + board.rows + ", 3rem)"}
			>
				{#each board.pegs as row}
					{#each row as peg (peg.cell.row * board.cols + peg.cell.col)}
						<Peg {peg} />
					{/each}
				{/each}
			</div>

			<div class="board__blocks">
				{#each board.placedBlocks as placed (placed.instanceId)}
					<PlacedBlockOverlay {placed} cellPx={CELL_PX} gapPx={GAP_PX} />
				{/each}
			</div>
		</div>

		<!-- Add column button (right edge, matches board surface height) -->
		{#if board.canAddCol}
			<button class="add-btn add-btn--col" onclick={handleAddCol} aria-label="Add column">
				<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
					<path
						d="M9 4.5v9M4.5 9h9"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
					/>
				</svg>
			</button>
		{/if}

		<!-- Add row button (bottom, matches board surface width) -->
		{#if board.canAddRow}
			<button class="add-btn add-btn--row" onclick={handleAddRow} aria-label="Add row">
				<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
					<path
						d="M9 4.5v9M4.5 9h9"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
					/>
				</svg>
			</button>
		{/if}
	</div>
</div>

<style>
	.board-wrapper {
		display: flex;
		padding: 2rem;
		margin: auto;
		min-height: min-content;
	}

	.board {
		display: grid;
		grid-template-columns: auto auto;
		grid-template-rows: auto auto;
		gap: 0.5rem;
		user-select: none;
	}

	.board__surface {
		grid-column: 1;
		grid-row: 1;
		position: relative;
		padding: 1.5rem;
		background: #f5f0e8;
		border-radius: 1rem;
		box-shadow:
			inset 0 2px 8px rgba(0, 0, 0, 0.06),
			0 4px 24px rgba(0, 0, 0, 0.08),
			0 1px 4px rgba(0, 0, 0, 0.04);
		border: 1px solid rgba(0, 0, 0, 0.06);
		transform: translateZ(0);
		contain: paint;
		will-change: transform;
	}

	.board__pegs {
		display: grid;
		gap: 0.25rem;
		contain: layout style paint;
	}

	.board__blocks {
		position: absolute;
		top: 1.5rem;
		left: 1.5rem;
		pointer-events: none;
	}

	.add-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 0.5rem;
		border: 1.5px dashed rgba(0, 0, 0, 0.12);
		background: rgba(245, 240, 232, 0.6);
		color: #a09888;
		cursor: pointer;
		transition:
			border-color 150ms ease,
			background 150ms ease,
			box-shadow 150ms ease,
			transform 150ms ease;
		flex-shrink: 0;
	}

	.add-btn:hover {
		border-color: rgba(0, 0, 0, 0.2);
		background: rgba(245, 240, 232, 1);
		color: #6b6560;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
	}

	.add-btn:active {
		transform: scale(0.95);
	}

	.add-btn--col {
		grid-column: 2;
		grid-row: 1;
		align-self: stretch;
		width: 2rem;
		height: auto;
	}

	.add-btn--row {
		grid-column: 1;
		grid-row: 2;
		align-self: stretch;
		width: auto;
		height: 2rem;
	}
</style>
