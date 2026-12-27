/** The page colors, for the browser's own bar on phones. */
const bars = { light: '#ffffff', dark: '#111112' };

/** The visitor's theme, shared by the header menu and the landing page. */
class Theme {
	mode = $state('system');
	/** One of the presets in kit.css, or nothing for black. */
	accent = $state('');
	radius = $state('0');
	density = $state('normal');

	/** app.html has already applied these before the first paint. This only reads which are picked. */
	restore() {
		this.mode = localStorage.getItem('theme') ?? 'system';
		this.accent = localStorage.getItem('accent') ?? '';
		this.radius = localStorage.getItem('radius') ?? '0';
		this.density = localStorage.getItem('density') ?? 'normal';
		this.#tintBar();
	}

	saveMode() {
		this.#tintBar();
		const root = document.documentElement;
		if (this.mode === 'system') {
			delete root.dataset.theme;
			localStorage.removeItem('theme');
		} else {
			root.dataset.theme = this.mode;
			localStorage.setItem('theme', this.mode);
		}
	}

	saveAccent() {
		if (this.accent) {
			document.documentElement.dataset.accent = this.accent;
			localStorage.setItem('accent', this.accent);
		} else {
			delete document.documentElement.dataset.accent;
			localStorage.removeItem('accent');
		}
	}

	saveRadius() {
		document.documentElement.style.setProperty('--kit-radius', `${this.radius}px`);
		localStorage.setItem('radius', this.radius);
	}

	saveDensity() {
		document.documentElement.dataset.density = this.density;
		localStorage.setItem('density', this.density);
	}

	#tintBar() {
		for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
			const system = meta.media.includes('dark') ? 'dark' : 'light';
			meta.content = bars[this.mode === 'system' ? system : (this.mode as keyof typeof bars)];
		}
	}
}

export const theme = new Theme();
