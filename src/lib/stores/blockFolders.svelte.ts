import { getSidebarFolders, saveSidebarFolders } from "$lib/idb.js";
import type { BlockFolder, SidebarFoldersData } from "$lib/types.js";

function createBlockFoldersStore() {
	let rootOrder: string[] = $state([]);
	let folders: BlockFolder[] = $state([]);
	let folderOrder: string[] = $state([]);
	let ready = $state(false);

	async function init(allBlockIds: string[]) {
		try {
			const data = await getSidebarFolders();
			if (data) {
				rootOrder = data.rootOrder ?? [];
				folders = data.folders ?? [];
				folderOrder = data.folderOrder ?? [];
				const inFolders = new Set(folders.flatMap((f) => f.blockIds));
				const known = new Set([...rootOrder, ...inFolders]);
				const missing = allBlockIds.filter((id) => !known.has(id));
				if (missing.length > 0) {
					rootOrder = [...rootOrder, ...missing];
					await save();
				}
			} else {
				rootOrder = [...allBlockIds];
				folders = [];
				folderOrder = [];
				await save();
			}
		} catch (err) {
			console.error("[blockFolders] init failed:", err);
			rootOrder = [...allBlockIds];
			folders = [];
			folderOrder = [];
		} finally {
			ready = true;
		}
	}

	async function save() {
		const data: SidebarFoldersData = {
			rootOrder: [...rootOrder],
			folders: folders.map((f) => ({ id: f.id, name: f.name, blockIds: [...f.blockIds] })),
			folderOrder: [...folderOrder],
		};
		await saveSidebarFolders(data);
	}

	async function addBlockToRoot(blockId: string) {
		if (rootOrder.includes(blockId)) return;
		rootOrder = [...rootOrder, blockId];
		await save();
	}

	async function createFolder(name?: string): Promise<BlockFolder> {
		const id = `folder-${crypto.randomUUID()}`;
		const folder: BlockFolder = {
			id,
			name: (name ?? "New folder").trim() || "New folder",
			blockIds: [],
		};
		folders = [...folders, folder];
		folderOrder = [...folderOrder, id];
		await save();
		return folder;
	}

	async function removeBlockFromEverywhere(blockId: string) {
		rootOrder = rootOrder.filter((id) => id !== blockId);
		folders = folders.map((f) => ({
			...f,
			blockIds: f.blockIds.filter((id) => id !== blockId),
		}));
		await save();
	}

	async function moveBlockTo(blockId: string, targetFolderId: string | null) {
		const currentRootIdx = rootOrder.indexOf(blockId);
		let currentFolderId: string | null = null;
		for (const f of folders) {
			const idx = f.blockIds.indexOf(blockId);
			if (idx !== -1) {
				currentFolderId = f.id;
				break;
			}
		}

		if (currentRootIdx !== -1) {
			rootOrder = rootOrder.filter((id) => id !== blockId);
		}
		if (currentFolderId !== null) {
			folders = folders.map((f) =>
				f.id === currentFolderId
					? { ...f, blockIds: f.blockIds.filter((id) => id !== blockId) }
					: f,
			);
		}

		if (targetFolderId === null) {
			rootOrder = [...rootOrder, blockId];
		} else {
			folders = folders.map((f) =>
				f.id === targetFolderId ? { ...f, blockIds: [...f.blockIds, blockId] } : f,
			);
		}
		await save();
	}

	async function renameFolder(folderId: string, newName: string) {
		const name = newName.trim() || "New folder";
		folders = folders.map((f) => (f.id === folderId ? { ...f, name } : f));
		await save();
	}

	async function deleteFolder(folderId: string) {
		const folder = folders.find((f) => f.id === folderId);
		if (folder) {
			rootOrder = [...rootOrder, ...folder.blockIds];
			folders = folders.filter((f) => f.id !== folderId);
			folderOrder = folderOrder.filter((id) => id !== folderId);
			await save();
		}
	}

	return {
		get rootOrder() {
			return rootOrder;
		},
		get folders() {
			return folders;
		},
		get folderOrder() {
			return folderOrder;
		},
		get ready() {
			return ready;
		},
		init,
		save,
		addBlockToRoot,
		createFolder,
		removeBlockFromEverywhere,
		moveBlockTo,
		renameFolder,
		deleteFolder,
	};
}

export const blockFoldersStore = createBlockFoldersStore();
