import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CornerPeelArtwork } from './paper-fold';
import sound from './stickers/sound.svg?raw';
import heads from './stickers/heads.svg?raw';
import flag from './stickers/flag.svg?raw';
import ring from './stickers/pixel-ring.svg?raw';
import arrows from './stickers/arrows.svg?raw';
import burst from './stickers/burst.svg?raw';
import globe from './stickers/globe.svg?raw';

export const media = (name: string) => `/portfolio-assets/${name}`;
export const profilePhoto = media('profile-portrait.png');
export const stickerArtwork = { sound, heads, flag, ring, arrows, burst, globe };
const printAngles = [-4, 3, -2, 5, -3, 2, -5, 4];
const printOrder = [0, 1, 3, 4, 5, 6, 7, 2];
const reactionHz = 12;

// These vectors are the fixed, locally supplied artwork. The animated groups
// need to stay in the document so CSS can address their individual paths.
export function Sticker({ name, className }: { name: keyof typeof stickerArtwork; className?: string }) {
	return <span aria-hidden="true" data-sticker={name} className={className} dangerouslySetInnerHTML={{ __html: stickerArtwork[name] }} />;
}

export function Brush({ className = 'ink-brush' }: { className?: string }) {
	return <img className={className} src={media('brush-underline.webp')} alt="" aria-hidden="true" />;
}

export function InkHeading({ text, tag = 'h1' }: { text: string; tag?: 'h1' | 'h2' }) {
	const Heading = tag;
	return <Heading className="ink-underline"><span>{text}<Brush /></span></Heading>;
}

function Images({ names, current, className }: { names: string[]; current: number; className: string }) {
	return <span className={className}>
		{names.map((name, index) => <img src={name} key={name} alt="" decoding="async" hidden={index !== current} />)}
	</span>;
}

const prints = Array.from({ length: 8 }, (_, index) => media(`print-${index + 1}.webp`));
const slides = [profilePhoto, ...Array.from({ length: 4 }, (_, index) => media(`slide-${index + 1}.webp`))];
const gallops = Array.from({ length: 16 }, (_, index) => media(`gallop-${String(index + 1).padStart(2, '0')}.webp`));

function meridianPath(phase: number) {
	if (Math.abs(phase) >= 60) return '';
	const center = 13.0708;
	const north = 0.5676;
	const south = 20.5476;
	if (phase === 0) return `M${center} ${north} V${south}`;
	const distance = 12.5 * Math.abs(Math.sin(phase * Math.PI / 180));
	const radius = (9.99 ** 2 + distance ** 2) / (2 * distance);
	return `M${center} ${north} A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 ${Number(phase > 0)} ${center} ${south}`;
}

export function AnimatedPortfolioIcon() {
	useEffect(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		const icon = document.createElement('link');
		icon.rel = 'icon';
		icon.type = 'image/svg+xml';
		const images = Array.from({ length: 5 }, (_, frame) => {
			const meridians = Array.from({ length: 7 }, (_, index) =>
				`<path d="${meridianPath(frame * 6 + (index - 3) * 30)}"/>`).join('');
			const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -8 36 36"><ellipse cx="13.07" cy="10.56" rx="17.5" ry="14" fill="#ffd6ec" stroke="black"/><g fill="none" stroke="black" stroke-width="1.1"><ellipse cx="13.07" cy="10.56" rx="12.5" ry="9.99"/><path d="M.57 10.56H25.57 M3.13 4.5Q13.07 8.2 23 4.5 M3.13 16.62Q13.07 12.92 23 16.62"/>${meridians}</g></svg>`;
			return 'data:image/svg+xml,' + encodeURIComponent(svg);
		});
		let counter = 0;
		let timer: number | null = null;
		function stop() {
			if (timer !== null) window.clearInterval(timer);
			timer = null;
		}
		function update() {
			stop();
			if (motion.matches) {
				icon.remove();
				return;
			}
			icon.href = images[counter];
			document.head.append(icon);
			if (document.hidden) return;
			timer = window.setInterval(() => {
				counter = (counter + 1) % images.length;
				icon.href = images[counter];
			}, 1000 / reactionHz);
		}
		update();
		motion.addEventListener('change', update);
		document.addEventListener('visibilitychange', update);
		return () => {
			stop();
			icon.remove();
			motion.removeEventListener('change', update);
			document.removeEventListener('visibilitychange', update);
		};
	}, []);
	return null;
}

