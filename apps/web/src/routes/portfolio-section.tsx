import { data } from 'react-router';
import type { Route } from './+types/portfolio-section';
import { AboutPage, SkillsPage, ContactPage, PortfolioPage, WorkPage } from '@/components/home/portfolio-pages';
import { sections } from '@/components/home/portfolio-data';
import { seo } from '@/lib/seo';

const content = {
	work: { Page: WorkPage, description: 'Explore selected full-stack, AI and machine learning projects by Ahsan Khan.' },
	archive: { Page: SkillsPage, description: 'An illustrated collection of software development, design and machine learning skills.' },
	about: { Page: AboutPage, description: 'About Ahsan Khan, a software developer and UI design enthusiast based in Noida, India.' },
	contact: { Page: ContactPage, description: 'Contact Ahsan Khan for freelance software development, remote opportunities and collaborations.' },
};

export function loader({ params }: Route.LoaderArgs) {
	const section = sections.find(item => item.id === params.section);
	if (!section) throw data(null, { status: 404, statusText: 'Page not found' });
	return section;
}

export function meta({ loaderData, ...args }: Route.MetaArgs) {
	if (!loaderData) return seo(args, { title: 'Page not found — Ahsan Khan', description: 'Return to the portfolio index.', noindex: true });
	return seo(args, { title: `${loaderData.label} — Ahsan Khan`, description: content[loaderData.id].description });
}

export default function SectionPage({ loaderData }: Route.ComponentProps) {
	const { Page } = content[loaderData.id];
	return <PortfolioPage section={loaderData.id}><Page /></PortfolioPage>;
}
