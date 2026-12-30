import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

type Point = { x: number; y: number };
type Corner = 'tl' | 'tr' | 'br' | 'bl';
type Creases = Partial<Record<Corner, Point>>;
const corners: Corner[] = ['tl', 'tr', 'br', 'bl'];
const names = { tl: 'top-left', tr: 'top-right', br: 'bottom-right', bl: 'bottom-left' };
const anchors: Record<Corner, Point> = {
	tl: { x: 0, y: 0 }, tr: { x: 1, y: 0 }, br: { x: 1, y: 1 }, bl: { x: 0, y: 1 },
};

function clipPolygon(points: Point[], distance: (p: Point) => number, sign: number) {
	return points.flatMap((point, index) => {
		const next = points[(index + 1) % points.length];
		const from = distance(point) * sign;
		const to = distance(next) * sign;
		const output: Point[] = from >= 0 ? [point] : [];
		if ((from >= 0) !== (to >= 0)) {
			const fraction = from / (from - to);
			output.push({ x: point.x + (next.x - point.x) * fraction, y: point.y + (next.y - point.y) * fraction });
		}
		return output;
	});
}

function renderLayers(width: number, height: number, creases: Creases) {
	const rectangle = corners.map(key => ({ x: anchors[key].x * width, y: anchors[key].y * height }));
	let front = rectangle;
	const backs = corners.flatMap((key, index) => {
		const pull = creases[key];
		if (!pull) return [];
		const [anchorX, anchorY] = [rectangle[index].x, rectangle[index].y];
		const dx = pull.x * width;
		const dy = pull.y * height;
		const length = Math.hypot(dx, dy);
		if (length < .6) return [];
		const nx = dx / length;
		const ny = dy / length;
		const distance = ({ x, y }: Point) => (x - anchorX) * nx + (y - anchorY) * ny - length / 2;
		const cut = clipPolygon(front, distance, -1);
		front = clipPolygon(front, distance, 1);
		const back = cut.map(point => {
			const shift = -2 * distance(point);
			return { x: point.x + shift * nx, y: point.y + shift * ny };
		});
		return [{ key, back }];
	});
	return { front, backs };
}

function togglePull(corner: Corner, fraction = .31): Point {
	return { x: (1 - anchors[corner].x * 2) * fraction, y: (1 - anchors[corner].y * 2) * fraction };
}

type PaperFoldProps = {
	className?: string;
	label: string;
	children: ReactNode;
	angle?: number;
	kind?: 'index' | 'sticker' | 'receipt';
	under?: ReactNode;
	style?: CSSProperties;
	onFold?: () => void;
};

