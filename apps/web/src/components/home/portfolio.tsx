import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { portfolioOwner, sections } from './portfolio-data';
import { Brush, FolderDecorations, markPortfolioNavigation, media, Scramble, Sticker, StickerPile, Typewriter, useFolderMotion } from './portfolio-motion';
import { PaperFold } from './paper-fold';
import './portfolio.css';
import './portfolio-effects.css';

const desktopFolder = 'M1119.59 42.8303C1127.48 61.1965 1145.55 73.1006 1165.53 73.1006H1280V478.936H0L0 73.1006H572.118C592.106 73.1006 610.173 61.1965 618.061 42.8303L623.454 30.2703C631.342 11.9041 649.409 0 669.397 0L1068.25 0C1088.24 0 1106.31 11.9041 1114.2 30.2703L1119.59 42.8303Z';
const phoneFolder = 'M0 40H170C178 40 184 36 186 29L190 12C192 5 198 0 206 0H310C318 0 324 5 326 12L330 29C332 36 338 40 346 40H390V262H0Z';

let audioContext: AudioContext | undefined;

function playPaperTap() {
	try {
		const context = audioContext ??= new AudioContext();
		void context.resume().then(() => {
			const samples = context.createBuffer(1, Math.floor(context.sampleRate * 0.085), context.sampleRate);
			const data = samples.getChannelData(0);
			for (let index = 0; index < data.length; index++) {
				data[index] = (Math.random() * 2 - 1) * Math.exp(-index / (data.length / 6));
			}
			const source = context.createBufferSource();
			const gain = context.createGain();
			gain.gain.value = 0.14;
			source.buffer = samples;
			source.connect(gain).connect(context.destination);
			source.start();
		}).catch(() => {});
	} catch {
		// The visual control remains available when Web Audio is unavailable.
	}
}

export function usePortfolioSound() {
	const [enabled, setEnabled] = useState(false);
	useEffect(() => {
		try {
			setEnabled(sessionStorage.getItem('portfolio-sound') === 'on');
		} catch {
			// Sound is opt-in even if browser storage is unavailable.
		}
	}, []);

	function toggle() {
		const next = !enabled;
		setEnabled(next);
		try {
			sessionStorage.setItem('portfolio-sound', next ? 'on' : 'off');
		} catch {
			// Keep the preference for the mounted route.
		}
		if (next) playPaperTap();
	}
	return { enabled, toggle, tap: () => { if (enabled) playPaperTap(); } };
}

export function SoundButton({ enabled, toggle }: { enabled: boolean; toggle: () => void }) {
	return (
		<button className="portfolio-sound" type="button" aria-pressed={enabled} aria-label="Sound" onClick={toggle}>
			<Sticker name="sound" />
			<svg className="sound-active" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
				<path d="M3 9h4l5-4v14l-5-4H3z" />
				{enabled ? <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /> : <path d="m16 9 5 6m0-6-5 6M3 3l18 18" />}
			</svg>
		</button>
	);
}

function IndexNote({ onSound }: { onSound: () => void }) {
	return <PaperFold className="index-note" kind="index" label="Peel the portfolio index" onFold={onSound}
		under={<span>Nothing here.<br />Go hire me.</span>}>
		<span className="index-note-copy">Portfolio index<br />2027 . Ver . 02</span>
	</PaperFold>;
}

