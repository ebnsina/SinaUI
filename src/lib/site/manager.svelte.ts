export const managers = {
	npm: { run: 'npx', add: 'npm install -E' },
	pnpm: { run: 'pnpm dlx', add: 'pnpm add -E' },
	yarn: { run: 'yarn dlx', add: 'yarn add -E' },
	bun: { run: 'bunx', add: 'bun add -E' }
};
type Name = keyof typeof managers;

/** The package manager the visitor picked, the same in every command. */
class Manager {
	name = $state<Name>('npm');

	restore() {
		const saved = localStorage.getItem('manager');
		if (saved && saved in managers) this.name = saved as Name;
	}

	pick(name: string) {
		this.name = name as Name;
		localStorage.setItem('manager', name);
	}
}

export const manager = new Manager();