export function PaperFold({ className = '', label, children, angle = 0,
	kind = 'sticker', under, style, onFold }: PaperFoldProps) {
	const element = useRef<HTMLDivElement>(null);
	const [size, setSize] = useState({ x: 1, y: 1 });
	const [folds, setFolds] = useState<Creases>(kind === 'receipt' ? {
		tl: { x: .19, y: .065 }, br: { x: -.18, y: -.075 },
	} : {});
	const [preview, setPreview] = useState<{ corner: Corner; pull: Point }>();
	const drag = useRef<{ corner: Corner; start: Point; original: Point; present: Point; moved: boolean } | null>(null);
	const canceledClick = useRef(false);
	const returnFrame = useRef<number | null>(null);
	const [dragging, setDragging] = useState(false);
	useEffect(() => () => {
		if (returnFrame.current !== null) cancelAnimationFrame(returnFrame.current);
	}, []);

	useEffect(() => {
		const node = element.current;
		if (!node) return;
		const resize = () => setSize({ x: node.offsetWidth || 1, y: node.offsetHeight || 1 });
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	function local(event: PointerEvent) {
		const node = element.current!;
		const rect = node.getBoundingClientRect();
		const angleRadians = angle * Math.PI / 180;
		const x = event.clientX - (rect.x + rect.width / 2);
		const y = event.clientY - (rect.y + rect.height / 2);
		return {
			x: (x * Math.cos(angleRadians) + y * Math.sin(angleRadians)) / size.x + .5,
			y: (-x * Math.sin(angleRadians) + y * Math.cos(angleRadians)) / size.y + .5,
		};
	}
	function pointerDown(event: PointerEvent<HTMLDivElement>) {
		if (event.button !== 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		canceledClick.current = false;
		if (returnFrame.current !== null) {
			cancelAnimationFrame(returnFrame.current);
			returnFrame.current = null;
			setPreview(undefined);
		}
		const point = local(event);
		const corner = kind === 'index' ? 'tr' : (point.y < .5 ? (point.x < .5 ? 'tl' : 'tr') : (point.x < .5 ? 'bl' : 'br'));
		if (kind === 'receipt' && Math.hypot(point.x - anchors[corner].x, point.y - anchors[corner].y) > .48) return;
		const original = folds[corner] ?? { x: 0, y: 0 };
		drag.current = { corner, start: point, original, present: original, moved: false };
	}
	function pointerMove(event: PointerEvent<HTMLDivElement>) {
		const held = drag.current;
		if (!held) return;
		const point = local(event);
		const x = (point.x - held.start.x) * (kind === 'index' ? .98 : 1);
		const y = point.y - held.start.y;
		if (!held.moved && Math.hypot(x * size.x, y * size.y) < 4) return;
		if (!held.moved) {
			event.currentTarget.setPointerCapture(event.pointerId);
			setDragging(true);
		}
		held.moved = true;
		const limit = (value: number, side: number, max: number) => side ? Math.max(-max, Math.min(0, value)) : Math.min(max, Math.max(0, value));
		held.present = {
			x: limit(held.original.x + x, anchors[held.corner].x, kind === 'index' ? 1.4 : .88),
			y: kind === 'index' ? Math.max(-.3, Math.min(.55, .12 + y * .45)) : limit(held.original.y + y, anchors[held.corner].y, .84),
		};
		setPreview({ corner: held.corner, pull: held.present });
	}
	function end() {
		const held = drag.current;
		drag.current = null;
		setDragging(false);
		if (!held?.moved) {
			setPreview(undefined);
			return;
		}
		canceledClick.current = true;
		onFold?.();
		if (kind === 'receipt') {
			setFolds(current => ({
				...current,
				[held.corner]: Math.hypot(held.present.x, held.present.y) > .04 ? held.present : undefined,
			}));
			setPreview(undefined);
			return;
		}
		const start = performance.now();
		const reopen = (time: number) => {
			const progress = Math.min(1, (time - start) / 230);
			const remaining = (1 - progress) ** 3;
			setPreview(progress < 1 ? {
				corner: held.corner, pull: {
					x: held.original.x + (held.present.x - held.original.x) * remaining,
					y: held.original.y + (held.present.y - held.original.y) * remaining,
				},
			} : undefined);
			returnFrame.current = progress < 1 ? requestAnimationFrame(reopen) : null;
		};
		returnFrame.current = requestAnimationFrame(reopen);
	}
	function toggle(key: Corner, keyboard: boolean) {
		if (canceledClick.current && !keyboard) {
			canceledClick.current = false;
			return;
		}
		canceledClick.current = false;
		setFolds(current => ({ ...current, [key]: current[key] ? undefined : togglePull(key, kind === 'receipt' ? .16 : .48) }));
		onFold?.();
	}
	const active = preview ? { ...folds, [preview.corner]: preview.pull } : folds;
	const { front, backs } = renderLayers(size.x, size.y, active);
	const polygon = front.map(point => `${point.x / size.x * 100}% ${point.y / size.y * 100}%`).join(',');
	const key = kind === 'index' ? 'tr' : 'br';

	return <div className={`paper-fold paper-fold-${kind} ${className}`} ref={element}
		style={{ ...style, rotate: angle ? `${angle}deg` : undefined }}
		data-dragging={dragging ? 'true' : undefined}
		onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={end}
		onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}
		onPointerCancel={() => { drag.current = null; setDragging(false); setPreview(undefined); }}>
		{under && <div className="paper-under" aria-hidden="true">{under}</div>}
		<div className="paper-face" style={{ clipPath: polygon ? `polygon(${polygon})` : 'inset(100%)' }}>{children}</div>
		{backs.length > 0 && <svg className="paper-backs" viewBox={`0 0 ${size.x} ${size.y}`} aria-hidden="true">
			{backs.map(({ key, back }) => <polygon key={key} points={back.map(p => `${p.x},${p.y}`).join(' ')} />)}
		</svg>}
		{kind === 'receipt' ? corners.map(corner => <button type="button" key={corner}
			className={`paper-corner corner-${corner}`} aria-label={`Fold the receipt’s ${names[corner]} corner`}
			aria-pressed={!!folds[corner]} onClick={event => toggle(corner, event.detail === 0)} />)
			: <button type="button" className="paper-grab" aria-label={label} aria-pressed={!!folds[key]}
				onClick={event => toggle(key, event.detail === 0)} />}
		{preview && dragging && kind !== 'receipt' && <span className="paper-grab-tag" aria-hidden="true"
			style={{ left: `${Math.min(90, Math.max(10, (anchors[preview.corner].x + preview.pull.x) * 100))}%` }}>Peel</span>}
	</div>;
}

export function CornerPeelArtwork({ src, width, height, pull }: { src: string; width: number; height: number; pull: Point }) {
	const { front, backs } = renderLayers(width, height, { tr: pull });
	const shape = front.map(point => `${point.x / width * 100}% ${point.y / height * 100}%`).join(',');
	return <>
		<img src={src} alt="" style={backs.length ? { clipPath: `polygon(${shape})` } : undefined} />
		{backs.length > 0 && <svg className="paper-backs" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
			{backs.map(({ key, back }) => <polygon key={key} points={back.map(p => `${p.x},${p.y}`).join(' ')} />)}
		</svg>}
	</>;
}
