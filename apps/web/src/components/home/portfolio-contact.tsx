import { useEffect, useId, useState, type CSSProperties } from 'react';
import { ContactLinks } from './portfolio';
import { InkHeading } from './portfolio-motion';
import { PaperFold } from './paper-fold';
import { portfolioOwner } from './portfolio-data';
import badgeSource from './stickers/hwc.svg?raw';
import './portfolio-contact.css';

const editions = [
	{ title: 'A study in form', shade: '#ffd6ec', footer: 'Every detail has a reason.', angle: -9,
		items: [['Observation', '01'], ['Exploration', '12'], ['Composition', '04'], ['Art direction', '01'], ['Refinement', '∞'], ['Unnecessary detail', '−17']] },
	{ title: 'Column count', shade: '#f0f0f0', footer: 'Break it once you know it.', angle: 7,
		items: [['Columns', '12'], ['Gutters', '11'], ['Things aligned', '87'], ['Things rebelling', '03'], ['Grids broken', '01']] },
	{ title: 'Pixel business', shade: '#fff5b5', footer: 'It looked better at 400%.', angle: -7,
		items: [['Pixels moved', '420'], ['Alignments fixed', '16'], ['Layers created', '28'], ['Undo actions', '∞'], ['Final exports', '04']] },
	{ title: 'Visual processing', shade: '#cae5f0', footer: 'Filed for future reference.', angle: 8,
		items: [['Concepts found', '06'], ['Layers named', '12'], ['Tests printed', '02'], ['Final prints', '01'], ['Unused ideas', '07']] },
];

function Receipt() {
	const [index, setIndex] = useState(0);
	const [stamp, setStamp] = useState('');
	useEffect(() => {
		setIndex(Math.floor(Math.random() * editions.length));
		setStamp(new Intl.DateTimeFormat('en-GB', {
			dateStyle: 'medium', timeStyle: 'short',
		}).format(new Date()));
	}, []);
	const edition = editions[index];

	return <div className="contact-receipt-wrap">
		<PaperFold className="contact-receipt receipt-paper" kind="receipt" label="Fold the receipt"
			angle={edition.angle} style={{ '--paper-color': edition.shade } as CSSProperties}>
			<div className="receipt-print">
				<span className="receipt-barcode" aria-hidden="true" />
				<p className="receipt-thanks">Thank you!<br />Please visit again</p>
				<p className="receipt-reference">Reference No. #{[618395, 772951, 2147941, 841826][index]}<br />{stamp}</p>
				<hr />
				<p className="receipt-kicker">Studio archive / {String(index + 1).padStart(2, '0')}</p>
				<hr />
				<p className="receipt-edition">{edition.title}</p>
				<dl>
					{edition.items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
				</dl>
				<hr />
				<p className="receipt-total"><span>Total</span><span>One clear direction</span></p>
				<p className="receipt-kicker">{edition.footer}</p>
				<hr />
				<div className="receipt-foot"><span>System archive 02</span><b>Art &amp;<br />Design</b><span>Visual processing</span></div>
				<p className="receipt-kicker">Type　　Exports　　Prints</p>
			</div>
		</PaperFold>
	</div>;
}

function CuriosityBadge() {
	const id = useId();
	const [cycle, setCycle] = useState(0);
	const [running, setRunning] = useState(true);
	function replay() {
		if (running || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
		setRunning(true);
		setCycle(current => current + 1);
	}
	return <div aria-hidden="true" className="contact-curiosity" onPointerEnter={replay}>
		<span key={cycle} data-badge-run={running || undefined} onAnimationEnd={event => {
			if (event.animationName === 'curiosity-hold') setRunning(false);
		}} dangerouslySetInnerHTML={{ __html: badgeSource.replaceAll(/id="([^"]+)"/g, (_match, name: string) => `data-part="${name}" id="${id}-${name}"`) }} />
	</div>;
}

export function ContactPage() {
	return <div className="contact-layout">
		<InkHeading text="Let’s talk" />
		<CuriosityBadge />
		<p className="contact-note contact-note-one">Have a brief, a <span className="contact-redact" aria-hidden="true" /> half-formed idea, or a question about how something was made? Write to me and tell me what you’re working on.</p>
		<p className="contact-note contact-note-two">I’m available for <span className="contact-redact" aria-hidden="true" /> freelance projects, remote roles and collaborations worldwide.</p>
		<Receipt />
		<div className="contact-connect">
			<span className="contact-rule" aria-hidden="true" />
			<h2>Connect with me</h2>
			<ContactLinks phone />
		</div>
		<small className="contact-signoff">© 2027 {portfolioOwner.name}</small>
	</div>;
}
