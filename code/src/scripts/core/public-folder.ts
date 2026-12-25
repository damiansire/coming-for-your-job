/** A folder of public/, under wherever the page is served from ('/' or the repo's folder on GitHub Pages). */
export const publicFolder = (name: string): string => `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}${name}/`;
