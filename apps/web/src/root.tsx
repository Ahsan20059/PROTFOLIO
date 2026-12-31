import {
	data,
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
} from 'react-router';
import type { Route } from './+types/root';
import { PortfolioLoader } from '@/components/home/portfolio-loader';
import loaderStyles from '@/components/home/portfolio-loader.css?inline';
import { AnimatedPortfolioIcon } from '@/components/home/portfolio-motion';
import { PortfolioInkFilters } from '@/components/home/portfolio-ink';
import { PortfolioNotFound } from '@/components/home/portfolio-pages';
import stylesheet from '@/index.css?url';
import { siteOrigin } from '@/lib/site-origin.server';
import { aiReadinessEnabled } from 'virtual:horizons-ai-readiness';
import { HorizonsPreviewScripts } from './horizons-preview-scripts';
import '@/components/home/portfolio-typography.css';

export const links: Route.LinksFunction = () => [
	{ rel: 'stylesheet', href: stylesheet, precedence: 'default' },
	{ rel: 'icon', href: '/favicon.png', type: 'image/png' },
	{ rel: 'preload', href: '/fonts/martian-mono-reference-latin.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
];

/**
 * Publishes the site's public origin, which `seo()` reads to build canonical and
 * `og:url` tags, and advertises the sitemap (and llms.txt, when AI readiness is
 * on) to crawlers that read response headers rather than HTML.
 *
 * A `meta` export can only reach server data through `matches`, and the `headers`
 * export cannot see loader data at all, so both have to travel this way.
 */
export function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);

	return data(
		{ origin },
		{
			headers: {
				Link: [
					`<${origin}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
					...(aiReadinessEnabled ? [`<${origin}/llms.txt>; rel="describedby"; type="text/plain"`] : []),
				].join(', '),
			},
		},
	);
}

/**
 * A page route that exports `headers` replaces this one, so merge `parentHeaders`
 * there rather than returning only that route's own headers.
 */
export function headers({ loaderHeaders }: Route.HeadersArgs) {
	return loaderHeaders;
}

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		// suppressHydrationWarning absorbs attributes injected by browser extensions
		// and theme scripts before hydration; attribute-only, one element deep. Keep both.
		<html lang="en" suppressHydrationWarning>
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<style>{loaderStyles}</style>
				<Links />
				<HorizonsPreviewScripts />
			</head>
			<body suppressHydrationWarning>
				<PortfolioInkFilters />
				<div id="root">{children}</div>
				<PortfolioLoader />
				<AnimatedPortfolioIcon />
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const isClientErrorResponse = isRouteErrorResponse(error) && error.status < 500;

	if (import.meta.env.DEV && !isClientErrorResponse) {
		return null;
	}

	if (isRouteErrorResponse(error) && error.status === 404) {
		return <PortfolioNotFound />;
	}

	let message = 'Oops!';
	let details = 'An unexpected error occurred.';

	if (isRouteErrorResponse(error)) {
		message = 'Error';
		details = error.statusText || details;
	}

	return (
		<main>
			<h1>{message}</h1>
			<p>{details}</p>
		</main>
	);
}
