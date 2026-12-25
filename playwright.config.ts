import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	use: { baseURL: 'http://localhost:4317', channel: 'chrome' },
	webServer: {
		command: 'pnpm build && pnpm preview --port 4317 --strictPort',
		port: 4317,
		// The build comes first and can pass the default minute on a busy machine.
		timeout: 180_000,
		reuseExistingServer: false
	}
});
