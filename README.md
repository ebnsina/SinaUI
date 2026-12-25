# Sina UI

Accessible Svelte 5 components that feel finished, for people who want to own their component code.

**[See every component live](https://ebnsina.github.io/SinaUI/)**

Early preview: 43 components, installed by copying their source. There is no install command yet.

## Features

- Actions, inputs, layers and content: from a button group to a command palette
- A docs site with live examples, plus Markdown pages, `llms.txt` and an agent skill for AI tools
- Keyboard and screen reader behavior based on WAI-ARIA patterns, through [ui-sdk](https://github.com/vercel-labs/ui)
- Light and dark themes and seven ready accent colors, with corners and speed set in one stylesheet
- Reduced motion respected throughout; no motion library

## Getting started

Needs Node 24 and pnpm 11.

```sh
pnpm install
pnpm dev
```

## Usage

```svelte
<script lang="ts">
	import { MorphSelect } from '#lib';

	let script = $state<string | null>('naskh');
</script>

<MorphSelect
	label="Script"
	options={[
		{ value: 'naskh', label: 'Naskh' },
		{ value: 'kufic', label: 'Kufic' }
	]}
	bind:value={script}
/>
```

## Development

- `pnpm check` type-checks, `pnpm build` builds, `pnpm test` runs the browser and accessibility tests (needs Chrome).
- Components are in `src/lib/ui`, their docs entries in `src/lib/docs/components.ts`, the site in `src/routes`.
- The product name is set in `src/lib/brand.ts`.
- All text uses [Timeless Sans](https://www.timeless.co/type), which is licensed and not in this repository. Put `TimelessSansVF.woff2` in `static/fonts/timeless/`. Without it, the system font is used.

## Deployment

Every push to `main` runs the tests, then publishes the site to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, set Pages to "GitHub Actions" once. The font comes from the repository secrets `TIMELESS_1` to `TIMELESS_7`: the file in base64, cut into 45,000-character parts.
