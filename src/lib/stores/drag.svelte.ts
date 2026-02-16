import type { BlockDefinition, Cell } from "$lib/types.js";

export interface DragMove {
	instanceId: string;
	origin: Cell;
}

function createDragStore() {
	let active: BlockDefinition | null = $state(null);
	let cursorX = $state(0);
	let cursorY = $state(0);
	let boardTarget: Cell | null = $state(null);
	let moveContext: DragMove | null = $state(null);

	function start(block: BlockDefinition, x: number, y: number, context?: DragMove) {
		active = block;
		cursorX = x;
		cursorY = y;
		boardTarget = null;
		moveContext = context ?? null;
	}

	function move(x: number, y: number) {
		cursorX = x;
		cursorY = y;
	}

	function setBoardTarget(cell: Cell | null) {
		boardTarget = cell;
	}

	function end() {
		const result = { block: active, target: boardTarget, move: moveContext };
		active = null;
		boardTarget = null;
		moveContext = null;
		return result;
	}

	function cancel() {
		active = null;
		boardTarget = null;
		moveContext = null;
	}

	return {
		get active() {
			return active;
		},
		get cursorX() {
			return cursorX;
		},
		get cursorY() {
			return cursorY;
		},
		get boardTarget() {
			return boardTarget;
		},
		get moveContext() {
			return moveContext;
		},
		get isDragging() {
			return active !== null;
		},
		start,
		move,
		setBoardTarget,
		end,
		cancel,
	};
}

export const drag = createDragStore();
