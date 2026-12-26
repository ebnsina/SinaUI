# Sina UI

Accessible Svelte 5 components that feel finished, for people who want to own their component code.

**[See every component live](https://ebnsina.github.io/SinaUI/)**

60 components: forms, menus, dialogs, tables, charts, navigation and more.

## Features

- Actions, inputs, layers and content: from a button to a data table, charts and an app sidebar
- A docs site with live examples, plus Markdown pages, `llms.txt` and an agent skill for AI tools
- Keyboard and screen reader behavior based on WAI-ARIA patterns, through [ui-sdk](https://github.com/vercel-labs/ui)
- Light and dark themes and seven ready accent colors, with corners and speed set in one stylesheet
- Reduced motion respected throughout; no motion library

## Getting started

In a Svelte 5.33 or newer project:

```sh
npx sinaui-cli add morph-select
```

This copies the component into `src/lib/ui`, with every file it needs. The first time, it also adds the stylesheet and two packages. `npx sinaui-cli list` shows every component. More in the [install guide](https://ebnsina.github.io/SinaUI/docs/install).

## Usage

```svelte
<script lang="ts">
	import MorphSelect from '#lib/ui/MorphSelect.svelte';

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

Needs Node 24 and pnpm 11: `pnpm install`, then `pnpm dev`.

- `pnpm check` type-checks, `pnpm build` builds, `pnpm test` runs the browser and accessibility tests (needs Chrome).
- Components are in `src/lib/ui`, their docs entries in `src/lib/docs/components.ts`, the site in `src/routes`.
- The `sinaui-cli` package is in `cli/`. It reads components from the live site, so new ones need no new release. Publish it only when the command itself changes: `cd cli && npm publish`.
- The product name is set in `src/lib/brand.ts`.
- All text uses [Timeless Sans](https://www.timeless.co/type), which is licensed and not in this repository. Put `TimelessSansVF.woff2` in `static/fonts/timeless/`. Without it, the system font is used.

## Deployment

Every push to `main` runs the tests, then publishes the site to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, set Pages to "GitHub Actions" once. The font comes from the repository secrets `TIMELESS_1` to `TIMELESS_7`: the file in base64, cut into 45,000-character parts.

## License

[MIT](LICENSE). Timeless Sans, the site's font, has its own license and is not included.
