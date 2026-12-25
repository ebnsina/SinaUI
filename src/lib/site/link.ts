import { resolve } from '$app/paths';

/** An address on this site. GitHub Pages serves the site from a folder, so a bare "/docs" would leave it. */
export const link = (path: string) => resolve(path as '/');
