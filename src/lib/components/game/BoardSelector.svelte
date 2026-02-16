<script lang="ts">
	import { boards } from "$lib/stores/boards.svelte.js";
	import { board } from "$lib/stores/board.svelte.js";

	let editingId: string | null = $state(null);
	let editValue: string = $state("");

	function startRename(id: string, currentName: string) {
		editingId = id;
		editValue = currentName;
	}

	async function commitRename() {
		if (editingId) {
			await boards.renameBoard(editingId, editValue);
			editingId = null;
		}
	}

	function handleRenameKeydown(e: KeyboardEvent) {
		if (e.key === "Enter") {
			commitRename();
		} else if (e.key === "Escape") {
			editingId = null;
		}
	}

	async function handleCreate() {
		await boards.createBoard();
	}

	async function handleDelete(id: string) {
		await boards.deleteBoard(id);
	}
</script>

<div class="selector">
	<div class="selector__header">
		<h2 class="selector__title">Boards</h2>
		<button class="selector__add" onclick={handleCreate} aria-label="Create new board">
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
			</svg>
		</button>
	</div>

	<div class="selector__list">
		{#each boards.list as meta (meta.id)}
			<div class="board-item" class:board-item--active={boards.activeId === meta.id}>
				{#if editingId === meta.id}
					<!-- svelte-ignore a11y_autofocus -->
					<input
						class="board-item__input"
						type="text"
						bind:value={editValue}
						onblur={commitRename}
						onkeydown={handleRenameKeydown}
						autofocus
					/>
				{:else}
					<button class="board-item__btn" onclick={() => boards.switchBoard(meta.id)}>
						<span class="board-item__name">{meta.name}</span>
						<span class="board-item__size">{meta.rows}&times;{meta.cols}</span>
					</button>

					<div class="board-item__actions">
						{#if boards.activeId === meta.id}
							<button
								class="board-item__icon"
								onclick={() => board.tidy()}
								aria-label="Tidy {meta.name}"
								title="Shrink to fit"
							>
								<svg width="13" height="13" viewBox="0 0 16 16" fill="none">
									<path
										d="M3 6l3-3 3 3M6 3v7M13 10l-3 3-3-3M10 13V6"
										stroke="currentColor"
										stroke-width="1.4"
										stroke-linecap="round"
										stroke-linejoin="round"
									/>
								</svg>
							</button>
						{/if}

						<button
							class="board-item__icon"
							onclick={() => startRename(meta.id, meta.name)}
							aria-label="Rename {meta.name}"
						>
							<svg width="13" height="13" viewBox="0 0 16 16" fill="none">
								<path
									d="M11.5 2.5l2 2M10 4L3.5 10.5 3 13l2.5-.5L12 6z"
									stroke="currentColor"
									stroke-width="1.4"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
						</button>

						{#if boards.list.length > 1}
							<button
								class="board-item__icon board-item__icon--delete"
								onclick={() => handleDelete(meta.id)}
								aria-label="Delete {meta.name}"
							>
								<svg width="13" height="13" viewBox="0 0 16 16" fill="none">
									<path
										d="M4.5 4.5l7 7M11.5 4.5l-7 7"
										stroke="currentColor"
										stroke-width="1.4"
										stroke-linecap="round"
									/>
								</svg>
							</button>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.selector {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.selector__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.selector__title {
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #8a8279;
	}

	.selector__add {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 0.375rem;
		border: 1px solid rgba(0, 0, 0, 0.08);
		background: white;
		color: #6b6560;
		cursor: pointer;
		transition: all 120ms ease;
	}

	.selector__add:hover {
		background: #f0ede8;
		color: #2d2a26;
	}

	.selector__list {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.board-item {
		display: flex;
		align-items: center;
		gap: 0.125rem;
		border-radius: 0.5rem;
		padding-right: 0.25rem;
		transition: background 120ms ease;
	}

	.board-item--active {
		background: rgba(0, 0, 0, 0.04);
	}

	.board-item__btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.375rem 0.5rem;
		border: none;
		border-radius: 0.5rem;
		background: transparent;
		cursor: pointer;
		text-align: left;
		transition: background 120ms ease;
		min-width: 0;
	}

	.board-item__btn:hover {
		background: rgba(0, 0, 0, 0.04);
	}

	.board-item__name {
		font-size: 0.8125rem;
		font-weight: 500;
		color: #2d2a26;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.board-item__size {
		font-size: 0.6875rem;
		color: #8a8279;
		flex-shrink: 0;
	}

	.board-item__input {
		flex: 1;
		padding: 0.375rem 0.5rem;
		border: 1px solid rgba(0, 0, 0, 0.12);
		border-radius: 0.375rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: #2d2a26;
		background: white;
		outline: none;
	}

	.board-item__input:focus {
		border-color: #b0a895;
		box-shadow: 0 0 0 2px rgba(176, 168, 149, 0.2);
	}

	.board-item__actions {
		display: flex;
		align-items: center;
		gap: 0.0625rem;
		flex-shrink: 0;
		opacity: 0;
		transition: opacity 120ms ease;
	}

	.board-item:hover .board-item__actions,
	.board-item--active .board-item__actions {
		opacity: 1;
	}

	.board-item__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.375rem;
		height: 1.375rem;
		border-radius: 0.25rem;
		border: none;
		background: transparent;
		color: #a09888;
		cursor: pointer;
		transition: all 120ms ease;
	}

	.board-item__icon:hover {
		background: rgba(0, 0, 0, 0.06);
		color: #4a453e;
	}

	.board-item__icon--delete:hover {
		background: rgba(200, 60, 60, 0.08);
		color: #c83c3c;
	}
</style>
