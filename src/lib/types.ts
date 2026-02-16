export interface Cell {
	row: number;
	col: number;
}

/** One cell within a block definition, with its own color. */
export interface BlockCell {
	/** Offset from the block origin (0,0 is top-left). */
	row: number;
	col: number;
	/** The color this cell paints onto a peg when placed. */
	color: string;
}

/** A block template that lives in the sidebar and can be dragged onto the board. */
export interface BlockDefinition {
	id: string;
	name: string;
	cells: BlockCell[];
}

export interface PegState {
	cell: Cell;
	blockId: string | null;
	color: string | null;
}

/** Snapshot of a block definition at placement time (so the board doesn't depend on the current palette). */
export interface BlockDefinitionSnapshot {
	id: string;
	name: string;
	cells: BlockCell[];
}

export interface PlacedBlock {
	instanceId: string;
	definitionId: string;
	/** Block name at placement time; used for tooltips and when definition is no longer in the palette. Optional for legacy data. */
	name?: string;
	/** Snapshot of the block definition at placement time. Used for rendering so placed blocks keep their appearance even if the palette block is deleted. */
	definitionSnapshot?: BlockDefinitionSnapshot;
	origin: Cell;
	cells: { row: number; col: number; color: string }[];
}

/** A folder that contains block ids (references to block definitions). */
export interface BlockFolder {
	id: string;
	name: string;
	blockIds: string[];
}

/** Sidebar folder structure persisted to IndexedDB. */
export interface SidebarFoldersData {
	rootOrder: string[];
	folders: BlockFolder[];
	folderOrder: string[];
}

/** Serializable board data stored in IndexedDB. */
export interface BoardData {
	id: string;
	name: string;
	rows: number;
	cols: number;
	placedBlocks: PlacedBlock[];
	createdAt: number;
	updatedAt: number;
}

/** Lightweight metadata shown in the board list. */
export interface BoardMeta {
	id: string;
	name: string;
	rows: number;
	cols: number;
	createdAt: number;
	updatedAt: number;
}

export const DEFAULT_ROWS = 8;
export const DEFAULT_COLS = 8;
export const MAX_ROWS = 20;
export const MAX_COLS = 20;

export const PEG_BEIGE = "#d4c5a9";
