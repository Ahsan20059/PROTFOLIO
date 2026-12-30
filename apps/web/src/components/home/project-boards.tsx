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

export function ProjectPreview({ project, featured }: { project: Project; featured: boolean }) {
	const [frame, setFrame] = useState(0);
	const [cycle, setCycle] = useState(false);
	useEffect(() => {
		if (!cycle) return;
		const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
		let timer: number | undefined;
		function syncMotion() {
			clearInterval(timer);
			setFrame(0);
			if (motion.matches) {
				timer = window.setInterval(() => setFrame(current => (current + 1) % 3), 300);
			}
		}
		syncMotion();
		motion.addEventListener('change', syncMotion);
		return () => {
			clearInterval(timer);
			motion.removeEventListener('change', syncMotion);
		};
	}, [cycle]);

	return <span className="project-preview" aria-hidden="true" onPointerEnter={event => {
		if (featured && event.pointerType !== 'touch') setCycle(true);
	}} onPointerLeave={() => { setCycle(false); setFrame(0); }}>
		<ProjectScreenshot project={project} preview />
		{cycle && frame > 0 && <ProjectScreenshot project={project} index={frame} preview eager />}
	</span>;
}
