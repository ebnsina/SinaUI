import { createHighlighter, escapeHtml } from '@tanstack/highlight/core';
import { css } from '@tanstack/highlight/languages/css';
import { html } from '@tanstack/highlight/languages/html';
import { js } from '@tanstack/highlight/languages/js';
import { shell } from '@tanstack/highlight/languages/shell';
import { svelte } from '@tanstack/highlight/languages/svelte';
import { ts } from '@tanstack/highlight/languages/ts';

const highlighter = createHighlighter({ languages: [css, html, js, shell, svelte, ts] });

export type Language = 'css' | 'html' | 'shell' | 'svelte' | 'ts' | 'text';

/** Colored code as HTML, one .line for each line. A token over several lines is split, so lines can be numbered. */
export function highlight(code: string, lang: Language) {
	const { tokens } = highlighter.tokenize(code, { lang });
	const html = tokens
		.map(({ className, value }) =>
			className
				? value
						.split('\n')
						.map((part) => part && `<span class="t-${className}">${escapeHtml(part)}</span>`)
						.join('\n')
				: escapeHtml(value)
		)
		.join('');
	return html
		.split('\n')
		.map((line) => `<span class="line">${line}\n</span>`)
		.join('');
}
