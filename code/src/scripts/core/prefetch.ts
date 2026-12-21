// Going between the cover and the talks is two pages, and the browser holds the old one frozen on screen until the new
// one can paint. Fetched while the visitor is still on the way to the link, the new page can paint at once.
//
// The page's own address is not enough: its script and stylesheet are what it waits for. The build writes them on the
// link (data-prefetch, astro.config.mjs), because their names carry a hash this page cannot know.

/** The page and the files it waits for, each once. */
export function filesFor(page: string, written: string | undefined): string[] {
  const files = (written ?? '').split(/\s+/).filter((file) => file !== '');
  return [...new Set([page, ...files])];
}

/** Fetches what the link leads to as soon as somebody looks like going there. Only once: the browser keeps it. */
export function fetchOnTheWay(link: HTMLAnchorElement): void {
  let isFetched = false;
  const fetchAll = (): void => {
    if (isFetched) return;
    isFetched = true;
    for (const file of filesFor(link.href, link.dataset['prefetch'])) {
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = file;
      document.head.append(hint);
    }
  };
  for (const intent of ['pointerenter', 'pointerdown', 'focus']) link.addEventListener(intent, fetchAll);
}