function Globe({ tick }: { tick: number }) {
	const marker = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		const root = marker.current;
		if (!root || tick < 0) return;
		const meridians = root.querySelectorAll('.meridian');
		meridians.forEach((path, index) => {
			path.setAttribute('d', meridianPath((tick % 5) * 6 + (index - 3) * 30));
		});
	}, [tick]);
	return <span className="sticker globe" ref={marker}><Sticker name="globe" /></span>;
}

const outlinePairs = [[2, 3], [5, 6], [8, 9], [11, 12], [14, 15], [17, 18], [20, 21], [25, 26], [28, 29]];
const spokePairs = [[0, 29, 30], [2, 3], [5, 6], [8, 9], [11, 12], [14, 15], [17, 18], [23, 24], [26, 27], [20, 21]];
const flicker = [1, .65, .4, .75, 1.12, .55, .9, .7];
const phaseOffsets = [0, 3, 6, 1, 4, 7, 2, 5, 3, 6];

function Burst({ tick }: { tick: number }) {
	const marker = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		const root = marker.current;
		if (!root || tick < 0) return;
		const phase = Math.floor(tick / 2) % flicker.length;
		function draw(source: string, target: string, groups: number[][], hub: number) {
			const original = root?.querySelector(source)?.getAttribute('d')?.match(/-?\d+(?:\.\d+)?/g)?.map(Number);
			const path = root?.querySelector(target);
			if (!original || !path) return;
			const points = Array.from({ length: original.length / 2 }, (_, index) => [original[index * 2], original[index * 2 + 1]]);
			for (const [ray, pair] of groups.entries()) {
				const factor = flicker[(phase + phaseOffsets[ray]) % flicker.length];
				for (const index of pair) {
					const x = points[index][0] - 46.8;
					const y = points[index][1] - 51;
					const length = Math.hypot(x, y);
					const adjusted = hub + (length - hub) * factor;
					points[index] = [46.8 + x * adjusted / length, 51 + y * adjusted / length];
				}
			}
			path.setAttribute('d', 'M' + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z');
		}
		draw('.burst path', '.live-burst', outlinePairs, 22);
		draw('.spokes path', '.live-spokes', spokePairs, 6);
	}, [tick]);
	return <span className="sticker star" ref={marker} data-live={tick >= 0 || undefined}><Sticker name="burst" /></span>;
}

