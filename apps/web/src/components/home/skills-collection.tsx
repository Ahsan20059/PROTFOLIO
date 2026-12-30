import { useEffect, useRef, type CSSProperties } from 'react';
import { SoundButton, usePortfolioSound } from './portfolio';
import { InkHeading, media } from './portfolio-motion';
import './skills-collection.css';

const skills = [
	['JavaScript', 'javascript', '01 / LANGUAGE', '#ffdf38', '#181712', 'syntax'],
	['React.js', 'react', '02 / INTERFACES', '#9ee9ff', '#153977', 'orbit'],
	['Node.js', 'nodedotjs', '03 / RUNTIME', '#d5ed94', '#254f33', 'stack'],
	['Python', 'python', '04 / LANGUAGE', '#ffd76e', '#1d5084', 'wave'],
	['Java', 'java', '05 / LANGUAGE', '#ffd2b7', '#862722', 'orbit'],
	['Figma — UI Design', 'figma', '06 / DESIGN SYSTEMS', '#f6adc4', '#522c66', 'design'],
	['Figma — Prototyping', 'figma', '07 / INTERACTION', '#d2befc', '#362377', 'prototype'],
	['PostgreSQL', 'postgresql', '08 / RELATIONAL DATA', '#b4d0ff', '#1d3c7d', 'stack'],
	['MongoDB', 'mongodb', '09 / DOCUMENT DATA', '#a5de99', '#124d43', 'wave'],
	['Tailwind CSS', 'tailwindcss', '10 / STYLING', '#93f2e6', '#144a62', 'wave'],
	['Express.js', 'express', '11 / SERVER', '#e3ded2', '#272731', 'syntax'],
	['Git & GitHub', 'github', '12 / VERSION CONTROL', '#e8daef', '#412f52', 'prototype'],
	['Supabase', 'supabase', '13 / BACKEND', '#bbf1bf', '#123e36', 'stack'],
	['Machine Learning', 'scikitlearn', '14 / PREDICTION', '#ffbb7a', '#642c64', 'prototype'],
	['YOLO & OpenCV', 'opencv', '15 / COMPUTER VISION', '#ffb4a4', '#49419b', 'orbit'],
	['Prisma ORM', 'prisma', '16 / DATA ACCESS', '#d4e8fd', '#263d64', 'syntax'],
] as const;

type Motif = typeof skills[number][5];

function PosterLines({ motif }: { motif: Motif }) {
	const shapes = {
		syntax: <><path d="m115 68-77 132 77 132m170-264 77 132-77 132M242 70l-86 260" /><path d="M27 38h7m16 0h7m16 0h7m16 0h276M27 364h342" /></>,
		orbit: <><ellipse cx="200" cy="200" rx="167" ry="67" /><ellipse cx="200" cy="200" rx="167" ry="67" transform="rotate(60 200 200)" /><ellipse cx="200" cy="200" rx="167" ry="67" transform="rotate(120 200 200)" /><circle cx="352" cy="172" r="11" /><circle cx="116" cy="77" r="8" /></>,
		stack: <><path d="m24 177 176-105 176 105-176 105zM24 221l176 105 176-105M24 265l176 105 176-105" /><path d="M200 72V29m0 341v20m-176-213H8m368 0h16" /></>,
		wave: <><path d="M-30 239Q64 13 184 190t244-52M-30 269Q64 43 184 220t244-52M-30 299Q64 73 184 250t244-52M-30 329Q64 103 184 280t244-52M-30 359Q64 133 184 310t244-52" /><circle cx="304" cy="102" r="48" /></>,
		design: <><rect x="24" y="68" width="352" height="264" rx="23" /><path d="M24 116h352M102 116v216m200-216v216" /><rect x="126" y="140" width="152" height="168" rx="9" /><path d="M40 88h12m12 0h12m12 0h12M45 147h37m-37 22h37m-37 22h37m234-44h37m-37 22h37m-37 22h37" /></>,
		prototype: <><path className="poster-flow" d="M99 96h54q30 0 30 30v56q0 30 30 30h40q30 0 30 30v59h40M70 305h54q30 0 30-30v-52q0-30 30-30h54q30 0 30-30v-59h48" /><rect x="36" y="61" width="63" height="69" rx="8" /><rect x="312" y="66" width="49" height="77" rx="8" /><circle cx="60" cy="305" r="10" /><circle cx="333" cy="301" r="10" /></>,
	};
	return <svg className="poster-lines" viewBox="0 0 400 400" fill="none" stroke="currentColor"
		strokeWidth="2.5" preserveAspectRatio="xMidYMid slice">{shapes[motif]}</svg>;
}

export function SkillsCollection() {
	const collection = useRef<HTMLUListElement>(null);
	const sound = usePortfolioSound();

	useEffect(() => {
		const tiles = collection.current?.querySelectorAll('li');
		if (!tiles || typeof IntersectionObserver !== 'function') return;
		const observer = new IntersectionObserver(entries => {
			for (const entry of entries) entry.target.toggleAttribute('data-visible', entry.isIntersecting);
		}, { threshold: .2 });
		tiles.forEach(tile => observer.observe(tile));
		return () => observer.disconnect();
	}, []);

	return <>
		<header className="portfolio-list-head">
			<div className="archive-title"><InkHeading text="Skills" /><SoundButton enabled={sound.enabled} toggle={sound.toggle} /></div>
			<p>Tools for software, data and interface design. I learn best <mark>with an experiment.</mark></p>
		</header>
		<ul className="archive-grid" ref={collection}>
			{skills.map(([label, logo, category, paper, ink, motif], index) =>
				<li key={label} tabIndex={0} className={`archive-tile skill-poster poster-${motif}`}
					style={{ '--art-paper': paper, '--art-ink': ink, '--phase': `${index * -.33}s` } as CSSProperties}
					onPointerEnter={event => {
						if (event.pointerType === 'touch' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
						event.currentTarget.setAttribute('data-motion', '');
						sound.tap();
					}}
					onPointerLeave={event => event.currentTarget.removeAttribute('data-motion')}
					onPointerCancel={event => event.currentTarget.removeAttribute('data-motion')}>
					<span className="poster-art" aria-hidden="true">
						<i /><i /><i />
						<PosterLines motif={motif} />
						<img className="poster-logo" src={media(`skills/${logo}.svg`)} alt="" width="96" height="96" loading="lazy" />
					</span>
					<span className="poster-category" aria-hidden="true">{category}</span>
					<span className="poster-title">{label}</span>
				</li>
			)}
		</ul>
	</>;
}
