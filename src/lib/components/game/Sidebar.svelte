<script lang="ts">
	import { drag } from "$lib/stores/drag.svelte.js";
	import { customBlocksStore } from "$lib/stores/customBlocks.svelte.js";
	import { blockFoldersStore } from "$lib/stores/blockFolders.svelte.js";
	import BlockPiece from "./BlockPiece.svelte";
	import BoardSelector from "./BoardSelector.svelte";
	import type { BlockDefinition } from "$lib/types.js";

	let newBlockName = $state("");
	let newBlockColor = $state("#81b29a");
	let folderExpanded: Record<string, boolean> = $state({});
	let editingFolderId: string | null = $state(null);
	let folderEditValue = $state("");

	function handlePointerDown(e: PointerEvent, block: BlockDefinition) {
		e.preventDefault();
		drag.start(block, e.clientX, e.clientY);
	}

	async function handleCreateBlock() {
		const name = newBlockName.trim();
		if (!name) return;
		const block = customBlocksStore.add(name, newBlockColor);
		await blockFoldersStore.addBlockToRoot(block.id);
		newBlockName = "";
		newBlockColor = "#81b29a";
	}

	async function handleCreateFolder() {
		const folder = await blockFoldersStore.createFolder();
		folderExpanded[folder.id] = true;
	}

	function toggleFolder(folderId: string) {
		folderExpanded[folderId] = !folderExpanded[folderId];
	}

	function startFolderRename(folderId: string, currentName: string) {
		editingFolderId = folderId;
		folderEditValue = currentName;
	}

	async function commitFolderRename() {
		if (editingFolderId) {
			await blockFoldersStore.renameFolder(editingFolderId, folderEditValue);
			editingFolderId = null;
		}
	}

	function handleFolderRenameKeydown(e: KeyboardEvent) {
		if (e.key === "Enter") {
			commitFolderRename();
		} else if (e.key === "Escape") {
			editingFolderId = null;
		}
	}

	function blockForId(id: string): BlockDefinition | undefined {
		return customBlocksStore.getById(id);
	}

	let rootBlocks = $derived(
		blockFoldersStore.rootOrder.map(blockForId).filter((b): b is BlockDefinition => b != null),
	);
	let orderedFolders = $derived(
		blockFoldersStore.folderOrder
			.map((id) => blockFoldersStore.folders.find((f) => f.id === id))
			.filter((f): f is NonNullable<typeof f> => f != null),
	);
</script>

