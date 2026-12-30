import type { Route } from './+types/home';
import { portfolioDescription, portfolioOwner } from '@/components/home/portfolio-data';
import { seo } from '@/lib/seo';
import { Portfolio } from '@/components/home/portfolio';

export function meta(args: Route.MetaArgs) {
	return seo(args, {
		title: `${portfolioOwner.name} — ${portfolioOwner.profession}`,
		description: portfolioDescription,
		jsonLd: { '@context': 'https://schema.org', '@type': 'Person', name: portfolioOwner.name, jobTitle: portfolioOwner.profession, sameAs: portfolioOwner.socialLinks.map(link => link.url) },
	});
}

export default function HomePage() {
	return <Portfolio />;
}
