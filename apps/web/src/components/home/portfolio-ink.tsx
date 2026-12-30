function InkEdges() {
	return <>
		<feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={7} result="grain" />
		<feDisplacementMap in="SourceGraphic" in2="grain" scale={0.85} xChannelSelector="R" yChannelSelector="G" result="rough" />
	</>;
}

function InkHalo({ source }: { source: string }) {
	return <>
		<feGaussianBlur in={source} stdDeviation={0.85} result="soft" />
		<feComponentTransfer in="soft" result="halo">
			<feFuncA type="linear" slope={0.4} />
		</feComponentTransfer>
	</>;
}

export function PortfolioInkFilters() {
	return <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
		<defs>
			<filter id="portfolio-ink" x="-4%" y="-12%" width="108%" height="124%" colorInterpolationFilters="sRGB">
				<InkEdges />
				<InkHalo source="rough" />
				<feMerge>
					<feMergeNode in="halo" />
					<feMergeNode in="rough" />
				</feMerge>
			</filter>
			<filter id="portfolio-ink-marked" x="-4%" y="-12%" width="108%" height="124%" colorInterpolationFilters="sRGB">
				<InkEdges />
				<feColorMatrix in="rough" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -.2126 -.7152 -.0722 1 0" result="ink" />
				<InkHalo source="ink" />
				<feMerge>
					<feMergeNode in="rough" />
					<feMergeNode in="halo" />
				</feMerge>
			</filter>
		</defs>
	</svg>;
}
