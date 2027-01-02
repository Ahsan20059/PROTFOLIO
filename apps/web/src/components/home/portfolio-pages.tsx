import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { ContactLinks } from './portfolio';
import { Brush, InkHeading, markPortfolioNavigation, media, profilePhoto, Scramble } from './portfolio-motion';
import { BoardReveal, ProjectPreview, ProjectScreenshot } from './project-boards';
import { SkillsCollection } from './skills-collection';
import { PaperFold } from './paper-fold';
export { ContactPage } from './portfolio-contact';
import { portfolioOwner, projects, sections, type Project, type Section } from './portfolio-data';

function PortfolioLink({ to, onClick, ...props }: LinkProps) {
	return <Link {...props} to={to} onClick={event => {
		if (typeof to === 'string') markPortfolioNavigation(event, to);
		onClick?.(event);
	}} />;
}

export function PortfolioPage({ section, children }: { section: Section; children: ReactNode }) {
	const accent = sections.find(item => item.id === section)?.color;
	return (
		<div className="portfolio-page" style={{ '--section-accent': accent } as CSSProperties}>
			<a className="portfolio-skip" href="#portfolio-content">Skip to content</a>
			<header className="section-masthead">
				<nav className="section-navigation" aria-label="Portfolio sections">
					<PortfolioLink to="/" viewTransition className="home-pill"><Scramble text={portfolioOwner.name} label={portfolioOwner.name} /></PortfolioLink>
					{sections.map(({ id, color, label }, index) => {
						const active = id === section;
						return <PortfolioLink key={id} to={active ? '/' : `/${id}`} className="section-tab" viewTransition
							style={{ '--tab-color': color } as CSSProperties}
							aria-current={active ? 'true' : undefined} aria-label={active ? `${label} (back to index)` : undefined}>
							<svg viewBox="0 0 250 75" preserveAspectRatio="none" aria-hidden="true"><path d="M0 75 11 40Q25 0 65 0H185Q225 0 239 40L250 75Z" /></svg>
							<span style={{ viewTransitionName: `portfolio-tab-${id}` }}>{!active && <span className="tab-number">0{index + 1} </span>}{label}{!active && <Brush className="tab-brush" />}</span>
						</PortfolioLink>;
					})}
				</nav>
			</header>
			<main id="portfolio-content" tabIndex={-1} className={`portfolio-sheet sheet-${section}`}>{children}</main>
			<p className="portfolio-version">2027 . Ver . 02</p>
		</div>
	);
}

function PortfolioFooter({ links = true }: { links?: boolean }) {
	return <footer className="portfolio-footer">
		{links && <div><PortfolioLink to="/contact" viewTransition className="ink-link">Say hello ↗</PortfolioLink><ContactLinks footer /></div>}
		<small>© 2027 {portfolioOwner.name}</small>
	</footer>;
}

function WorkCard({ project }: { project: Project }) {
	const [hovered, setHovered] = useState(false);
	return <PortfolioLink to={`/work/${project.slug}`} viewTransition className="work-card"
		onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(true); }}
		onPointerLeave={() => setHovered(false)}
		onPointerCancel={() => setHovered(false)}>
		<ProjectPreview project={project} hovered={hovered} />
		<span className="work-caption"><span className="ink-link">{project.title}</span><small>{project.type}</small></span>
	</PortfolioLink>;
}

export function WorkPage() {
	return <div className="portfolio-list">
		<header className="portfolio-list-head">
			<h1>Selected work</h1>
			<p>Selected projects in full-stack development, <mark>AI and applied machine learning.</mark></p>
		</header>
		<ul className="work-grid">
			{projects.map(project => <li key={project.slug}><WorkCard project={project} /></li>)}
		</ul>
		<PortfolioFooter />
	</div>;
}

