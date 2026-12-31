// Hostinger's LiteSpeed adapter loads this entry with require().
// Start the TypeScript server separately because it uses top-level await.
import('./apps/web/server.ts').catch(error => {
	console.error('[server] startup failed', error);
	process.exitCode = 1;
});
