# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). A new major version is the only one that changes how a component you already use works.

## [Unreleased]

### Added

- Accordion: `padded` puts space beside the words, so in a card the lines reach its edges.
- Navigation menu: a link's `icon` can be larger than the usual 20px, like a colored disc, and the snippet gets the link, so one can draw them all.
- Data table: `pageSizes` lets people choose how many rows a page has.
- Sidebar: with `inset`, `fade` fades the page out at the top and bottom while there is more to scroll to.
- Pagination: `words.number` writes the page numbers, for languages with digits of their own.
- `words.ts` holds every word the components say on their own, like "Close" and "Next page". Replace them once for another language.
- Data table: `onopen` makes a row open something, from a click anywhere in it or its first cell on the keyboard.
- Drawer: `wide` gives a record or a longer form more room, and `trigger` can be left out when something else opens it.
- Popover: `iconOnly` hides the button's text but keeps it as the name, and `wide` gives a list more room.
- Button: `variant="danger"` is red, for the button that deletes. `--kit-on-danger` is its text.
- Confirm dialog: `danger` makes its button red.
- Combobox: `find` asks your server for what was typed, for lists too long to send.
- Sidebar: an item's `icon` snippet gets the item, so one snippet can draw every icon.
- Sidebar: `inset` puts the page in a rounded panel on a gray frame.
- Radio group: `grid` puts cards side by side where there is room.
- Radio group: `mark="check"` shows only a check at the end of the chosen option, with no empty circles beside the others.
- Size: `data-density="compact"` or `"roomy"` on the `html` element makes everything smaller or larger together: text, icons, fields, padding and gaps. With a finger, compact stays normal.
- `--kit-pad` and `--kit-gap` set the padding beside words and the gap to an icon or a label, in every component.
- NumberField: `locale` sets how digits group, like 4,20,000 with "en-IN".
- NumberField, PasswordField: `placeholder` shows an example while it is empty.
- Sidebar: `muted` makes the names smaller and softer, so the page stands out more than the list.
- Sidebar: `hideCollapseLabel` leaves only the icon on the button that folds it, and puts it on the same row as the footer.
- Card: `icon` puts a logo or an icon before the title.
- Menu: an item with `choices` is a setting, with one icon for each choice, like a theme.
- Dialog: `wide` gives a longer form more room.
- Buttons take the `wide` look, which fills the space they stand in.

### Changed

- What people type in a field is 14px, the same as in a select and on a button. With a finger it stays 16px. Set `--kit-field-text` for another size.
- Corners follow the height: small buttons, badges, chips and ConfirmMorph get a smaller share of `--kit-radius`, large buttons a larger one, so none of them turns into a pill.
- Badge: `dot="live"` is a small spinner now, not a pulsing dot.

### Fixed

- Data table: on a phone, the message in an empty table is all in view, and in a right-to-left page the first column stays on the right.
- Dialog, Confirm dialog, Command palette: they open in the center in apps whose reset takes away every margin, like Tailwind's. Before, they opened in the top corner.
- A button with only an icon is square at the normal size too. It was 8px narrower than it was tall.
- Timeline: the dot of a plain event sits in line with its title.
- Sidebar: items that open near the bottom scroll into view, and the list starts at the current page.
- Data table: a row added to the same list, or changed in it, shows at once. Before, only a whole new list did.

## [1.0.0] - 2026-12-26

Sixty components, ready to build on. From here on, how they are used stays the same until 2.0.

### Added

- Sidebar for apps: folds to icons, opens items inside items, and becomes a drawer on phones.
- Navigation menu for websites: one panel glides between the buttons, and phones get a drawer.
- Chart: lines, areas and bars, stacked or side by side. Read the numbers by pointer, by keyboard or as a table. Built on TanStack Charts.
- Calendar: always open, for one day, a range or several days, with up to three months side by side.
- Time field: type a time part by part, on a 12 or 24-hour clock.
- Carousel: swipe, press or use the keys, with one slide or several, and it can turn by itself.
- Tree view: folders in folders, with checkboxes if you want them.
- Timeline: a history, or an order on its way.
- Card, empty state, toggle, rating, keyboard key, spinner and divider.
- `--kit-series-1` to `--kit-series-3` set the colors of a chart.
- Data table: sort, search, choose rows and page through them. Ten thousand rows scroll smoothly, and it can leave the work to your server. Built on TanStack Table and TanStack Virtual.
- Checkbox: `hideLabel` keeps its label for screen readers only.
- Every component page shows how to install by hand: the packages, all the files and where they go, for npm, pnpm, yarn and bun.
- Code in the docs is colored, and names the packages it uses with their versions.

### Changed

- Badge: its color says what kind of news it is, blue, green, amber or red, the same in every theme. Only `tone="primary"` follows your accent, and a plain badge is gray. Set the colors with `--kit-info`, `--kit-success` and `--kit-warning`.
- Everything that scrolls fades on every side with more to see, sideways too.

### Fixed

- Drawer: rows as wide as the drawer are no longer cut at the sides.
- Date picker: the name of the month stays on one line on small phones.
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
