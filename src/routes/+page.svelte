<script lang="ts">
	import { onMount } from "svelte";
	import Board from "$lib/components/game/Board.svelte";
	import Sidebar from "$lib/components/game/Sidebar.svelte";
	import DragOverlay from "$lib/components/game/DragOverlay.svelte";
	import { drag } from "$lib/stores/drag.svelte.js";
	import { board } from "$lib/stores/board.svelte.js";
	import { boards } from "$lib/stores/boards.svelte.js";
	import { customBlocksStore } from "$lib/stores/customBlocks.svelte.js";
	import { blockFoldersStore } from "$lib/stores/blockFolders.svelte.js";

	let saveTimer: ReturnType<typeof setTimeout> | undefined;
	let lastSavedVersion = 0;

	onMount(() => {
		(async () => {
			await boards.init();
			await customBlocksStore.init();
			await blockFoldersStore.init(customBlocksStore.customBlocks.map((b) => b.id));
		})();

		return () => {
			if (saveTimer) clearTimeout(saveTimer);
		};
	});

	$effect(() => {
		const v = board.version;
		if (v > lastSavedVersion && boards.ready) {
			if (saveTimer) clearTimeout(saveTimer);
			saveTimer = setTimeout(() => {
				boards.save();
				lastSavedVersion = v;
			}, 400);
		}
	});

	function handlePointerMove(e: PointerEvent) {
		if (!drag.isDragging) return;
		drag.move(e.clientX, e.clientY);
	}

	async function handlePointerUp(e: PointerEvent) {
		if (!drag.isDragging) return;

		const { block, target, move } = drag.end();
		if (move) {
			board.removeBlock(move.instanceId);
		}
		if (block && target && board.canPlace(block, target)) {
			board.placeBlock(block, target, move?.instanceId);
		} else if (!move && block) {
			const under = document.elementFromPoint(e.clientX, e.clientY);
			const dropZone = under?.closest("[data-drop-zone]");
			if (dropZone) {
				const zone = dropZone.getAttribute("data-drop-zone");
				const folderId = dropZone.getAttribute("data-folder-id");
				if (zone === "root") await blockFoldersStore.moveBlockTo(block.id, null);
				else if (zone === "folder" && folderId)
					await blockFoldersStore.moveBlockTo(block.id, folderId);
			}
		}
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === "Escape" && drag.isDragging) {
			drag.cancel();
		}
	}
</script>

<svelte:window
	onkeydown={handleKeyDown}
	onpointermove={handlePointerMove}
	onpointerup={handlePointerUp}
	onpointercancel={handlePointerUp}
/>

{#if boards.ready && customBlocksStore.ready && blockFoldersStore.ready}
	<div class="app" role="application">
		<Sidebar />

		<main class="main">
			<Board />
		</main>

		<DragOverlay />
	</div>
{:else}
	<div class="loading">
		<p>Loading...</p>
	</div>
{/if}

<style>
	.app {
		display: flex;
		height: 100dvh;
		overflow: hidden;
	}

	.main {
		flex: 1;
		background: #edeae4;
		overflow: auto;
	}

	.loading {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100dvh;
		color: #8a8279;
		font-size: 0.875rem;
	}
</style>
