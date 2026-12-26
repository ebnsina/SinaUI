# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). Before 1.0, a new version can change how a component is used.

## [0.1.1] - 2026-12-26

### Added

- Data table: sort, search, choose rows and page through them. Ten thousand rows scroll smoothly, and it can leave the work to your server. Built on TanStack Table and TanStack Virtual.
- Checkbox: `hideLabel` keeps its label for screen readers only.
- Every component page shows how to install by hand: the packages, all the files and where they go, for npm, pnpm, yarn and bun.
- Code in the docs is colored, and names the packages it uses with their versions.

### Changed

- Badge: its color says what kind of news it is, blue, green, amber or red, the same in every theme. Only `tone="primary"` follows your accent, and a plain badge is gray. Set the colors with `--kit-info`, `--kit-success` and `--kit-warning`.
- Everything that scrolls fades on every side with more to see, sideways too.

### Fixed

- Tabs: the marker shows on tabs that were out of view, and a half hidden tab slides all the way in when you pick it.
- The command installs the packages of each component you add, not only the two that all of them share.

## [0.1.0] - 2026-12-26

The first version, for trying out.

### Added

- 44 components for Svelte 5: actions, inputs, layers and content.
- `npx sinaui-cli add button` puts a component in your project with every file, style and package it needs. `list`, `init`, `--all`, `--overwrite` and `--dir` too.
- Light and dark themes, seven ready accent colors, and one setting for corners. Everything is set in `kit.css`.
- Springy movement in plain CSS. It goes away for people who ask for less motion.
- Keyboard and screen reader support that follows the WAI-ARIA patterns, and 44px targets for fingers.
- A docs page for every component, with live examples and its full source.
- For coding agents: every page as Markdown, `llms.txt` and an agent skill.
