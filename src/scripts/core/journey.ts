// The trip from the cover to the talks, which are two pages. The cover leaves written where everything is, and the talks
// page opens on that same picture and zooms from it into its own. Here is what gets written and the path between the two.

export interface Place {
  readonly x: number;
  readonly y: number;
}

/** A picture of him on his planet under the galaxy, in pixels of the window. */
export interface Sight {
  readonly width: number;
  readonly height: number;
  readonly planet: { readonly at: Place; readonly radius: number; /** How thick its outline is. */ readonly line: number };
  /** Where his feet are, and how tall the box he is drawn in. */
  readonly him: { readonly feet: Place; readonly height: number };
  readonly galaxy: { readonly heart: Place; readonly radius: number; readonly spin: number };
}

const KEY = 'sight';
/** Older than this it is from another visit to the cover, not from the tap that led here. */
const FRESH_MS = 10_000;

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const field = (value: unknown, name: string): unknown => (typeof value === 'object' && value !== null ? Reflect.get(value, name) : undefined);
const isPlace = (value: unknown): value is Place => isNumber(field(value, 'x')) && isNumber(field(value, 'y'));

function isSight(value: unknown): value is Sight {
  const planet = field(value, 'planet');
  const him = field(value, 'him');
  const galaxy = field(value, 'galaxy');
  return (
    [field(value, 'width'), field(value, 'height'), field(planet, 'radius'), field(planet, 'line'), field(him, 'height'), field(galaxy, 'radius'), field(galaxy, 'spin')].every(isNumber) &&
    [field(planet, 'at'), field(him, 'feet'), field(galaxy, 'heart')].every(isPlace)
  );
}

export const writeSight = (sight: Sight, now: number): string => JSON.stringify({ sight, now });

/** What was written, or null when it is missing, broken, old or from a window of another size. */
export function readSight(text: string | null, now: number, width: number, height: number): Sight | null {
  if (text === null) return null;
  let written: unknown;
  try {
    written = JSON.parse(text);
  } catch (error) {
    console.error('The sight left by the cover cannot be read.', error);
    return null;
  }
  const sight = field(written, 'sight');
  const at = field(written, 'now');
  if (!isSight(sight) || !isNumber(at) || now - at > FRESH_MS) return null;
  return sight.width === width && sight.height === height ? sight : null;
}

export const leaveSight = (sight: Sight): void => sessionStorage.setItem(KEY, writeSight(sight, Date.now()));

/** Takes it: a reload must not make the trip again. */
export function takeSight(): Sight | null {
  const text = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return readSight(text, Date.now(), innerWidth, innerHeight);
}

const mix = (from: number, to: number, share: number): number => from + (to - from) * share;
/** Even in scale: every bit of time multiplies the size by the same. */
const grow = (from: number, to: number, share: number): number => from * (to / from) ** share;
const mixPlace = (from: Place, to: Place, share: number): Place => ({ x: mix(from.x, to.x, share), y: mix(from.y, to.y, share) });

/** Where on the planet he stands: the angle from its top, and how far his feet are from its edge. */
function footing({ planet, him }: Sight): { readonly angle: number; readonly gap: number } {
  const dx = him.feet.x - planet.at.x;
  const dy = planet.at.y - him.feet.y;
  return { angle: Math.atan2(dx, dy), gap: Math.hypot(dx, dy) - planet.radius };
}

/** The picture at this share of the way. The planet is placed under his feet, so he never leaves the ground. */
export function between(from: Sight, to: Sight, share: number): Sight {
  const radius = grow(from.planet.radius, to.planet.radius, share);
  const feet = mixPlace(from.him.feet, to.him.feet, share);
  const start = footing(from);
  const end = footing(to);
  const angle = mix(start.angle, end.angle, share);
  const reach = radius + mix(start.gap, end.gap, share);
  return {
    width: to.width,
    height: to.height,
    planet: { at: { x: feet.x - Math.sin(angle) * reach, y: feet.y + Math.cos(angle) * reach }, radius, line: mix(from.planet.line, to.planet.line, share) },
    him: { feet, height: grow(from.him.height, to.him.height, share) },
    galaxy: { heart: mixPlace(from.galaxy.heart, to.galaxy.heart, share), radius: grow(from.galaxy.radius, to.galaxy.radius, share), spin: from.galaxy.spin }
  };
}

/** A drawing's centre and size on screen, from its own units. */
export function onScreen(drawing: SVGGraphicsElement): { readonly at: Place; readonly unit: number } {
  const matrix = drawing.getScreenCTM();
  if (matrix === null) throw new Error('The drawing is not on the page.');
  return { at: { x: matrix.e, y: matrix.f }, unit: matrix.a };
}

/** His feet and height from the box he is drawn in. */
export const standing = (box: DOMRect): Sight['him'] => ({ feet: { x: box.left + box.width / 2, y: box.bottom }, height: box.height });
