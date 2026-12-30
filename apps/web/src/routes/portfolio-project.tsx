import { data } from 'react-router';
import type { Route } from './+types/portfolio-project';
import { PortfolioPage, ProjectPage } from '@/components/home/portfolio-pages';
import { projectImage, projects } from '@/components/home/portfolio-data';
import { seo } from '@/lib/seo';

export function loader({ params }: Route.LoaderArgs) {
	const index = projects.findIndex(project => project.slug === params.slug);
	if (index < 0) throw data(null, { status: 404, statusText: 'Project not found' });
	return index;
}

export function meta({ loaderData, ...args }: Route.MetaArgs) {
	const project = loaderData === undefined ? undefined : projects[loaderData];
	if (!project) return seo(args, { title: 'Project not found — Ahsan Khan', description: 'Return to selected work.', noindex: true });
	return seo(args, { title: `${project.title} — Ahsan Khan`, description: project.summary, image: projectImage(project), type: 'article' });
}

export default function ProjectRoute({ loaderData }: Route.ComponentProps) {
	const project = projects[loaderData];
	return <PortfolioPage section="work"><ProjectPage key={project.slug} project={project} /></PortfolioPage>;
}
