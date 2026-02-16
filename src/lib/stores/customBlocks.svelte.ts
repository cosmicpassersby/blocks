import { BLOCK_DEFINITIONS } from "$lib/blocks.js";
import {
	getAllCustomBlocks,
	saveCustomBlock,
	deleteCustomBlock as idbDeleteCustomBlock,
} from "$lib/idb.js";
import { PEG_BEIGE, type BlockDefinition } from "$lib/types.js";

function createCustomBlocksStore() {
	let customBlocks: BlockDefinition[] = $state([]);
	let ready = $state(false);

	const allBlockDefinitions = $derived([...BLOCK_DEFINITIONS, ...customBlocks]);

	async function init() {
		customBlocks = await getAllCustomBlocks();
		ready = true;
	}

	function add(name: string, color: string): BlockDefinition {
		const id = `custom-${crypto.randomUUID()}`;
		const block: BlockDefinition = {
			id,
			name: name.trim() || "Custom",
			cells: [
				{ row: 0, col: 0, color },
				{ row: 0, col: 1, color: PEG_BEIGE },
			],
		};
		customBlocks = [...customBlocks, block];
		saveCustomBlock(block);
		return block;
	}

	async function remove(id: string) {
		if (!id.startsWith("custom-")) return;
		customBlocks = customBlocks.filter((b) => b.id !== id);
		await idbDeleteCustomBlock(id);
	}

	function update(updated: BlockDefinition) {
		const idx = customBlocks.findIndex((b) => b.id === updated.id);
		if (idx === -1) return;
		customBlocks = customBlocks.slice(0);
		customBlocks[idx] = updated;
		saveCustomBlock(updated);
	}

	function getById(id: string): BlockDefinition | undefined {
		return allBlockDefinitions.find((b) => b.id === id);
	}

	return {
		get customBlocks() {
			return customBlocks;
		},
		get allBlockDefinitions() {
			return allBlockDefinitions;
		},
		get ready() {
			return ready;
		},
		init,
		add,
		remove,
		update,
		getById,
	};
}

export const customBlocksStore = createCustomBlocksStore();
