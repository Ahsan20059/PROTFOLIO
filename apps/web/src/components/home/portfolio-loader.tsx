import { useEffect, useRef, useState } from 'react';
import { media, stickerArtwork } from './portfolio-motion';

const minimum = 1800;
const deadline = 3200;
const exitDuration = 450;
const frameDuration = 1000 / 12;

const random = (low: number, high: number) => low + Math.random() * (high - low);

type StickerFrame = {
	front: HTMLImageElement;
	back: HTMLCanvasElement;
	x: number;
	y: number;
	angle: number;
	fold: number;
	size: number;
	start: number;
	duration: number;
};

function StickerPile() {
	const canvas = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const sheet = canvas.current;
		const ctx = sheet?.getContext('2d');
		if (!sheet || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const inline = Object.values(stickerArtwork).map(svg => {
			const raster = svg.replace(/^<svg viewBox="([^ ]+) ([^ ]+) ([^ ]+) ([^"]+)"/,
				'<svg width="$3" height="$4" viewBox="$1 $2 $3 $4"');
			return 'data:image/svg+xml,' + encodeURIComponent(raster.replaceAll('var(--powder-blue)', '#cae5f0'));
		});
		const local = ['about/sticker-pill.svg', 'about/sticker-para.svg', 'about/work-ring.svg'].map(media);
		const sources = [...inline, ...local];
		for (let i = sources.length - 1; i > 0; i--) {
			const j = Math.floor(random(0, i + 1));
			[sources[i], sources[j]] = [sources[j], sources[i]];
		}

		let width = 0;
		let height = 0;
		let animation = 0;
		let previousTick = -1;
		let nextSticker = 0;
		let running = true;
		const started = performance.now();
		const pile: StickerFrame[] = [];

		function resize() {
			if (!sheet || !ctx) return;
			width = sheet.clientWidth;
			height = sheet.clientHeight;
			const pixelRatio = Math.min(devicePixelRatio, 3);
			sheet.width = Math.round(width * pixelRatio);
			sheet.height = Math.round(height * pixelRatio);
			ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
			previousTick = -1;
		}

		for (const src of sources) {
			const front = new Image();
			front.src = src;
			void front.decode().then(() => {
				if (!running) return;
				const back = document.createElement('canvas');
				back.width = front.naturalWidth;
				back.height = front.naturalHeight;
				const reverse = back.getContext('2d');
				if (!reverse) return;
				reverse.drawImage(front, 0, 0);
				reverse.globalCompositeOperation = 'source-in';
				const shade = reverse.createLinearGradient(0, 0, back.width, 0);
				shade.addColorStop(0, '#d3d0c8');
				shade.addColorStop(.42, '#fffefa');
				shade.addColorStop(1, '#e5e1d9');
				reverse.fillStyle = shade;
				reverse.fillRect(0, 0, back.width, back.height);
				const start = Math.max(nextSticker, performance.now() - started);
				pile.push({
					front, back, start, duration: Math.round(random(4, 6)) * frameDuration,
					x: random(-85, 85), y: random(-60, 60), angle: random(-.45, .45),
					fold: random(.3, .55), size: random(150, 182),
				});
				nextSticker = start + Math.round(random(5, 8)) * frameDuration;
			}).catch(() => {});
		}

		function draw(time: number) {
			if (!ctx) return;
			const elapsed = time - started;
			const tick = Math.floor(elapsed / frameDuration);
			if (tick !== previousTick) {
				previousTick = tick;
				ctx.clearRect(0, 0, width, height);
				const scale = Math.max(Math.min(width, height) / 800, .6);
				for (const sticker of pile) {
					const progress = Math.min(1, (tick * frameDuration - sticker.start) / sticker.duration);
					if (progress < 0) break;
					const ratio = sticker.front.naturalWidth / sticker.front.naturalHeight;
					const w = Math.sqrt(ratio) * sticker.size * scale;
					const h = w / ratio;
					ctx.save();
					ctx.translate(width / 2 + sticker.x * scale, height / 2 + sticker.y * scale);
					ctx.rotate(sticker.angle);
					if (progress === 1) ctx.drawImage(sticker.front, -w / 2, -h / 2, w, h);
					else drawCurl(ctx, sticker, w, h, progress);
					ctx.restore();
				}
			}
			animation = requestAnimationFrame(draw);
		}

		resize();
		window.addEventListener('resize', resize);
		animation = requestAnimationFrame(draw);
		return () => {
			running = false;
			window.removeEventListener('resize', resize);
			cancelAnimationFrame(animation);
		};
	}, []);

	return <canvas className="portfolio-pile" ref={canvas} />;
}

