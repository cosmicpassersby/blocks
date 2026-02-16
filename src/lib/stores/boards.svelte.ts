import { getAllBoards, saveBoard, deleteBoard as idbDelete } from "$lib/idb.js";
import { DEFAULT_ROWS, DEFAULT_COLS, type BoardData, type BoardMeta } from "$lib/types.js";
import { board } from "./board.svelte.js";

function createBoardsManager() {
	let list: BoardMeta[] = $state([]);
	let activeId: string | null = $state(null);
	let ready: boolean = $state(false);

	function metaFrom(data: BoardData): BoardMeta {
		return {
			id: data.id,
			name: data.name,
			rows: data.rows,
			cols: data.cols,
			createdAt: data.createdAt,
			updatedAt: data.updatedAt,
		};
	}

	function updateMetaInList() {
		const data = board.toData();
		const idx = list.findIndex((m) => m.id === data.id);
		const meta = metaFrom(data);
		if (idx >= 0) {
			list[idx] = meta;
		} else {
			list.push(meta);
		}
	}

	async function init() {
		const allData = await getAllBoards();

		if (allData.length === 0) {
			const data = board.toData();
			await saveBoard(data);
			list = [metaFrom(data)];
			activeId = data.id;
		} else {
			allData.sort((a, b) => b.updatedAt - a.updatedAt);
			list = allData.map(metaFrom);
			board.loadFrom(allData[0]);
			activeId = allData[0].id;
		}

		ready = true;
	}

	async function save() {
		const data = board.toData();
		await saveBoard(data);
		updateMetaInList();
	}

	async function switchBoard(id: string) {
		if (id === activeId) return;

		await save();

		const allData = await getAllBoards();
		const target = allData.find((b) => b.id === id);
		if (target) {
			board.loadFrom(target);
			activeId = id;
		}
	}

	async function createBoard(name?: string) {
		await save();

		const now = Date.now();
		const newData: BoardData = {
			id: crypto.randomUUID(),
			name: name?.trim() || "Untitled",
			rows: DEFAULT_ROWS,
			cols: DEFAULT_COLS,
			placedBlocks: [],
			createdAt: now,
			updatedAt: now,
		};

		await saveBoard(newData);
		board.loadFrom(newData);
		activeId = newData.id;
		list.push(metaFrom(newData));
	}

	async function deleteBoard(id: string) {
		if (list.length <= 1) return;

		await idbDelete(id);
		list = list.filter((m) => m.id !== id);

		if (activeId === id) {
			const next = list[0];
			if (next) {
				await switchBoard(next.id);
			}
		}
	}

	async function renameBoard(id: string, newName: string) {
		if (id === activeId) {
			board.rename(newName);
			await save();
		}
	}

	return {
		get list() {
			return list;
		},
		get activeId() {
			return activeId;
		},
		get ready() {
			return ready;
		},
		init,
		save,
		switchBoard,
		createBoard,
		deleteBoard,
		renameBoard,
	};
}

export const boards = createBoardsManager();
