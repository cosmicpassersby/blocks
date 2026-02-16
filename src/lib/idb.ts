import type { BoardData } from "$lib/types.js";
import type { BlockDefinition } from "$lib/types.js";
import type { BlockFolder, SidebarFoldersData } from "$lib/types.js";

const DB_NAME = "blocks-app";
const DB_VERSION = 3;
const BOARDS_STORE = "boards";
const CUSTOM_BLOCKS_STORE = "customBlocks";
const FOLDERS_STORE = "blockFolders";
const FOLDERS_KEY = "sidebar";

function open(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);

		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(BOARDS_STORE)) {
				db.createObjectStore(BOARDS_STORE, { keyPath: "id" });
			}
			if (!db.objectStoreNames.contains(CUSTOM_BLOCKS_STORE)) {
				db.createObjectStore(CUSTOM_BLOCKS_STORE, { keyPath: "id" });
			}
			if (!db.objectStoreNames.contains(FOLDERS_STORE)) {
				db.createObjectStore(FOLDERS_STORE, { keyPath: "id" });
			}
		};

		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

function tx(db: IDBDatabase, storeName: string, mode: IDBTransactionMode): IDBObjectStore {
	const transaction = db.transaction(storeName, mode);
	return transaction.objectStore(storeName);
}

function req<T>(request: IDBRequest<T>): Promise<T> {
	return new Promise((resolve, reject) => {
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

export async function getAllBoards(): Promise<BoardData[]> {
	const db = await open();
	const store = tx(db, BOARDS_STORE, "readonly");
	const result = await req<BoardData[]>(store.getAll());
	db.close();
	return result;
}

export async function getBoard(id: string): Promise<BoardData | undefined> {
	const db = await open();
	const store = tx(db, BOARDS_STORE, "readonly");
	const result = await req<BoardData | undefined>(store.get(id));
	db.close();
	return result;
}

export async function saveBoard(data: BoardData): Promise<void> {
	const db = await open();
	const store = tx(db, BOARDS_STORE, "readwrite");
	await req(store.put(data));
	db.close();
}

export async function deleteBoard(id: string): Promise<void> {
	const db = await open();
	const store = tx(db, BOARDS_STORE, "readwrite");
	await req(store.delete(id));
	db.close();
}

// Custom blocks

export async function getAllCustomBlocks(): Promise<BlockDefinition[]> {
	const db = await open();
	const store = tx(db, CUSTOM_BLOCKS_STORE, "readonly");
	const result = await req<BlockDefinition[]>(store.getAll());
	db.close();
	return result;
}

export async function saveCustomBlock(block: BlockDefinition): Promise<void> {
	const db = await open();
	const store = tx(db, CUSTOM_BLOCKS_STORE, "readwrite");
	await req(store.put(block));
	db.close();
}

export async function deleteCustomBlock(id: string): Promise<void> {
	const db = await open();
	const store = tx(db, CUSTOM_BLOCKS_STORE, "readwrite");
	await req(store.delete(id));
	db.close();
}

// Block folders (single document keyed by FOLDERS_KEY)

export async function getSidebarFolders(): Promise<SidebarFoldersData | null> {
	const db = await open();
	const store = tx(db, FOLDERS_STORE, "readonly");
	const row = await req<
		{ id: string; rootOrder: string[]; folders: BlockFolder[]; folderOrder: string[] } | undefined
	>(store.get(FOLDERS_KEY));
	db.close();
	if (!row) return null;
	return { rootOrder: row.rootOrder, folders: row.folders, folderOrder: row.folderOrder };
}

export async function saveSidebarFolders(data: SidebarFoldersData): Promise<void> {
	const db = await open();
	const store = tx(db, FOLDERS_STORE, "readwrite");
	await req(store.put({ id: FOLDERS_KEY, ...data }));
	db.close();
}