function ContactEmail({ email }: { email: string }) {
	const [copied, setCopied] = useState(false);
	const timer = useRef<number | null>(null);
	useEffect(() => () => {
		if (timer.current !== null) window.clearTimeout(timer.current);
	}, []);
	return <a className="ink-link copy-email" href={`mailto:${email}`} onClick={event => {
		if (!navigator.clipboard || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		void navigator.clipboard.writeText(email).then(() => {
			if (timer.current !== null) window.clearTimeout(timer.current);
			setCopied(true);
			timer.current = window.setTimeout(() => setCopied(false), 1600);
		}).catch(() => { window.location.href = `mailto:${email}`; });
	}}><span className={copied ? 'copy-email-address' : undefined}>{email}</span>
		<span className="copy-email-status" role="status">{copied ? 'Copied!' : ''}</span></a>;
}

export function ContactLinks({ footer = false, phone = false }: { footer?: boolean; phone?: boolean }) {
	return <ul className={footer ? 'social-links social-links-footer' : 'social-links'}>
		{portfolioOwner.email && <li><ContactEmail email={portfolioOwner.email} /></li>}
		{phone && <li><a className="ink-link" href={portfolioOwner.phone.url}>{portfolioOwner.phone.label}</a></li>}
		{portfolioOwner.socialLinks.map(({ label, url }) => <li key={label}><a className="ink-link" href={url} target="_blank" rel="noreferrer">{label}</a></li>)}
	</ul>;
}

export function PortfolioLoader() {
	const [active, setActive] = useState(false);
	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		try {
			if (sessionStorage.getItem('portfolio-entrance')) return;
			sessionStorage.setItem('portfolio-entrance', 'seen');
		} catch {
			// The animation still runs when browser storage is unavailable.
		}
		setActive(true);
		const fallback = window.setTimeout(() => {
			setActive(false);
			document.dispatchEvent(new Event('portfolio:entrance-complete'));
		}, 2100);
		return () => window.clearTimeout(fallback);
	}, []);

	if (!active) return null;
	return <div className="portfolio-loader" aria-hidden="true" onAnimationEnd={event => {
		if (event.currentTarget === event.target) {
			setActive(false);
			document.dispatchEvent(new Event('portfolio:entrance-complete'));
		}
	}}>
		<StickerPile />
	</div>;
}

export function Portfolio() {
	const sound = usePortfolioSound();
	const folderMotion = useFolderMotion();

	return (
		<main className="portfolio">
			<header className="portfolio-masthead">
				<h1><Scramble text={portfolioOwner.name} label={portfolioOwner.name} /></h1>
				<p className="portfolio-tagline"><Typewriter lines={portfolioOwner.titleLines} /></p>
				<SoundButton enabled={sound.enabled} toggle={sound.toggle} />
				<IndexNote onSound={sound.tap} />
			</header>
			<p className="sr-only">{portfolioOwner.tagline}</p>
			<img className="desk-note" src={media('note-handwriting.webp')} alt="" width="470" height="400" />
			<nav className="desk" aria-label="Portfolio sections">
				{sections.map(({ id, label, color }, index) => (
					<div key={id} className={`folder f${index}`} data-reaction={folderMotion.active === index || undefined}
						style={{ '--folder-color': color, '--folder-index': index } as CSSProperties}>
						<Link to={`/${id}`} viewTransition className="folder-link" onClick={event => {
								markPortfolioNavigation(event, `/${id}`);
								sound.tap();
							}}
							onPointerEnter={event => {
								if (event.pointerType === 'touch') return;
								folderMotion.enter(index);
								sound.tap();
							}}
							onPointerLeave={() => folderMotion.leave(index)}
							onFocus={event => { if (event.currentTarget.matches(':focus-visible')) folderMotion.enter(index); }}
							onBlur={() => folderMotion.leave(index)}>
							<svg className="folder-shape folder-shape-desktop" viewBox="0 0 1280 479" preserveAspectRatio="none" aria-hidden="true"><path d={desktopFolder} /></svg>
							<svg className="folder-shape folder-shape-phone" viewBox="0 0 390 262" preserveAspectRatio="none" aria-hidden="true"><path d={phoneFolder} /></svg>
							<span className="folder-name" style={{ viewTransitionName: `portfolio-tab-${id}` }}>0{index + 1} {label}<Brush className="folder-brush" /></span>
							<span aria-hidden="true"><FolderDecorations id={id} tick={folderMotion.active === index ? folderMotion.tick : -1} /></span>
						</Link>
					</div>
				))}
			</nav>
			<p className="portfolio-location">
				<img src={media('oval-location.webp')} alt="" />
				<span className="sr-only">{portfolioOwner.location}</span>
				<span className="location-sizing" aria-hidden="true">{portfolioOwner.location}</span>
				<span className="location-lettering" aria-hidden="true">{Array.from(portfolioOwner.location, (letter, index) =>
					<span key={index} style={{ '--letter': index } as CSSProperties}>{letter}</span>)}</span>
			</p>
			<img className="portfolio-registration" src={media('registration-mark.svg')} alt="" />
		</main>
	);
}