<aside class="sidebar">
	<div class="sidebar__section">
		<BoardSelector />
	</div>

	<div class="sidebar__divider"></div>

	<div class="sidebar__section">
		<div class="sidebar__header">
			<h2 class="sidebar__label">Blocks</h2>
			<div class="sidebar__header-actions">
				<p class="sidebar__subtitle">Drag onto the board</p>
				<button
					type="button"
					class="sidebar__add-folder"
					onclick={handleCreateFolder}
					aria-label="New folder"
					title="New folder"
				>
					<svg
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
					</svg>
				</button>
			</div>
		</div>

		<div class="create-block">
			<input
				type="text"
				class="create-block__name"
				placeholder="New block name"
				bind:value={newBlockName}
				onkeydown={(e) => e.key === "Enter" && handleCreateBlock()}
			/>
			<label class="create-block__swatch-wrap" aria-label="Block color">
				<input
					type="color"
					class="create-block__color"
					bind:value={newBlockColor}
					aria-hidden="true"
				/>
				<span class="create-block__swatch" style:background-color={newBlockColor}></span>
			</label>
			<button
				type="button"
				class="create-block__btn"
				onclick={handleCreateBlock}
				disabled={!newBlockName.trim()}
				aria-label="Create block"
			>
				<svg
					width="16"
					height="16"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M8 3v10M3 8h10" />
				</svg>
			</button>
		</div>

		<div class="sidebar__root-zone" data-drop-zone="root">
			{#if drag.isDragging}
				<div class="root-drop-hint" aria-hidden="true">
					<svg
						width="14"
						height="14"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M12 19V5M5 12l7-7 7 7" />
					</svg>
					<span>Drop here to move to root</span>
				</div>
			{/if}
			<div class="sidebar__blocks">
				{#each rootBlocks as block (block.id)}
					<button
						class="block-item"
						class:block-item--dragging={drag.active?.id === block.id}
						title={block.name}
						onpointerdown={(e) => handlePointerDown(e, block)}
						aria-label="Drag {block.name} block"
					>
						<BlockPiece {block} scale={0.5} />
						<span class="block-item__label">{block.name}</span>
					</button>
				{/each}
			</div>
		</div>

		{#each orderedFolders as folder (folder.id)}
			<div
				class="folder"
				data-drop-zone="folder"
				data-folder-id={folder.id}
				role="group"
				aria-label="{folder.name} folder"
			>
				<div class="folder__header">
					<button
						type="button"
						class="folder__toggle"
						onclick={() => toggleFolder(folder.id)}
						aria-expanded={folderExpanded[folder.id] ?? true}
						aria-label="Expand or collapse folder"
					>
						<svg
							class="folder__chevron"
							class:folder__chevron--open={folderExpanded[folder.id] ?? true}
							width="14"
							height="14"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path d="M9 18l6-6-6-6" />
						</svg>
					</button>
					{#if editingFolderId === folder.id}
						<!-- svelte-ignore a11y_autofocus -->
						<input
							class="folder__input"
							type="text"
							bind:value={folderEditValue}
							onblur={commitFolderRename}
							onkeydown={handleFolderRenameKeydown}
							autofocus
						/>
					{:else}
						<span class="folder__name">{folder.name}</span>
						<button
							type="button"
							class="folder__rename"
							onclick={(e) => {
								e.stopPropagation();
								startFolderRename(folder.id, folder.name);
							}}
							aria-label="Rename {folder.name}"
							title="Rename folder"
						>
							<svg
								width="13"
								height="13"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="1.4"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M11.5 2.5l2 2M10 4L3.5 10.5 3 13l2.5-.5L12 6z" />
							</svg>
						</button>
					{/if}
				</div>
				{#if folderExpanded[folder.id] ?? true}
					<div class="folder__blocks">
						{#each folder.blockIds as blockId (blockId)}
							{@const block = blockForId(blockId)}
							{#if block}
								<button
									class="block-item"
									class:block-item--dragging={drag.active?.id === block.id}
									title={block.name}
									onpointerdown={(e) => handlePointerDown(e, block)}
									aria-label="Drag {block.name} block"
								>
									<BlockPiece {block} scale={0.5} />
									<span class="block-item__label">{block.name}</span>
								</button>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</div>
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;
		width: 16rem;
		min-width: 16rem;
		background: #faf8f4;
		border-right: 1px solid rgba(0, 0, 0, 0.06);
		padding: 1.25rem;
		gap: 0;
		overflow-y: auto;
	}

	.sidebar__section {
		padding: 0.25rem 0;
	}

	.sidebar__divider {
		height: 1px;
		background: rgba(0, 0, 0, 0.06);
		margin: 0.75rem 0;
	}

	.sidebar__header {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		margin-bottom: 0.5rem;
	}

	.sidebar__header-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.sidebar__add-folder {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border-radius: 0.375rem;
		border: 1px solid rgba(0, 0, 0, 0.08);
		background: white;
		color: #6b6560;
		cursor: pointer;
		transition: all 120ms ease;
	}

	.sidebar__add-folder:hover {
		background: #f0ede8;
		color: #2d2a26;
	}

	.sidebar__label {
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #8a8279;
	}

	.sidebar__subtitle {
		font-size: 0.75rem;
		color: #a09888;
	}

	.create-block {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.create-block__name {
		flex: 1;
		min-width: 0;
		padding: 0.5rem 0.625rem;
		font-size: 0.8125rem;
		border: 1px solid rgba(0, 0, 0, 0.1);
		border-radius: 0.5rem;
		background: white;
		color: #4a453e;
	}

	.create-block__name::placeholder {
		color: #a09888;
	}

	.create-block__name:focus {
		outline: none;
		border-color: rgba(0, 0, 0, 0.2);
		box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.06);
	}

	.create-block__swatch-wrap {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
		cursor: pointer;
		border-radius: 50%;
		overflow: hidden;
	}

	.create-block__color {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		cursor: pointer;
	}

	.create-block__swatch {
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		box-shadow:
			inset 0 1px 2px rgba(0, 0, 0, 0.15),
			0 1px 2px rgba(0, 0, 0, 0.08);
		border: 1px solid rgba(0, 0, 0, 0.12);
		pointer-events: none;
	}

	.create-block__btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border-radius: 0.375rem;
		border: 1px solid rgba(0, 0, 0, 0.08);
		background: white;
		color: #6b6560;
		cursor: pointer;
		flex-shrink: 0;
		transition: all 120ms ease;
	}

	.create-block__btn:hover:not(:disabled) {
		background: #f0ede8;
		color: #2d2a26;
	}

	.create-block__btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.sidebar__root-zone {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		min-height: 2rem;
	}

	.root-drop-hint {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 600;
		color: #6b6560;
		background: rgba(229, 220, 205, 0.6);
		border: 1.5px dashed rgba(107, 101, 96, 0.35);
		border-radius: 0.5rem;
		letter-spacing: 0.02em;
		animation: root-drop-hint-in 0.2s ease;
	}

	.root-drop-hint svg {
		flex-shrink: 0;
		opacity: 0.9;
	}

	@keyframes root-drop-hint-in {
		from {
			opacity: 0;
			transform: scale(0.98);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	.sidebar__blocks {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.block-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.5rem 0.625rem;
		border-radius: 0.625rem;
		background: white;
		border: 1px solid rgba(0, 0, 0, 0.06);
		cursor: grab;
		transition: all 150ms ease;
		touch-action: none;
	}

	.block-item:hover {
		box-shadow:
			0 4px 12px rgba(0, 0, 0, 0.08),
			0 1px 3px rgba(0, 0, 0, 0.04);
		transform: translateY(-1px);
	}

	.block-item:active {
		cursor: grabbing;
		transform: translateY(0);
	}

	.block-item--dragging {
		opacity: 0.4;
		transform: scale(0.96);
	}

	.block-item__label {
		font-size: 0.8125rem;
		font-weight: 500;
		color: #4a453e;
	}

	.folder {
		margin-top: 0.5rem;
		border-radius: 0.5rem;
		border: 1px solid rgba(0, 0, 0, 0.06);
		background: white;
		overflow: hidden;
	}

	.folder__header {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		width: 100%;
		padding: 0.375rem 0.5rem;
		border-radius: 0.5rem;
		background: #faf8f4;
		transition: background 120ms ease;
	}

	.folder__toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: none;
		border-radius: 0.25rem;
		background: transparent;
		color: #6b6560;
		cursor: pointer;
		transition:
			background 120ms ease,
			color 120ms ease;
	}

	.folder__toggle:hover {
		background: rgba(0, 0, 0, 0.06);
		color: #4a453e;
	}

	.folder__chevron {
		flex-shrink: 0;
		transition: transform 120ms ease;
	}

	.folder__chevron--open {
		transform: rotate(90deg);
	}

	.folder__name {
		flex: 1;
		min-width: 0;
		font-size: 0.8125rem;
		font-weight: 500;
		color: #4a453e;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.folder__input {
		flex: 1;
		min-width: 0;
		padding: 0.25rem 0.375rem;
		border: 1px solid rgba(0, 0, 0, 0.12);
		border-radius: 0.375rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: #4a453e;
		background: white;
		outline: none;
	}

	.folder__input:focus {
		border-color: #b0a895;
		box-shadow: 0 0 0 2px rgba(176, 168, 149, 0.2);
	}

	.folder__rename {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.375rem;
		height: 1.375rem;
		padding: 0;
		border: none;
		border-radius: 0.25rem;
		background: transparent;
		color: #a09888;
		cursor: pointer;
		transition: all 120ms ease;
		flex-shrink: 0;
	}

	.folder__rename:hover {
		background: rgba(0, 0, 0, 0.06);
		color: #4a453e;
	}

	.folder__blocks {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.375rem 0.5rem 0.5rem;
		border-top: 1px solid rgba(0, 0, 0, 0.06);
		background: white;
		min-height: 0.5rem;
	}

	.folder__blocks:empty {
		min-height: 2rem;
		border: 1.5px dashed rgba(0, 0, 0, 0.12);
		border-radius: 0.375rem;
		margin: 0.25rem 0.5rem 0.5rem;
		background: rgba(245, 240, 232, 0.5);
	}
</style>