export function FolderDecorations({ id, tick }: { id: string; tick: number }) {
	const running = tick >= 0;
	switch (id) {
		case 'work': {
			const frame = running ? printOrder[Math.floor(tick / 4) % prints.length] : 2;
			const slipped = running && tick % 4 === 0;
			return <>
				<Burst tick={tick} />
				<Globe tick={tick} />
				<span className="sticker process">
					<img src={media('process-sheet.webp')} alt="" className="sheet-print" />
					<span className="print-slot" style={{ rotate: `${printAngles[frame] - (slipped ? 4 : 0)}deg`, translate: `0 ${slipped ? 4 : 0}%` }}>
						<Images names={prints} current={frame} className="print-frames" />
					</span>
					<img src={media('paperclip.webp')} alt="" className="process-clip" />
				</span>
			</>;
		}
		case 'archive': {
			const phase = running ? Math.floor(tick / 2) % 6 : null;
			const peelSteps = [0, 5, 10, 15, 11, 16, 12, 15, 9, 4, 0];
			const peel = running ? (peelSteps[Math.floor((tick % 28) / 2)] ?? 0) : 0;
			return <>
				<span className="sticker receipt">
					<CornerPeelArtwork src={media('label-rationale.webp')} width={107.44} height={57.065}
						pull={{ x: -peel / 61, y: peel / 98 }} />
				</span>
				<span className="sticker recycle" data-arrow-phase={phase ?? undefined}><Sticker name="arrows" /></span>
			</>;
		}
		case 'about': {
			const flash = running && tick % 4 === 0;
			const slide = running ? (Math.floor(tick / 4) + Number(!flash)) % slides.length : 0;
			return <>
				<span className="sticker portrait">
					<Images names={slides} current={slide} className="slide-frames" />
					<span className="slide-flash" style={{ opacity: flash ? 0.55 : 0 }} />
					<img className="portrait-frame" src={media('slide-frame.webp')} alt="" />
					<img className="portrait-tape" src={media('tape.webp')} alt="" />
				</span>
				<span className="sticker horse">
					<img className="horse-paper" src={media('geometry-star-fill.svg')} alt="" />
					<img className="horse-paper" src={media('geometry-star-stroke.svg')} alt="" />
					<img className="horse-word" src={media('geometry-word.svg')} alt="" />
					<Images names={gallops} current={running ? tick % gallops.length : 0} className="horse-frames" />
				</span>
			</>;
		}
		case 'contact':
			return <>
				<Sticker name="heads" className="sticker heads" />
				<span className="sticker stamps">
					<span className="stamp-face stamp-calendar">
						<img className="stamp-paper" src={media('stamp-perforated.svg')} alt="" />
						<Sticker name="ring" className="stamp-ring" />
						<img src={media('stamp-text-weekend.svg')} className="stamp-weekend" alt="" />
						<img src={media('stamp-text-weekday.svg')} className="stamp-weekday" alt="" />
						<img src={media('stamp-flag.svg')} className="stamp-tiny-flag" alt="" />
						<img src={media('stamp-text-184.svg')} className="stamp-edition" alt="" />
						<img src={media('stamp-text-2026.svg')} className="stamp-year" alt="" />
					</span>
					<span className="stamp-face stamp-bauhaus">
						<img className="stamp-paper" src={media('stamp-perforated.svg')} alt="" />
						<img src={media('stamp-text-b.svg')} className="stamp-title" alt="" />
						<img src={media('stamp-text-a.svg')} className="stamp-subtitle" alt="" />
						<Sticker name="flag" className="stamp-flag" />
					</span>
				</span>
			</>;
	}
}

export function useFolderMotion() {
	const [active, setActive] = useState<number | null>(null);
	const [tick, setTick] = useState(0);
	const [touch, setTouch] = useState(false);
	const [reduced, setReduced] = useState(false);

	useEffect(() => {
		const pointer = window.matchMedia('(hover: none), (pointer: coarse)');
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => {
			setTouch(pointer.matches);
			setReduced(motion.matches);
			setActive(null);
		};
		update();
		pointer.addEventListener('change', update);
		motion.addEventListener('change', update);
		return () => {
			pointer.removeEventListener('change', update);
			motion.removeEventListener('change', update);
		};
	}, []);

	useEffect(() => {
		if (!touch || reduced) return;
		let timer: number;
		let index = 0;
		let mounted = true;
		function show() {
			if (!mounted) return;
			setTick(0);
			setActive(index);
			timer = window.setTimeout(() => {
				setActive(null);
				index = (index + 1) % 4;
				timer = window.setTimeout(show, 1400);
			}, 2600);
		}
		function queue() {
			clearTimeout(timer);
			timer = window.setTimeout(show, 600);
		}
		timer = window.setTimeout(show, 1800);
		document.addEventListener('portfolio:entrance-complete', queue, { once: true });
		return () => {
			mounted = false;
			clearTimeout(timer);
			document.removeEventListener('portfolio:entrance-complete', queue);
		};
	}, [touch, reduced]);

	useEffect(() => {
		if (active === null || reduced) return;
		let start: number | undefined;
		let previous = -1;
		let frame = 0;
		const draw = (now: number) => {
			start ??= now;
			const next = Math.floor((now - start) * reactionHz / 1000);
			if (next !== previous) {
				previous = next;
				setTick(next);
			}
			frame = requestAnimationFrame(draw);
		};
		frame = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(frame);
	}, [active, reduced]);

	return {
		active, tick: reduced ? -1 : tick,
		enter(index: number) {
			if (touch) return;
			setTick(0);
			setActive(index);
		},
		leave(index: number) {
			if (!touch) setActive(current => current === index ? null : current);
		},
	};
}

