# sinaui-cli

Adds [Sina UI](https://ebnsina.github.io/SinaUI/) components to your Svelte 5 project. The code is copied in, so it is yours to change.

```sh
npx sinaui-cli add button
```

The first time, it also adds the stylesheet and the two packages the components need.

| Command | What it does |
| --- | --- |
| `npx sinaui-cli add button dialog` | Adds components, with every file they need |
| `npx sinaui-cli add --all` | Adds everything |
| `npx sinaui-cli list` | Shows what can be added |
| `npx sinaui-cli init` | Adds only the stylesheet and the packages |

| Option | |
| --- | --- |
| `--overwrite` | Replaces files you already have. Without it, yours are kept |
| `--dir <path>` | Where files go. `src/lib/ui` by default |
| `--no-install` | Shows the packages to install instead of installing them |

Needs Node 20 and Svelte 5.33 or newer. See every component live at [ebnsina.github.io/SinaUI](https://ebnsina.github.io/SinaUI/).

MIT licensed.
