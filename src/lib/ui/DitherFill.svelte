<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';

	type Props = {
		/** How much is filled, from 0 to 1. */
		part: number;
		/** The dots twinkle while this is true. */
		running: boolean;
	};

	let { part, running }: Props = $props();

	const CELL = 6;
	const DOT = 3;
	/** How many columns the front edge takes to go from empty to full. */
	const EDGE = 10;
	/** Which dots of each 4 by 4 square come first, so the edge breaks up evenly. */
	const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

	let canvas: HTMLCanvasElement;
	let width = $state(0);
	let height = $state(0);
	let shown = 0;
	/** Its own pattern, so rows under each other don't match. */
	const seed = Math.random() * 100;

	/** The same number from 0 to 1 every time for one dot. */
	const chance = (x: number, y: number) => {
		const wave = Math.sin((x + seed) * 127.1 + y * 311.7) * 43758.5453;
		return wave - Math.floor(wave);
	};

	function draw(time: number) {
		const context = canvas.getContext('2d')!;
		const sharp = devicePixelRatio;
		const [wide, high] = [Math.round(width * sharp), Math.round(height * sharp)];
		if (canvas.width !== wide || canvas.height !== high) {
			canvas.width = wide;
			canvas.height = high;
		}
		context.setTransform(sharp, 0, 0, sharp, 0, 0);
		context.clearRect(0, 0, width, height);
		const style = getComputedStyle(canvas);
		const colors = [style.color, style.outlineColor, style.textDecorationColor];
		const columns = Math.ceil(width / CELL);
		const rows = Math.ceil(height / CELL);
		const front = shown * (columns + EDGE);
		// Whole cells, with what is left over shared by both sides.
		const [left, top] = [(width - columns * CELL) / 2, (height - rows * CELL) / 2].map(
			(space) => space + (CELL - DOT) / 2
		);
		for (let x = 0; x < columns && x < front; x++) {
			for (let y = 0; y < rows; y++) {
				if (x + (ORDER[(y % 4) * 4 + (x % 4)] / 16) * EDGE >= front) continue;
				const luck = chance(x, y);
				const glow = (Math.sin(time / (260 + luck * 340) + luck * 40) + 1) / 2;
				// Brightest at the front, quiet behind the words.
				const near = Math.max(0, 1 - (front - EDGE - x) / 8);
				context.globalAlpha = 0.14 + glow * 0.26 + Math.min(1, near) * 0.2;
				context.fillStyle = colors[Math.floor(chance(y + 7, x + 3) * 3)];
				context.fillRect(left + x * CELL, top + y * CELL, DOT, DOT);
			}
		}
	}

	$effect(() => {
		if (!width || !height) return;
		if (prefersReducedMotion.current) {
			shown = part;
			draw(0);
			return;
		}
		let last = 0;
		let frame = requestAnimationFrame(function step(time) {
			// 30 times a second is plenty for dots.
			if (time - last > 32) {
				last = time;
				shown += (part - shown) * 0.2;
				if (Math.abs(part - shown) < 0.004) shown = part;
				draw(time);
			}
			if (running || shown !== part) frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<div bind:clientWidth={width} bind:clientHeight={height} aria-hidden="true">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	div {
		position: absolute;
		inset: 0;
	}

	/* The accent and its two neighbors on the color wheel. The canvas reads them from here. */
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		--dots: light-dark(
			var(--kit-accent-edge),
			oklch(from var(--kit-accent-edge) 0.8 c h)
		);

		color: var(--dots);
		outline-color: oklch(from var(--dots) l c calc(h + 75));
		text-decoration-color: oklch(from var(--dots) l c calc(h - 75));
	}

	:global([dir='rtl']) canvas {
		scale: -1 1;
	}
</style>