const sectionUrl = /^\/(work|archive|about|contact)\/?$/;

export function markPortfolioNavigation(event: React.MouseEvent<HTMLAnchorElement>, destination: string) {
	if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	const type = sectionUrl.test(location.pathname) && sectionUrl.test(destination)
		? 'tabs' : location.pathname === '/' || destination === '/' ? 'folder' : 'detail';
	// The snapshot is captured by the router immediately after the click.
	document.documentElement.dataset.portfolioSwap = type;
}

const glyphs = '#$%&*+=?@<>/!ABCDEFGHJKLMNOPQRSTUVWXYZ0123456789';

function ScrambleLetter({ letter }: { letter: string }) {
	const [shown, setShown] = useState(letter);
	const timer = useRef<number | null>(null);
	function stop() {
		if (timer.current !== null) window.clearInterval(timer.current);
		timer.current = null;
	}
	useEffect(() => stop, []);
	return <span aria-hidden="true" className="scramble-letter" onPointerEnter={event => {
		if (event.pointerType === 'touch' || letter === ' ' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		stop();
		let changes = 0;
		timer.current = window.setInterval(() => {
			if (++changes === 7) {
				stop();
				setShown(letter);
			} else {
				setShown(glyphs[Math.floor(Math.random() * glyphs.length)]);
			}
		}, 45);
	}}>{shown}</span>;
}

export function Scramble({ text, label }: { text: string; label: string }) {
	return <span className="scramble-label"><span className="sr-only">{label}</span>
		{Array.from(text, (letter, index) => <ScrambleLetter letter={letter} key={index} />)}</span>;
}

export function Typewriter({ lines, compactLines }: { lines: readonly string[]; compactLines: readonly string[] }) {
	const [ready, setReady] = useState(false);
	const [position, setPosition] = useState(0);
	const [showCaret, setShowCaret] = useState(false);

	useEffect(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		let dispose = () => {};
		function start() {
			dispose();
			if (motion.matches) {
				setReady(false);
				return;
			}
			const characters = lines.join(' ');
			let index = 0;
			let timer: number;
			function type() {
				setPosition(++index);
				if (index < characters.length) {
					timer = window.setTimeout(type, characters[index - 1] === ' ' ? 20 : 38);
				} else {
					timer = window.setTimeout(() => setShowCaret(false), 1600);
				}
			}
			function begin() {
				document.removeEventListener('portfolio:entrance-start', begin);
				document.removeEventListener('portfolio:entrance-complete', begin);
				if (motion.matches) return;
				setReady(true);
				setPosition(0);
				setShowCaret(true);
				timer = window.setTimeout(type, 450);
			}
			if (document.querySelector('.portfolio-loader')) {
				document.addEventListener('portfolio:entrance-start', begin, { once: true });
				document.addEventListener('portfolio:entrance-complete', begin, { once: true });
			} else begin();
			dispose = () => {
				clearTimeout(timer);
				document.removeEventListener('portfolio:entrance-start', begin);
				document.removeEventListener('portfolio:entrance-complete', begin);
			};
		}
		start();
		motion.addEventListener('change', start);
		return () => {
			dispose();
			motion.removeEventListener('change', start);
		};
	}, [lines]);

	function renderLines(rows: readonly string[]) {
		let offset = 0;
		return rows.map((line, row) => {
			const count = ready ? Math.min(line.length, Math.max(0, position - offset)) : line.length;
			const cursor = ready && showCaret && position >= offset &&
				(row === rows.length - 1 || position <= offset + line.length);
			offset += line.length + 1;
			return <span className="header-type-row" key={line}>
				<span className="header-type-sizing">{line}</span>
				<span className="header-type-ink">{line.slice(0, count)}{cursor && <i />}</span>
			</span>;
		});
	}
	return <span className="header-typewriter">
		<span className="sr-only">{lines.join(' ')}</span>
		<span className="header-type-wide" aria-hidden="true">{renderLines(lines)}</span>
		<span className="header-type-compact" aria-hidden="true">{renderLines(compactLines)}</span>
	</span>;
}
