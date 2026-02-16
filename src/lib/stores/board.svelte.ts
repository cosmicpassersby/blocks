import {
	DEFAULT_ROWS,
	DEFAULT_COLS,
	MAX_ROWS,
	MAX_COLS,
	type PegState,
	type PlacedBlock,
	type Cell,
	type BlockDefinition,
	type BoardData,
	type BlockDefinitionSnapshot,
} from "$lib/types.js";

let instanceCounter = 0;

function makePegGrid(rows: number, cols: number, placed: PlacedBlock[] = []): PegState[][] {
	const grid: PegState[][] = Array.from({ length: rows }, (_, row) =>
		Array.from({ length: cols }, (_, col) => ({
			cell: { row, col },
			blockId: null,
			color: null,
		})),
	);

	for (const block of placed) {
		for (const c of block.cells) {
			if (c.row < rows && c.col < cols) {
				grid[c.row][c.col].blockId = block.instanceId;
				grid[c.row][c.col].color = c.color;
			}
		}
	}

	return grid;
}

function createBoard() {
	let id: string = $state(crypto.randomUUID());
	let name: string = $state("Untitled");
	let rows: number = $state(DEFAULT_ROWS);
	let cols: number = $state(DEFAULT_COLS);
	let pegs: PegState[][] = $state(makePegGrid(DEFAULT_ROWS, DEFAULT_COLS));
	let placedBlocks: PlacedBlock[] = $state([]);
	let hoveredPeg: Cell | null = $state(null);
	let createdAt: number = $state(Date.now());
	let updatedAt: number = $state(Date.now());

	/** Signal that bumps whenever data changes (for triggering auto-save). */
	let version: number = $state(0);

	function touch() {
		updatedAt = Date.now();
		version += 1;
	}

	function getPeg(row: number, col: number): PegState | undefined {
		return pegs[row]?.[col];
	}

	function isOccupied(row: number, col: number, ignoreBlockId?: string): boolean {
		const peg = getPeg(row, col);
		if (!peg?.blockId) return false;
		if (ignoreBlockId && peg.blockId === ignoreBlockId) return false;
		return true;
	}

	function canPlace(block: BlockDefinition, origin: Cell, ignoreBlockId?: string): boolean {
		for (const bc of block.cells) {
			const r = origin.row + bc.row;
			const c = origin.col + bc.col;
			if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
			if (isOccupied(r, c, ignoreBlockId)) return false;
		}
		return true;
	}

	function placeBlock(block: BlockDefinition, origin: Cell, instanceId?: string): boolean {
		if (!canPlace(block, origin)) return false;

		const id = instanceId ?? `${block.id}-${String(++instanceCounter)}`;
		const placedCells: PlacedBlock["cells"] = [];

		for (const bc of block.cells) {
			const r = origin.row + bc.row;
			const c = origin.col + bc.col;
			pegs[r][c].blockId = id;
			pegs[r][c].color = bc.color;
			placedCells.push({ row: r, col: c, color: bc.color });
		}

		const definitionSnapshot: BlockDefinitionSnapshot = {
			id: block.id,
			name: block.name,
			cells: block.cells.map((c) => ({ ...c })),
		};
		const newBlock: PlacedBlock = {
			instanceId: id,
			definitionId: block.id,
			name: block.name,
			definitionSnapshot,
			origin: { ...origin },
			cells: placedCells,
		};
		placedBlocks = [...placedBlocks, newBlock];
		touch();
		return true;
	}

	function removeBlock(instanceId: string): void {
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				if (pegs[r][c].blockId === instanceId) {
					pegs[r][c].blockId = null;
					pegs[r][c].color = null;
				}
			}
		}
		placedBlocks = placedBlocks.filter((b) => b.instanceId !== instanceId);
		touch();
	}

	function addRow(): boolean {
		if (rows >= MAX_ROWS) return false;
		const newRow: PegState[] = Array.from({ length: cols }, (_, col) => ({
			cell: { row: rows, col },
			blockId: null,
			color: null,
		}));
		pegs.push(newRow);
		rows += 1;
		touch();
		return true;
	}

	function addCol(): boolean {
		if (cols >= MAX_COLS) return false;
		const newCols = cols + 1;
		// Defer to next frame so layout and paint run together (avoids width-change flicker)
		requestAnimationFrame(() => {
			cols = newCols;
			pegs = makePegGrid(rows, cols, placedBlocks);
			touch();
		});
		return true;
	}

	function rename(newName: string) {
		name = newName.trim() || "Untitled";
		touch();
	}

	function setHoveredPeg(cell: Cell | null) {
		hoveredPeg = cell;
	}

	function loadFrom(data: BoardData) {
		id = data.id;
		name = data.name;
		rows = data.rows;
		cols = data.cols;
		// Normalize legacy placed blocks (may lack name / definitionSnapshot)
		placedBlocks = data.placedBlocks.map((b) => ({
			...b,
			name: b.name ?? b.definitionId,
			definitionSnapshot: b.definitionSnapshot ?? undefined,
		}));
		pegs = makePegGrid(data.rows, data.cols, placedBlocks);
		createdAt = data.createdAt;
		updatedAt = data.updatedAt;
		hoveredPeg = null;
	}

	function toData(): BoardData {
		return {
			id,
			name,
			rows,
			cols,
			placedBlocks: placedBlocks.map((b) => ({
				instanceId: b.instanceId,
				definitionId: b.definitionId,
				name: b.name,
				definitionSnapshot: b.definitionSnapshot,
				origin: { ...b.origin },
				cells: b.cells.map((c) => ({ ...c })),
			})),
			createdAt,
			updatedAt,
		};
	}

	function tidy() {
		let maxRow = 0;
		let maxCol = 0;

		for (const block of placedBlocks) {
			for (const c of block.cells) {
				if (c.row > maxRow) maxRow = c.row;
				if (c.col > maxCol) maxCol = c.col;
			}
		}

		const minRows = placedBlocks.length > 0 ? maxRow + 1 : 1;
		const minCols = placedBlocks.length > 0 ? maxCol + 1 : 1;

		if (minRows >= rows && minCols >= cols) return;

		rows = minRows;
		cols = minCols;
		pegs = makePegGrid(rows, cols, placedBlocks);
		touch();
	}

	function reset() {
		pegs = makePegGrid(rows, cols);
		placedBlocks.length = 0;
		touch();
	}

	return {
		get id() {
			return id;
		},
		get name() {
			return name;
		},
		get rows() {
			return rows;
		},
		get cols() {
			return cols;
		},
		get pegs() {
			return pegs;
		},
		get placedBlocks() {
			return placedBlocks;
		},
		get hoveredPeg() {
			return hoveredPeg;
		},
		get createdAt() {
			return createdAt;
		},
		get updatedAt() {
			return updatedAt;
		},
		get version() {
			return version;
		},
		get canAddRow() {
			return rows < MAX_ROWS;
		},
		get canAddCol() {
			return cols < MAX_COLS;
		},
		getPeg,
		isOccupied,
		canPlace,
		placeBlock,
		removeBlock,
		addRow,
		addCol,
		tidy,
		rename,
		setHoveredPeg,
		loadFrom,
		toData,
		reset,
	};
}

export const board = createBoard();
