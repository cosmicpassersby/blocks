<script lang="ts" module>
	let idCounter = 0;
</script>

<script lang="ts">
	import type { BlockDefinition } from "$lib/types.js";

	let {
		block,
		cellSize = 48,
		gap = 4,
		scale = 1,
		class: className = "",
	}: {
		block: BlockDefinition;
		cellSize?: number;
		gap?: number;
		scale?: number;
		class?: string;
	} = $props();

	idCounter += 1;
	const uid = idCounter;

	let leftColor = $derived(block.cells[0]?.color ?? "#d4c5a9");
	let rightColor = $derived(block.cells[1]?.color ?? "#d4c5a9");

	let w = $derived((2 * cellSize + gap) * scale);
	let h = $derived(cellSize * scale);

	let rx = $derived(Math.min(h * 0.42, 20 * scale));

	let holeR = $derived(h * 0.2);
	let holeLx = $derived((cellSize / 2) * scale);
	let holeRx = $derived((cellSize + gap + cellSize / 2) * scale);
	let holeCy = $derived(h / 2);

	let shadowR = $derived(holeR + 1.5 * scale);

	let mid = $derived(w / 2);
</script>

<div class="block-piece {className}" role="img" aria-label="{block.name} block">
	<svg viewBox="0 0 {w} {h}" width={w} height={h} xmlns="http://www.w3.org/2000/svg">
		<defs>
			<mask id="bm-{uid}">
				<rect fill="white" width={w} height={h} {rx} ry={rx} />
				<circle fill="black" cx={holeLx} cy={holeCy} r={holeR} />
				<circle fill="black" cx={holeRx} cy={holeCy} r={holeR} />
			</mask>
			<linearGradient id="sh-{uid}" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="rgba(255,255,255,0.25)" />
				<stop offset="100%" stop-color="rgba(255,255,255,0)" />
			</linearGradient>
		</defs>

		<g mask="url(#bm-{uid})">
			<!-- Split body -->
			<rect x="0" y="0" width={mid} height={h} fill={leftColor} />
			<rect x={mid} y="0" width={mid} height={h} fill={rightColor} />

			<!-- Divider -->
			<line
				x1={mid}
				y1={rx * 0.4}
				x2={mid}
				y2={h - rx * 0.4}
				stroke="rgba(0,0,0,0.07)"
				stroke-width={1 * scale}
			/>

			<!-- Hole inner-shadow rings (masked, so only body-side visible) -->
			<circle
				cx={holeLx}
				cy={holeCy}
				r={shadowR}
				fill="none"
				stroke="rgba(0,0,0,0.13)"
				stroke-width={2.5 * scale}
			/>
			<circle
				cx={holeRx}
				cy={holeCy}
				r={shadowR}
				fill="none"
				stroke="rgba(0,0,0,0.13)"
				stroke-width={2.5 * scale}
			/>

			<!-- Top highlight -->
			<rect
				x={rx * 0.5}
				y={1 * scale}
				width={w - rx}
				height={h * 0.38}
				rx={rx * 0.4}
				fill="url(#sh-{uid})"
			/>

			<!-- Bottom edge darkening -->
			<rect x="0" y={h * 0.75} width={w} height={h * 0.25} fill="rgba(0,0,0,0.04)" />
		</g>

		<!-- Outer border -->
		<rect
			x={0.5 * scale}
			y={0.5 * scale}
			width={w - 1 * scale}
			height={h - 1 * scale}
			{rx}
			ry={rx}
			fill="none"
			stroke="rgba(0,0,0,0.12)"
			stroke-width={1 * scale}
		/>
	</svg>
</div>

<style>
	.block-piece {
		display: inline-flex;
		flex-shrink: 0;
		line-height: 0;
	}
</style>