export function ProjectPage({ project }: { project: Project }) {
	const index = projects.indexOf(project);
	const next = projects[(index + 1) % projects.length];
	return <article className="project-detail">
		<header>
			<PortfolioLink className="portfolio-meta ink-link" to="/work" viewTransition>← Back to work</PortfolioLink>
			{project.liveUrl && <a className="portfolio-meta ink-link project-live-link" href={project.liveUrl}
				target="_blank" rel="noopener noreferrer">LIVE PROJECT ↗</a>}
			<h1>{project.title}</h1>
			<p className="portfolio-meta project-credit">{project.type} · {project.role}</p>
		</header>
		<div className="project-cover"><BoardReveal key={project.slug}>
			<ProjectScreenshot project={project} eager />
		</BoardReveal></div>
		<div className="project-overview">
			<h2 className="portfolio-meta">Overview</h2>
			<div>
				<p className="case-lead"><span>{project.lead}</span></p>
				<p>{project.summary}</p><p>{project.overview}</p>
				<p>{project.stack.join(' · ')}</p>
				{project.notes && <p>{project.notes}</p>}
			</div>
		</div>
		<svg className="case-rule" viewBox="0 0 960 10" preserveAspectRatio="none" aria-hidden="true">
			<path d="M1 6 C 120 3, 240 8, 380 5 S 640 3, 760 6 S 900 7, 959 4" />
		</svg>
		<ol className="project-chapters" aria-label="Project screenshots">
			{project.screens.slice(1).map((caption, index) => <li key={caption}>
				<h2 className="portfolio-meta">{String(index + 2).padStart(2, '0')} — {caption}</h2>
				<BoardReveal><ProjectScreenshot project={project} index={index + 1} /></BoardReveal>
			</li>)}
		</ol>
		<PortfolioLink className="project-next" to={`/work/${next.slug}`} viewTransition>
			<span className="portfolio-meta">Next project</span>
			<span><span className="ink-link">{next.title} →</span></span>
			{index === 0 && <ProjectScreenshot project={next} preview />}
		</PortfolioLink>
	</article>;
}

export function SkillsPage() {
	return <div className="portfolio-list archive-list">
		<SkillsCollection />
		<PortfolioFooter />
	</div>;
}

export function AboutPage() {
	return <div className="portfolio-canvas about-canvas">
		<InkHeading text="About me" />
		<div className="about-art">
			<div className="about-paper">
				<img src={media('about/paper.webp')} className="about-board-paper" alt="" />
				<img src={media('about/splatter.webp')} className="about-splatter" alt="" />
				<img src={media('about/tape.webp')} className="about-tape-image" alt="" />
				<img src={profilePhoto} className="about-profile-photo" alt="Portrait of Ahsan Khan" width="1254" height="1254" />
				<img src={media('about/clip.webp')} className="about-photo-clip" alt="" />
				<img src={media('about/scribble.webp')} className="about-board-scribble" alt="" />
			</div>
		</div>
		<div className="about-copy">
			<p>Hey, I’m {portfolioOwner.name} — a <mark>software developer</mark> with an eye for design and a mind for solving problems.</p>
			<p>Based in Noida, India, I build digital experiences that bring together technology, creativity, and functionality. I enjoy breaking down complex problems through mathematical and <span className="circled-phrase">logical thinking<img src={media('about/box.webp')} alt="" /></span> and turning ideas into practical, meaningful solutions.</p>
			<p>Beyond development, I have a strong interest in UI design, entrepreneurship, and building products that solve real-world problems. I also explore video editing and graphic design, which allow me to approach technology from a more creative perspective.</p>
			<p>I’m constantly curious about how things work, how they can be improved, and how a simple idea can evolve into something impactful.</p>
			<p>I’m pursuing a B.Tech. in Computer Science and Engineering with a specialization in Artificial Intelligence and Machine Learning at IILM University, Greater Noida (2024–2028).</p>
			<p>Currently open to freelance projects, professional opportunities, and collaborations worldwide. Always learning. Always building.</p>
			<img className="about-signature" src={media('ahsan-signature.png')} alt="" width="607" height="343" />
			<div className="about-actions">
				<PortfolioLink to="/contact" viewTransition className="ink-link">Get in Touch ↗</PortfolioLink>
				<PortfolioLink to="/work" viewTransition className="ink-link">View Work ↗</PortfolioLink>
				{portfolioOwner.resume && <a className="ink-link" href={portfolioOwner.resume} target="_blank" rel="noreferrer">Résumé ↗</a>}
			</div>
		</div>
		<div className="about-stickers">
			<PaperFold className="about-sticker" label="Peel the blue ring sticker" angle={-8}><img src={media('about/work-ring.svg')} alt="" /></PaperFold>
			<PaperFold className="about-sticker" label="Peel the lilac symbols sticker" angle={-6}><img src={media('about/sticker-pill.svg')} alt="" /></PaperFold>
			<PaperFold className="about-sticker" label="Peel the yellow arrows sticker" angle={9}><img src={media('about/sticker-para.svg')} alt="" /></PaperFold>
		</div>
		<PortfolioFooter links={false} />
	</div>;
}

export function PortfolioNotFound() {
	return <main className="portfolio-lost">
		<p className="portfolio-meta">Error 404</p>
		<h1>Page not found</h1>
		<p>This page doesn’t exist.</p>
		<nav aria-label="Find a page"><PortfolioLink to="/" viewTransition>← Portfolio index</PortfolioLink><PortfolioLink to="/work" viewTransition>Selected work →</PortfolioLink></nav>
	</main>;
}