function drawCurl(ctx: CanvasRenderingContext2D, sticker: StickerFrame, width: number, height: number, progress: number) {
	const { front, back } = sticker;
	const ease = 1 - (1 - progress) ** 1.5;
	const unfurled = sticker.fold + (1 - sticker.fold) * ease;
	const edge = unfurled * width;
	ctx.drawImage(front, 0, 0, front.naturalWidth * unfurled, front.naturalHeight, -width / 2, -height / 2, edge, height);
	const step = Math.max(1, width / 70);
	const radius = width * (.09 - .035 * ease);
	for (let x = edge; x < width; x += step) {
		const band = Math.min(step, width - x);
		const angle = (x - edge) / radius;
		const along = Math.min(angle, Math.PI);
		const destination = edge + Math.sin(along) * radius - Math.max(0, angle - Math.PI) * radius;
		const pixels = front.naturalWidth / width;
		const side = angle > Math.PI / 2 ? back : front;
		ctx.drawImage(side, x * pixels, 0, band * pixels, front.naturalHeight,
			destination - width / 2, -height / 2, Math.max(1.1, band * Math.abs(Math.cos(along))), height);
	}
}

export function PortfolioLoader() {
	const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading');

	useEffect(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const content = document.getElementById('root');
		const animationStarted = performance.now();
		let exitTimer: number | undefined;
		const fallback = motion.matches ? undefined : window.setTimeout(reveal, deadline);
		let revealTimer: number | undefined;
		let active = true;

		function finish() {
			if (!active) return;
			active = false;
			clearTimeout(exitTimer);
			clearTimeout(fallback);
			clearTimeout(revealTimer);
			if (content) content.inert = false;
			setPhase('done');
			document.dispatchEvent(new Event('portfolio:entrance-complete'));
		}

		function reveal() {
			if (!active || exitTimer !== undefined) return;
			if (motion.matches) { finish(); return; }
			setPhase('exiting');
			document.dispatchEvent(new Event('portfolio:entrance-start'));
			exitTimer = window.setTimeout(finish, exitDuration);
		}

		function updateMotion() {
			if (motion.matches) finish();
		}
		if (motion.matches) {
			finish();
			return;
		}
		if (content) content.inert = true;
		motion.addEventListener('change', updateMotion);
		const essential = document.querySelectorAll<HTMLImageElement>(
			'.portfolio :is(.sheet-print, .portrait-frame, .slide-frames img:not([hidden]), .horse-frames img:not([hidden]), .stamp-paper)',
		);
		void Promise.allSettled([document.fonts.ready, ...Array.from(essential, image => image.decode())]).then(() => {
			if (active && exitTimer === undefined) {
				const elapsed = performance.now() - animationStarted;
				revealTimer = window.setTimeout(reveal, Math.max(0, minimum - elapsed));
			}
		});
		return () => {
			active = false;
			clearTimeout(exitTimer);
			clearTimeout(fallback);
			clearTimeout(revealTimer);
			motion.removeEventListener('change', updateMotion);
			if (content) content.inert = false;
		};
	}, []);

	if (phase === 'done') return null;
	return <div className="portfolio-loader" aria-hidden="true" data-exiting={phase === 'exiting' || undefined}>
		<StickerPile />
	</div>;
}
