import { useEffect, useRef, useState, type ReactNode } from 'react';
import { projectImage, type Project } from './portfolio-data';

export function BoardReveal({ children, className = '' }: { children: ReactNode; className?: string }) {
	const board = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const node = board.current;
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		if (!node || !('IntersectionObserver' in window)) return;
		let next = 0;
		let shown = false;
		function reveal() {
			if (!node) return;
			shown = true;
			node.dataset.boardStep = '1';
			next = window.setTimeout(() => { node.dataset.boardStep = '2'; }, 1000 / 12);
		}
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			observer.unobserve(entry.target);
			reveal();
		}, { threshold: .12 });
		function resetMotion() {
			if (!node) return;
			if (motion.matches || shown) {
				observer.disconnect();
				node.dataset.boardStep = '2';
				window.clearTimeout(next);
			} else {
				const rect = node.getBoundingClientRect();
				if (rect.top < window.innerHeight * .9 && rect.bottom > 0) {
					node.dataset.boardStep = '2';
					shown = true;
				} else {
					node.dataset.boardStep = '0';
					observer.observe(node);
				}
			}
		}
		resetMotion();
		motion.addEventListener('change', resetMotion);
		return () => {
			observer.disconnect();
			clearTimeout(next);
			motion.removeEventListener('change', resetMotion);
			delete node.dataset.boardStep;
		};
	}, []);

	return <div className={`project-board-reveal ${className}`} ref={board}>{children}</div>;
}

export function ProjectScreenshot({ project, index = 0, preview = false, eager = false }: {
	project: Project;
	index?: number;
	preview?: boolean;
	eager?: boolean;
}) {
	return <img className="project-screenshot" src={projectImage(project, index)}
		alt={preview ? '' : project.screens[index]} width="2940"
		height="1845"
		loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

export function ProjectPreview({ project, hovered }: { project: Project; hovered: boolean }) {
	const [frame, setFrame] = useState(0);
	useEffect(() => {
		setFrame(0);
		const count = project.screens.length;
		if (!hovered || count < 2) return;

		const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
		let timer: number | undefined;

		function prepare(index: number) {
			const slide: { index: number; status: 'loading' | 'ready' | 'failed' } = {
				index,
				status: index === 0 ? 'ready' : 'loading',
			};
			if (index > 0) {
				const image = new Image();
				image.src = projectImage(project, index);
				void image.decode().then(
					() => { slide.status = 'ready'; },
					() => { slide.status = 'failed'; },
				);
			}
			return slide;
		}

		function syncMotion() {
			clearInterval(timer);
			setFrame(0);
			if (!motion.matches) return;
			let next = prepare(1);
			let following = prepare(2 % count);
			timer = window.setInterval(() => {
				if (next.status === 'loading') return;
				if (next.status === 'ready') setFrame(next.index);
				next = following;
				following = prepare((next.index + 1) % count);
			}, 300);
		}
		syncMotion();
		motion.addEventListener('change', syncMotion);
		return () => {
			clearInterval(timer);
			motion.removeEventListener('change', syncMotion);
		};
	}, [hovered, project]);

	return <span className="project-preview" aria-hidden="true">
		<ProjectScreenshot project={project} preview />
		{hovered && frame > 0 && <ProjectScreenshot project={project} index={frame} preview eager />}
	</span>;
}
