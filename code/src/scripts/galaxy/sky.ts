// The sky: one canvas of printed dots that can be a galaxy, a face or a name. It knows nothing about the talk. It is
// told which shape to take and where the words are, and it moves every star there without ever cutting.
//
// A star's place has two owners that never touch each other: the shape (a blend from wherever it was to wherever it
// belongs, plus the clearing the words open) and the push (a spring the pointer and the taps add speed to).

import { gsap, isPressRunning } from '../core/motion';
import { hash, hashBetween } from '../core/seed';
import { tokens, type TokenName } from '../core/tokens';
import { HIS_LINE, type Picture } from '../../content/galaxy-talk';
import { glintAt, glints, grainOf, NAME_SHARE, shineAt, type Grain, type Polar, type Room } from './epilogue';
import { trade } from './flow';
import { fingerOf, handAt, type Finger, type Grip } from './hand';
import { createLights, type Around, type Start } from './lights';
import { farthest, spreadAt, type Disc, type Moment } from './ride';
import { boxOf, extentOf } from './room';
import { arrowDots, CLEARING_REACH, clearedDistance, easeInOut, isAfraid, orbitOf, seen, type Arrow, type Orbit, type Point, type View } from './shapes';
import type { Dot, Ink, Print } from './print';
import { INKS, SCENE, type Play } from './theatre/pen';
import { berthOf, whirlAt, type Berth } from './whirl';

/** 'whirl' is the galaxy turning with him on one of its arms. Everything else is something it draws, or it at rest. */
export type Figure = 'galaxy' | 'whirl' | Printed | Picture;
/** What is made of the dots of a print. A picture is acted out instead. */
export type Printed = 'face' | 'bitter' | 'smile' | 'name';
export type Closeness = 'far' | 'reading' | 'his';

/** What is left of the galaxy once some of its stars have set the name: it opens around it and keeps turning. */
export interface Ring {
  readonly radius: number;
  readonly view: View;
  /** The room it leaves the name, in halves of the name: across and down. */
  readonly room: Point;
  /** Where the lights go in it, in the order they are tied. */
  readonly lights: readonly Polar[];
  /** What a light leaves over and under what it says, before anything else that can be read. */
  readonly air: number;
}

export interface Geometry {
  readonly width: number;
  readonly height: number;
  /** The heart of the galaxy on screen, and its radius. */
  readonly heart: Point;
  readonly radius: number;
  readonly face: { readonly at: Point; readonly height: number };
  readonly name: { readonly at: Point; readonly width: number; readonly ring: Ring };
  readonly scene: { readonly at: Point; readonly height: number };
  /** Where the one light that is his rests when the camera goes in on it. */
  readonly his: Point;
  /** What the lights around it line up into, so nobody has to look for it. */
  readonly arrow: Arrow;
}

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** What the lights say when the camera is close enough to read them: large, far from each other and one after another. */
export interface Writing {
  readonly common: readonly string[];
  /** The ones that stand out. Each is written once. */
  readonly rare: readonly string[];
  /** Plain ones are written next to the light they come from, like his. Fear takes the place of its light. */
  readonly tone: 'plain' | 'fear';
}

/** He is being carried: around where, how far along they are, and for how many seconds. */
export interface Ride {
  readonly disc: Disc;
  readonly moment: Moment;
  readonly seconds: number;
}

/** A colour coming over the sky: from where, how far it has got, and the colour of its edge. */
export interface Tide {
  readonly from: Point;
  readonly ink: TokenName;
  readonly edge: TokenName | null;
  readonly spread: number;
}

export interface SkyHandle {
  /** Where things go now. Cheap while the canvas keeps its size, so a zoom can call it on every frame. */
  resize(geometry: Geometry): void;
  /**
   * The same screen with the drawings somewhere else. The stars of what is up travel there instead of jumping. When something
   * else is about to come up they do not: that one takes them.
   */
  move(geometry: Geometry, stays: boolean): void;
  /** How far the galaxy has turned. A sky made with it goes on from there. */
  spin(): number;
  /** How many dots a figure can be printed with. Known after the first resize. */
  dotsPerFigure(): number;
  /** The name gets fewer: the rest stay as the galaxy around it. */
  dotsForTheName(): number;
  /** Hands over a figure's dots once they are printed. */
  learn(figure: Printed, print: Print): void;
  /** Hands over something he tells, once every star knows its part in it. */
  stage(picture: Picture, play: Play): void;
  show(figure: Figure, closeness: Closeness, writing: Writing): void;
  /** What the lights around the name say: what other people look forward to and what this visitor left. Say it before show(). */
  lights(common: readonly string[], own: readonly string[]): void;
  /** What a visitor has just written leaves as a star, goes round him, then round the name, and joins the lights. The whole sky notices. */
  receive(text: string, start: () => Start, landed: () => void): void;
  /** Where that star is while it is on its way. */
  traveller(): Point | null;
  /** Where the whirl has him right now, on every frame of the ride. Null once it is over. */
  carry(ride: Ride | null): void;
  /** Her hand, with him in it, on every frame she has him. Null, and there is none. */
  hold(grip: Grip | null): void;
  /** The next sky, while it comes. Null once the page has its colour. */
  tint(tide: Tide | null): void;
  /** How fast the far stars go by, in heights of the screen per second, and how much faster than usual the galaxy turns. */
  blow(wind: Point, whirling: number): void;
  /** The colour of the page under all this. The holes of what the stars draw are made of it. */
  under(colour: TokenName): void;
  /** Her lights go out all at once, and come back. */
  goOut(): void;
  /** How long until everything it was asked for is drawn and still, in seconds. */
  settlesIn(): number;
  /** Where the page prints its own text. Stars shrink to nothing there. Say it before show(), which lays words around it. */
  keepQuiet(boxes: readonly Box[], solid: readonly Box[]): void;
  /** Turns this share of the galaxy red. With the few showing, the lights that never turn grow to be counted. */
  frighten(fear: number, showTheFew: boolean): void;
  /** Opens a clearing for words, or closes it with null. */
  clear(box: Box | null): void;
  /** How loud the galaxy is talking, 0 to 1. Its stars swell with it, and a face moves its mouth. */
  voice(level: number): void;
  /** A wave of bigger dots from the heart outwards: the galaxy is speaking. */
  speak(): void;
  /** A shudder through the whole figure. */
  shudder(): void;
  /** Dots that leave this point on screen and go up to the figure's mouth. */
  pour(from: () => Point | null): void;
  push(x: number, y: number, strength: number): void;
  pointAt(point: Point | null): void;
  dispose(): void;
}

interface Words {
  readonly text: string;
  readonly tone: 'plain' | 'fear' | 'hope';
  readonly px: number;
  /** When it comes in, in seconds from the moment the camera gets close. */
  readonly from: number;
}

interface Star {
  readonly key: number;
  /** Far stars never join a figure: they are the sky behind it. */
  readonly far: boolean;
  readonly orbit: Orbit;
  readonly delay: number;
  readonly size: number;
  readonly homeInk: Ink;
  /** How it looks when it is part of the name. */
  readonly grain: Grain;
  /** Its place while they carry him. */
  readonly berth: Berth;
  /** Where it set off from, in pixels, and how it looked. */
  fromX: number;
  fromY: number;
  fromSize: number;
  fromInk: Ink;
  wasOnTop: boolean;
  /** Where it was last drawn, before the push, and how fast it was going there, in pixels per second. */
  x: number;
  y: number;
  paceX: number;
  paceY: number;
  /** How fast it was going when it set off. */
  goesX: number;
  goesY: number;
  /** When it sets off, as a share of the waiting. */
  waits: number;
  drawnSize: number;
  ink: Ink;
  /** Part of something that moves over the rest of its drawing, so it is printed after it. */
  onTop: boolean;
  /** It goes over him, on the other canvas. */
  isInFront: boolean;
  /** From where it is to where its trail ends. Zero, and it has none. */
  tailX: number;
  tailY: number;
  pushX: number;
  pushY: number;
  speedX: number;
  speedY: number;
  words: Words | null;
  /** Its place in the arrow that points at his light, for the ones that make it. */
  arrow: Point | null;
}

interface Drop {
  readonly key: number;
  age: number;
}

/** A star of her hand, and where it is on this frame. */
interface Holding {
  readonly finger: Finger;
  readonly ink: Ink;
  x: number;
  y: number;
  size: number;
  isInFront: boolean;
}

/** Every ink twice, the second time for what goes over the rest of its drawing. */
const PASSES: readonly Ink[] = [...INKS, ...INKS];
const PASS_OF = new Map(INKS.map((ink, pass) => [ink, pass]));
// Not one of the two inks on purpose: the orange is already the planet and the heart, and fear has to look like neither.
const RED = '#FF2A3C';
/** The lights fear never reaches. */
const FEARLESS_SHARE = 0.012;
const FEW_GROWTH = 5;
const FAR_SHARE = 0.11;
// The rest of the stars, less a margin: a screen never prints exactly the number of dots it was asked for.
const FIGURE_SHARE = 0.83;
// Enough for a face two hundred units tall to keep its smile.
const STARS = { min: 4600, max: 9500, pixelsEach: 190 } as const;
const SPIN_PER_SECOND = 0.022;
/** On the last screen there is no hurry. */
const LAST_SPIN = 0.35;
/** Of the far stars, the ones so far away that at night they are only blue, and how much bigger that lets them be. */
const DUSK = { share: 0.42, growth: 1.7 } as const;
/** How much the stars of the name come and go, and grow as the light goes along it. The light leans like handwriting. */
const NAME_LIGHT = { twinkle: 0.3, shine: 0.28, slant: -0.05 } as const;
/** The galaxy around the name: the size of its dots, and how uneven the edge it leaves around it. */
const RING_LOOK = { dot: 0.86, fray: 0.16 } as const;
/** What a light keeps between what it says and whatever can be read beside it, and the edge of the screen. */
const LIGHT_GAP = 10;
const EDGE_OF_LIGHTS = 12;
/** The stars of her hand: how many for him at this height, in pixels, the least there are, and how big next to the galaxy's. */
const HAND = { stars: 900, tall: 380, fewest: 0.5, dot: 1.15, last: 0.12 } as const;
/**
 * The far stars going by: how fast the farthest go and how much faster the nearest, in winds. Past some speed they leave a
 * trail, as long as what they go through in this many seconds. They come in from this far out of the screen.
 */
const PASSING = { slowest: 0.4, spread: 0.9, trailFrom: 0.3, trailSeconds: 0.055, margin: 24 } as const;
/** How much of her light goes when it goes out. */
const OUT = 0.88;
/** How far down the sky goes when they take him up from his planet, for the nearest of the far stars and for the farthest. */
const RISING = { near: 0.42, far: 0.12 } as const;
/** The colours he goes through: what is between two dots of them, in dot units, and how big each gets to be. Past a half they touch. */
const SPREAD = { pitch: 34, dot: 0.53, leads: 0.075 } as const;
/** The dots of a trail, as shares of the way to its end and of the size of the star. */
const TRAIL = [[0.34, 0.74], [0.67, 0.5], [1, 0.3]] as const;
const TRAVEL_SECONDS = 1.35;
/** The wishes come one after another, so each one has to be standing before the next is named. */
const PICTURE_TRAVEL_SECONDS = 1;
/** What happens in a picture waits this long for its stars to be there. */
export const CURTAIN_SECONDS = 0.4;
/** A star that sets off keeps what it had for a moment: for how long, and no faster than this, in pixels per second. */
const MOMENTUM = { seconds: 0.24, most: 1400 } as const;
/** How much of the waiting is a wave that goes through the whole drawing. The rest is each star's own. */
const WAVE_SHARE = 0.68;
/** The same when it opens where words are about to be. What is left of a drawing cannot hang there for long. */
const OPENING_SHARE = 0.36;
/** The wave is over when it gets to this share of the stars. The few that are farther set off with the last ones. */
const WAVE_REACH = 0.94;
const DELAY_SHARE = 0.45;
const SWIRL = 0.16;
const CLOSE_UP = 5.2;
const PUSH = { stiffness: 46, damping: 8, pointerReach: 105, pointerForce: 900, tapReach: 340 } as const;
const COMPANY_RADIUS = 0.14;
const CANDIDATES = 40;
/** The arrow to his light: how far apart its dots are, how big, how far it nudges and how often, in the galaxy's dot units. */
const ARROW = { pitch: 7.4, dot: 2.9, nudge: 5, rate: 0.8, forms: 1.2, scatters: 0.5, delay: 0.45 } as const;
const WORDS_PX = 14;
/** The ones that are told are read one at a time, so they get a size to be read at. */
const TOLD_PX = 22;
const TOLD_PX_NARROW = 16;
const PLAIN_PX = 17;
const PLAIN_PX_NARROW = 14;
/** The light a plain line comes from, in font sizes: how big, and how far from its words. */
const LAMP = { radius: 0.36, gap: 0.6 } as const;
/** On a phone any more room than this between told lines is room another one needs. */
const ENOUGH_ROOM_NARROW = 9;
/** A letter of the page's mono, in font sizes. */
const MONO_ADVANCE = 0.6;
/** From here on, Japanese among them, a letter takes a whole font size. */
const FIRST_WIDE_LETTER = '\u2E80';
/** Clear space around each line, in font sizes. Fear leaves less, because there is so much of it. */
const WORDS_GAP = { x: 2.2, y: 1.9 } as const;
/** Lines keep this far from the edge, so the slow turn of the sky does not carry them off. */
const VIEW_EDGE = 22;
const NARROW = 700;
// The red of the dots cannot be read on this blue. This is as far from white as it goes and still reads at a glance.
const FEAR_TEXT = '#FFC2BC';
/** When the fears start coming in, how often, and the pause before whatever is not fear. */
const TELLING = { start: 0.7, every: 0.85, everyPlain: 0.4, beforeHope: 0.7, fade: 0.4 } as const;
/** With something to read among them the lights step back. Around plain lines they are only dust, or nobody would know which ones speak. */
const TOLD_DOTS = { plain: 0.3, fear: 0.62 } as const;
const HELD_SPEED = 0.5;
/** A pointer that is not going anywhere lets go of the stars, in seconds: it would leave a hole in what they draw. */
const POINTER_RESTS = { after: 0.25, seconds: 0.6 } as const;
/** A picture goes out star by star where words are about to be, in the order they set off: over how long, and how long each takes, in seconds. */
const HUSH = { spread: 0.5, seconds: 0.2 } as const;
/** With fewer stars than this in them, words are not in the way of a drawing. */
const IN_THE_WAY = 30;
const MAX_STEP = 0.034;
const SPEAK_SECONDS = 1.1;
/** How much bigger a wave makes the dots it goes by. The ones of the name touch already: any more and the letters are blots. */
const WAVE = { swells: 0.75, name: 0.3 } as const;
const DROPS = 130;
const DROP_SECONDS = 1.25;
const MAX_DPR = 2;
/** Smaller than this, in pixels, nobody sees it. */
const SEEN_SIZE = 0.35;
/** Dot radius in grid steps. Past a half the dots touch, which lets the ink win over the sky behind it. */
const DOT_FILL = 0.57;
/** How far from printed text the stars start to shrink. Around words that open a picture some start much earlier, or the hole would be a box. */
const QUIET_EDGE = 14;
const FRAYED_EDGE = 90;
const MONO = '"IBM Plex Mono", ui-monospace, Consolas, monospace';
/** The mouth of the printed face, from its middle, in face heights. */
const MOUTH: Point = { x: 0.18, y: 0.34 };
/** How far the jaw drops on the loudest word, how wide the mouth is and where the chin holds still, in face heights. */
const JAW = { drop: 0.06, width: 0.12, chin: 0.5 } as const;
const SWELL = 0.55;

/** Where a star is and how it looks and moves: all there is to it for whoever looks. */
type Looks = Pick<Star, 'x' | 'y' | 'drawnSize' | 'ink' | 'onTop' | 'paceX' | 'paceY' | 'pushX' | 'pushY' | 'speedX' | 'speedY'>;

/** How far a place is from a box. Inside it is below zero, down to the line that goes along the middle of it. */
function outside({ left, top, width, height }: Box, x: number, y: number): number {
  const dx = Math.max(left - x, x - left - width);
  const dy = Math.max(top - y, y - top - height);
  return dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
}

function takeOver(star: Star, { x, y, drawnSize, ink, onTop, paceX, paceY, pushX, pushY, speedX, speedY }: Looks): void {
  star.x = x;
  star.y = y;
  star.drawnSize = drawnSize;
  star.ink = ink;
  star.onTop = onTop;
  star.paceX = paceX;
  star.paceY = paceY;
  star.pushX = pushX;
  star.pushY = pushY;
  star.speedX = speedX;
  star.speedY = speedY;
}

/** The second canvas goes over him, for the few stars that pass on this side of him. Without one they all go behind. */
export function createSky(canvas: HTMLCanvasElement, options: { readonly still: boolean; readonly spin?: number; readonly over?: HTMLCanvasElement }): SkyHandle {
  const context = canvas.getContext('2d');
  if (context === null) throw new Error('The sky needs a 2D canvas');
  const over = options.over?.getContext('2d') ?? null;
  const token = tokens();
  /** All of them stay as they are but the blue, which is whatever the page has under the drawings. */
  const colour: Record<Ink, string> = { paper: token.paper, orange: token.orange, over: token.over, pale: token['on-blue-2'], red: RED, canary: token.canary, blue: token.blue };
  const lights = createLights(context, { still: options.still, star: token.canary, words: token.paper, font: MONO, over });

  let geometry: Geometry | null = null;
  let stars: readonly Star[] = [];
  let hisStar: Star | null = null;
  /** The few that flash on the last screen. */
  let flashing: readonly Star[] = [];
  /** Where the name has ink, in its own units, once it is printed. */
  let nameInk: Box | null = null;
  let figure: Figure = 'galaxy';
  let closeness: Closeness = 'far';
  let spin = options.spin ?? 0.4;
  // The only clock. Everything that moves by itself derives from it, so stopping it stops the whole sky.
  let clock = 0;
  let travel = 1;
  let dirty = true;
  let ringing = false;
  /** Where the wave comes from, when it is not from the middle of what is up. */
  let waveFrom: Point | null = null;
  let loudness = 0;
  let pointer: Point | null = null;
  let pointerRested = 0;
  let drops: Drop[] = [];
  let pourFrom: (() => Point | null) | null = null;
  let quiet: readonly Box[] = [];
  /** What stands in front of the sky. Stars may pass behind it, but nothing can be read there. */
  let inFront: readonly Box[] = [];
  let ride: Ride | null = null;
  let grip: Grip | null = null;
  let tide: Tide | null = null;
  let wind: Point = { x: 0, y: 0 };
  let whirling = 0;
  /** How far the far stars have gone by, in heights of the screen. */
  const passed = { x: 0, y: 0 };
  const hand = Array.from({ length: HAND.stars }, (_, key): Holding => {
    const roll = hash(key + 0.51);
    return { finger: fingerOf(key), ink: roll < 0.24 ? 'canary' : roll < 0.46 ? 'pale' : 'paper', x: 0, y: 0, size: 0, isInFront: false };
  });
  const prints = new Map<Figure, Print>();
  const plays = new Map<Figure, Play>();
  /** What the stars are playing, and when it began. */
  let acting: { readonly play: Play; readonly began: number } | null = null;
  /** They come from a picture. */
  let wasPlaying = false;

  // Everything GSAP eases lives here. The draw only reads it. A wave below zero is no wave.
  const camera = { zoom: 0, words: 0, his: 0, arrow: 0, open: 0, wave: -1, shake: 0, fear: 0, few: 0, told: 0, out: 0 };
  const clearing = { x: 0, y: 0, rx: 1, ry: 1 };
  /** Where the clearing is going, or null when it is closing. Words are laid out around it before it gets there. */
  let clearingAhead: typeof clearing | null = null;
  let writing: Writing = { common: [], rare: [], tone: 'plain' };

  const populate = (count: number): void => {
    stars = Array.from({ length: count }, (_, key): Star => {
      const orbit = orbitOf(key);
      const far = key < count * FAR_SHARE;
      const roll = hash(key + 0.91);
      const nearCore = Math.max(0, 1 - orbit.radius / 0.42);
      const galaxyInk: Ink = hash(key + 0.97) < 0.07 + nearCore * 0.75 ? 'orange' : roll < 0.16 ? 'pale' : 'paper';
      const homeInk: Ink = far ? (roll < 0.7 ? 'pale' : 'paper') : galaxyInk;
      return {
        key,
        far,
        orbit,
        delay: hash(key + 0.19),
        size: far ? hashBetween(key + 0.29, 0.5, 1.2) : 0.55 + Math.pow(roll, 3) * 2.2 + nearCore * 0.7,
        homeInk,
        grain: grainOf(key),
        berth: berthOf(key),
        fromX: 0,
        fromY: 0,
        fromSize: 0,
        fromInk: homeInk,
        wasOnTop: false,
        x: 0,
        y: 0,
        paceX: 0,
        paceY: 0,
        goesX: 0,
        goesY: 0,
        waits: 0,
        drawnSize: 0,
        ink: homeInk,
        onTop: false,
        isInFront: false,
        tailX: 0,
        tailY: 0,
        pushX: 0,
        pushY: 0,
        speedX: 0,
        speedY: 0,
        words: null,
        arrow: null
      };
    });
    flashing = stars.filter(({ key }) => glints(key));
    // His light: away from the middle, so the camera has somewhere to go, and in company, so there is something to
    // read when it gets there.
    const company = (star: Star): number => {
      const here = seen(star.orbit, 0);
      let near = 0;
      for (const other of stars) {
        if (other.far) continue;
        const there = seen(other.orbit, 0);
        if (Math.hypot(there.x - here.x, there.y - here.y) < COMPANY_RADIUS) near += 1;
      }
      return near;
    };
    const candidates = stars.filter((star) => !star.far && star.orbit.radius > 0.4 && star.orbit.radius < 0.6).slice(0, CANDIDATES);
    let most = -1;
    for (const star of candidates) {
      const near = company(star);
      if (near <= most) continue;
      most = near;
      hisStar = star;
    }
  };

  /** Dot size follows the galaxy's, or a small phone gets moire and a wide screen gets dust. */
  const unit = (g: Geometry): number => Math.max(0.85, Math.min(1.9, g.radius / 520));

  const galaxyPlace = (star: Star, g: Geometry, zoom: number): Point => {
    const p = seen(star.orbit, spin);
    const x = g.heart.x + p.x * g.radius;
    const y = g.heart.y + p.y * g.radius;
    if (zoom === 0 || hisStar === null) return { x, y };
    const focus = seen(hisStar.orbit, spin);
    const focusX = g.heart.x + focus.x * g.radius;
    const focusY = g.heart.y + focus.y * g.radius;
    const scale = 1 + (CLOSE_UP - 1) * zoom;
    return {
      x: focusX + (g.his.x - focusX) * zoom + (x - focusX) * scale,
      y: focusY + (g.his.y - focusY) * zoom + (y - focusY) * scale
    };
  };

  // Reused for every star of every frame, so thousands of them do not allocate an object each.
  const target: Pick<Star, 'x' | 'y' | 'ink' | 'onTop' | 'isInFront' | 'tailX' | 'tailY'> & { size: number } = { x: 0, y: 0, size: 0, ink: 'paper', onTop: false, isInFront: false, tailX: 0, tailY: 0 };

  /** Behind everything, and going by. Whatever leaves on one side comes in on the other. */
  const aimAtTheFarSky = (star: Star, g: Geometry, size: number, down = 0): void => {
    const speed = (PASSING.slowest + PASSING.spread * star.delay) * g.height;
    const width = g.width + PASSING.margin * 2;
    const height = g.height + PASSING.margin * 2;
    const across = hash(star.key + 0.07) + (passed.x * speed) / width;
    const along = hash(star.key + 0.13) + (passed.y * speed + down) / height;
    target.x = (across - Math.floor(across)) * width - PASSING.margin;
    target.y = (along - Math.floor(along)) * height - PASSING.margin;
    target.size = size;
    target.ink = star.homeInk;
    const blown = Math.hypot(wind.x, wind.y);
    if (blown <= PASSING.trailFrom) return;
    const trail = -speed * PASSING.trailSeconds * (1 - PASSING.trailFrom / blown);
    target.tailX = wind.x * trail;
    target.tailY = wind.y * trail;
  };

  const isFace = (): boolean => figure === 'face' || figure === 'bitter' || figure === 'smile';

  const frameOf = (shown: Figure, print: Print, g: Geometry): { readonly at: Point; readonly height: number } =>
    shown === 'name' ? { at: g.name.at, height: g.name.width / print.aspect } : g.face;

  /** What is under the mouth goes down with the voice, less and less until the chin, so it opens and the jaw stays on. */
  const jawDrop = (dot: Dot): number => {
    if (loudness === 0 || !isFace() || dot.y < MOUTH.y || dot.y > JAW.chin) return 0;
    const aside = (dot.x - MOUTH.x) / JAW.width;
    return loudness * JAW.drop * Math.exp(-aside * aside * 2) * (1 - (dot.y - MOUTH.y) / (JAW.chin - MOUTH.y));
  };

  /** The first of the stars that are not far. They are the ones that draw. */
  const firstNear = (): number => Math.ceil(stars.length * FAR_SHARE);
  /** The dot of a figure that is this star's, if there are enough for it to have one. */
  const dotOf = (star: Star, print: Print): Dot | undefined => print.dots[star.key - firstNear()];

  /** How far into the arrow this star is, 0 to 1. They do not all set off at once. */
  const inArrow = (star: Star): number =>
    star.arrow === null || camera.arrow === 0 ? 0 : easeInOut(Math.min(1, Math.max(0, (camera.arrow - star.delay * ARROW.delay) / (1 - ARROW.delay))));

  /** Takes target from the star's place in the galaxy to its place in the arrow. */
  const lineUp = (star: Star, g: Geometry, scale: number): void => {
    const share = inArrow(star);
    if (share === 0 || star.arrow === null) return;
    const nudge = Math.sin(clock * Math.PI * 2 * ARROW.rate) * ARROW.nudge * scale;
    target.x += (star.arrow.x + g.arrow.towards.x * nudge - target.x) * share;
    target.y += (star.arrow.y + g.arrow.towards.y * nudge - target.y) * share;
    target.size += (ARROW.dot * scale - target.size) * share;
    if (share > 0.5) target.ink = 'orange';
  };

  /** Where the name has ink on screen, or null until it is printed. */
  const nameBox = (g: Geometry): Box | null => {
    const print = prints.get('name');
    return print === undefined || nameInk === null ? null : boxOf(frameOf('name', print, g), nameInk);
  };

  /** The room the galaxy leaves the name. Worked out once for every place the name goes to. */
  let nameRoom: Room | null = null;
  const makeRoomForTheName = (): void => {
    const ink = geometry === null ? null : nameBox(geometry);
    if (geometry === null || ink === null) return;
    const { room } = geometry.name.ring;
    nameRoom = { x: ink.left + ink.width / 2, y: ink.top + ink.height / 2, rx: (ink.width / 2) * room.x, ry: (ink.height / 2) * room.y };
  };

  /** A place of the galaxy around the name. Its inner edge is a little further out for some stars than for others. */
  const ringPlace = (orbit: Orbit, g: Geometry, room: Room, seed: number): Point => {
    const { radius, view } = g.name.ring;
    const p = seen(orbit, spin, view);
    const fray = 1 + seed * RING_LOOK.fray;
    return outOf({ x: room.x, y: room.y, rx: room.rx * fray, ry: room.ry * fray }, 1, room.x + p.x * radius, room.y + p.y * radius, seed);
  };

  const aimAtTheRing = (star: Star, g: Geometry, room: Room, scale: number): void => {
    const place = ringPlace(star.orbit, g, room, star.delay);
    target.x = place.x;
    target.y = place.y;
    target.size = star.size * scale * RING_LOOK.dot;
    target.ink = star.homeInk;
  };

  /** Takes target from ink to starlight: each dot of the name with its own size and colour, and a light that goes along it. */
  const setInStars = ({ grain, delay }: Star, dot: Dot, print: Print, pitch: number): void => {
    const twinkle = grain.twinkle === 0 ? 0 : Math.sin((clock * grain.twinkle + delay) * Math.PI * 2) * NAME_LIGHT.twinkle;
    const shine = options.still ? 0 : shineAt(dot.x / print.aspect + dot.y * NAME_LIGHT.slant, clock) * NAME_LIGHT.shine;
    target.x += grain.x * pitch;
    target.y += grain.y * pitch;
    target.size *= grain.size * (1 + twinkle + shine);
    target.ink = grain.ink;
  };

  /** He is standing on some of them, and the rest go round with him. What is orange would be lost in the orange he goes through. */
  const aimAtTheWhirl = (star: Star, { disc, moment, seconds }: Ride, scale: number): void => {
    const { x, y, near, shown, tail, isInFront } = whirlAt(star.berth, disc, moment, seconds);
    target.x = x;
    target.y = y;
    target.isInFront = isInFront;
    target.size = star.berth.size * scale * shown * (near / disc.near) ** 0.8;
    target.ink = star.homeInk === 'orange' ? 'canary' : star.homeInk;
    if (tail === null) return;
    target.tailX = tail.x - x;
    target.tailY = tail.y - y;
  };

  /** The far stars go down as he goes up. */
  const downFrom = ({ delay }: Star, g: Geometry, { sunk }: Moment): number => (RISING.far + (RISING.near - RISING.far) * delay) * sunk * g.height;

  /** Fills target with where this star belongs right now. */
  const aim = (star: Star, g: Geometry): void => {
    const scale = unit(g);
    target.onTop = false;
    target.isInFront = false;
    target.tailX = 0;
    target.tailY = 0;
    const riding = figure === 'whirl' ? ride : null;
    if (riding !== null && !star.far) {
      aimAtTheWhirl(star, riding, scale);
      return;
    }
    if (star.far) {
      aimAtTheFarSky(star, g, star.size * scale, riding === null ? 0 : downFrom(star, g, riding.moment));
      if (figure === 'name' && star.delay < DUSK.share) {
        target.size *= DUSK.growth;
        target.ink = 'blue';
      }
      return;
    }
    if (acting !== null) {
      const slot = star.key - firstNear();
      if (slot >= acting.play.count) {
        aimAtTheFarSky(star, g, star.size * scale * 0.7);
        return;
      }
      const { play } = acting;
      const { at, height } = g.scene;
      const size = height / SCENE.height;
      const shake = camera.shake * Math.sin(clock * 57 + (play.y[slot] ?? 0) * 0.016) * 0.022 * height;
      target.x = at.x + ((play.x[slot] ?? 0) - SCENE.width / 2) * size + shake;
      target.y = at.y + ((play.y[slot] ?? 0) - SCENE.height / 2) * size;
      target.size = (play.size[slot] ?? 0) * size;
      target.ink = INKS[play.ink[slot] ?? 0] ?? 'paper';
      target.onTop = slot >= play.over;
      return;
    }
    const print = figure === 'galaxy' ? undefined : prints.get(figure);
    if (print === undefined) {
      const place = galaxyPlace(star, g, camera.zoom);
      target.x = place.x;
      target.y = place.y;
      target.size = star.size * scale * (1 + camera.zoom * 1.5);
      target.ink = star.homeInk;
      lineUp(star, g, scale);
      if (camera.fear === 0) return;
      if (hash(star.key + 0.67) < FEARLESS_SHARE) {
        target.ink = 'paper';
        target.size += camera.few * FEW_GROWTH * scale;
      } else if (isAfraid(star.orbit, star.key, camera.fear)) {
        target.ink = 'red';
      }
      return;
    }
    const dot = dotOf(star, print);
    if (dot === undefined) {
      // Left over once the figure is full. Around the name they are the galaxy it came out of. Around the rest, only sky.
      if (figure === 'name' && nameRoom !== null) aimAtTheRing(star, g, nameRoom, scale);
      else aimAtTheFarSky(star, g, star.size * scale * 0.7);
      return;
    }
    const { at, height } = frameOf(figure, print, g);
    const breath = figure === 'name' ? 0 : Math.sin(clock * 0.8) * 0.007;
    const shake = camera.shake * Math.sin(clock * 57 + dot.y * 7) * 0.022;
    target.x = at.x + (dot.x + shake + dot.y * breath) * height;
    target.y = at.y + (dot.y * (1 + breath) + jawDrop(dot)) * height;
    target.size = print.pitch * height * DOT_FILL;
    target.ink = dot.ink;
    if (figure === 'name') setInStars(star, dot, print, print.pitch * height);
  };

  /** Where a point ends up once the clearing has made its room. */
  const outOf = (room: typeof clearing, open: number, x: number, y: number, seed: number): Point => {
    const dx = (x - room.x) / room.rx;
    const dy = (y - room.y) / room.ry;
    const distance = Math.hypot(dx, dy);
    if (distance >= CLEARING_REACH) return { x, y };
    const to = clearedDistance(distance, open);
    // Dead centre has no way out of its own, so it takes one from the star's seed.
    const angle = distance < 0.001 ? seed * Math.PI * 2 : Math.atan2(dy, dx);
    return { x: room.x + Math.cos(angle) * to * room.rx, y: room.y + Math.sin(angle) * to * room.ry };
  };

  /** Moves a star out of the clearing, in place. Only the galaxy opens up: what it draws is whole until it has melted. */
  const makeWay = (star: Star, there: number): void => {
    if (camera.open === 0) return;
    const isGalaxy = figure === 'galaxy' || figure === 'whirl' ? there : 1 - there;
    if (isGalaxy <= 0) return;
    const place = outOf(clearing, camera.open * (1 - inArrow(star)) * isGalaxy, star.x, star.y, star.delay);
    star.x = place.x;
    star.y = place.y;
  };

  const placeStars = (g: Geometry, dt: number): void => {
    acting?.play.at(options.still ? acting.play.scene.best : Math.max(0, clock - acting.began - CURTAIN_SECONDS));
    // What a star had when it set off wears out.
    const since = travel * travelSeconds();
    const coasts = MOMENTUM.seconds * (1 - Math.exp(-since / MOMENTUM.seconds));
    for (const star of stars) {
      const beforeX = star.x;
      const beforeY = star.y;
      aim(star, g);
      star.isInFront = target.isInFront && over !== null;
      star.tailX = target.tailX;
      star.tailY = target.tailY;
      const t = travel >= 1 ? 1 : easeInOut(Math.min(1, Math.max(0, (travel - star.waits * DELAY_SHARE) / (1 - DELAY_SHARE))));
      if (t >= 1) {
        star.x = target.x;
        star.y = target.y;
        star.drawnSize = target.size;
        star.ink = target.ink;
        star.onTop = target.onTop;
      } else {
        // The far ones are in their place in every figure, and they may be going by fast.
        const moved = star.far ? 1 : t;
        const fromX = star.fromX + star.goesX * coasts;
        const fromY = star.fromY + star.goesY * coasts;
        const dx = target.x - fromX;
        const dy = target.y - fromY;
        const bow = Math.sin(moved * Math.PI) * SWIRL;
        star.x = fromX + dx * moved - dy * bow;
        star.y = fromY + dy * moved + dx * bow;
        star.drawnSize = star.fromSize + (target.size - star.fromSize) * t;
        star.ink = t < 0.5 ? star.fromInk : target.ink;
        star.onTop = t < 0.5 ? star.wasOnTop : target.onTop;
      }
      makeWay(star, t);
      if (dt <= 0) continue;
      star.paceX = (star.x - beforeX) / dt;
      star.paceY = (star.y - beforeY) / dt;
    }
  };

  /** He takes fewer of them the smaller he looks, so they are always as close together. The last ones are small, so none of them comes at once. */
  const placeHand = (g: Geometry): void => {
    const scale = unit(g) * HAND.dot;
    const shown = grip === null ? 0 : HAND.stars * Math.min(1, Math.max(HAND.fewest, (grip.tall * grip.hand) / HAND.tall));
    hand.forEach((star, index) => {
      if (grip === null || index >= shown) {
        star.size = 0;
        return;
      }
      const { x, y, size, isInFront } = handAt(star.finger, grip);
      star.x = x;
      star.y = y;
      star.size = size * scale * Math.min(1, (shown - index) / (shown * HAND.last));
      star.isInFront = isInFront && over !== null;
    });
  };

  const stepPushes = (dt: number): void => {
    ringing = false;
    pointerRested += dt;
    const holds = Math.min(1, Math.max(0, 1 - (pointerRested - POINTER_RESTS.after) / POINTER_RESTS.seconds));
    if (holds === 0) pointer = null;
    for (const star of stars) {
      let held = false;
      if (pointer !== null) {
        const dx = star.x + star.pushX - pointer.x;
        const dy = star.y + star.pushY - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < PUSH.pointerReach && distance > 0.5) {
          held = true;
          const force = (1 - distance / PUSH.pointerReach) * PUSH.pointerForce * holds * dt;
          star.speedX += (dx / distance) * force;
          star.speedY += (dy / distance) * force;
        }
      }
      if (star.pushX === 0 && star.pushY === 0 && star.speedX === 0 && star.speedY === 0) continue;
      star.speedX += (-PUSH.stiffness * star.pushX - PUSH.damping * star.speedX) * dt;
      star.speedY += (-PUSH.stiffness * star.pushY - PUSH.damping * star.speedY) * dt;
      star.pushX += star.speedX * dt;
      star.pushY += star.speedY * dt;
      // A star the pointer still holds must keep its small push, or it would drop it and take it back on every frame.
      if (!held && Math.abs(star.pushX) + Math.abs(star.pushY) + Math.abs(star.speedX) + Math.abs(star.speedY) < 0.05) {
        star.pushX = star.pushY = star.speedX = star.speedY = 0;
      } else if (!held || Math.abs(star.speedX) + Math.abs(star.speedY) > HELD_SPEED) {
        // A star leaning on a resting pointer is not going anywhere, so it is no reason to keep drawing.
        ringing = true;
      }
    }
  };

  const wordsBox = ({ text, px, tone }: Words, x: number, y: number): Box => {
    const width = Array.from(text).reduce((sum, letter) => sum + (letter >= FIRST_WIDE_LETTER ? 1 : MONO_ADVANCE), 0) * px;
    if (tone === 'plain') return { left: x - LAMP.radius * px, top: y - px / 2, width: (LAMP.radius * 2 + LAMP.gap) * px + width, height: px };
    return { left: x - width / 2, top: y - px / 2, width, height: px };
  };

  const touch = (a: Box, b: Box, gapX: number, gapY: number): boolean =>
    a.left < b.left + b.width + gapX && b.left < a.left + a.width + gapX && a.top < b.top + b.height + gapY && b.top < a.top + a.height + gapY;

  /** The clear space between two boxes, in pixels. */
  const between = (a: Box, b: Box): number =>
    Math.hypot(Math.max(0, b.left - a.left - a.width, a.left - b.left - b.width), Math.max(0, b.top - a.top - a.height, a.top - b.top - b.height));

  const arrowBox = ({ arrow: { tip, towards, length } }: Geometry): Box => {
    const tail = { x: tip.x - towards.x * length, y: tip.y - towards.y * length };
    const half = length / 4;
    const left = Math.min(tip.x, tail.x) - Math.abs(towards.y) * half;
    const top = Math.min(tip.y, tail.y) - Math.abs(towards.x) * half;
    return { left, top, width: Math.abs(towards.x) * length + Math.abs(towards.y) * half * 2, height: Math.abs(towards.y) * length + Math.abs(towards.x) * half * 2 };
  };

  /** The arrow takes the lights nearest to it, which also leaves the sky around it empty. None that has a line to carry. */
  const handOutArrow = (g: Geometry): void => {
    for (const star of stars) star.arrow = null;
    const dots = arrowDots(g.arrow, ARROW.pitch * unit(g));
    const { left, top, width, height } = arrowBox(g);
    const middle = { x: left + width / 2, y: top + height / 2 };
    const away = new Map<Star, number>();
    for (const star of stars) {
      if (star.far || star === hisStar || star.words !== null) continue;
      const place = galaxyPlace(star, g, 1);
      away.set(star, Math.hypot(place.x - middle.x, place.y - middle.y));
    }
    const nearest = [...away].sort(([, one], [, other]) => one - other);
    dots.forEach((dot, index) => {
      const star = nearest[index]?.[0];
      if (star !== undefined) star.arrow = dot;
    });
  };

  /** Gives lines to the lights that can carry one without touching another, the page's own text or his light. */
  const handOutWords = (g: Geometry): void => {
    for (const star of stars) star.words = null;
    const lights = stars.filter((star) => !star.far && star !== hisStar);
    const places = lights.map((star) => {
      const place = galaxyPlace(star, g, 1);
      return { star, at: clearingAhead === null ? place : outOf(clearingAhead, 1, place.x, place.y, star.delay) };
    });
    const size = WORDS_PX * unit(g);
    const gapX = WORDS_GAP.x * size;
    const isPlain = writing.tone === 'plain';
    const gapY = g.width < NARROW ? size * 0.8 : WORDS_GAP.y * size;
    const taken: Box[] = !isPlain ? [] : [{ left: g.his.x - 40, top: g.his.y - size, width: 400, height: size * 2 }, arrowBox(g)];
    const fits = (box: Box): boolean => {
      if (box.left < VIEW_EDGE || box.left + box.width > g.width - VIEW_EDGE || box.top < VIEW_EDGE || box.top + box.height > g.height - VIEW_EDGE) return false;
      if (inFront.some((solid) => touch(box, solid, 4, 4))) return false;
      return !quiet.some((printed) => touch(box, printed, 14, 10)) && !taken.some((other) => touch(box, other, gapX, gapY));
    };
    const enough = g.width < NARROW ? ENOUGH_ROOM_NARROW : Infinity;
    const write = (words: Words): void => {
      let best: { readonly star: Star; readonly box: Box } | null = null;
      let mostRoom = -1;
      // It takes the same room wherever it goes, and measuring it for every light would stop the sky for a moment.
      const { left, top, width, height } = wordsBox(words, 0, 0);
      for (const { star, at } of places) {
        if (star.words !== null) continue;
        const box: Box = { left: left + at.x, top: top + at.y, width, height };
        if (!fits(box)) continue;
        // Told lines go as far as they can from each other and from the page's text, so the eye takes them one by one.
        const room = Math.min(enough, ...taken.map((other) => between(box, other)), ...quiet.map((printed) => between(box, printed) * 1.6));
        if (room <= mostRoom) continue;
        best = { star, box };
        mostRoom = room;
      }
      if (best === null) return;
      best.star.words = words;
      taken.push(best.box);
    };

    // The longest first: they are the hardest to place, and on a phone the short ones would leave them no room.
    const common = [...writing.common].sort((one, other) => other.length - one.length);
    if (isPlain) {
      const px = g.width < NARROW ? PLAIN_PX_NARROW : PLAIN_PX * unit(g);
      for (const text of common) write({ text, tone: 'plain', px, from: TELLING.start + writing.common.indexOf(text) * TELLING.everyPlain });
      return;
    }
    const widest = g.width - VIEW_EDGE * 2;
    const pxFor = (text: string): number => Math.min(g.width < NARROW ? TOLD_PX_NARROW : TOLD_PX * unit(g), widest / ((text.length + 1) * MONO_ADVANCE));
    const afterFear = TELLING.start + common.length * TELLING.every + TELLING.beforeHope;
    const fears = common.map((text, index): Words => ({ text, tone: 'fear', px: pxFor(text), from: TELLING.start + index * TELLING.every }));
    const hopes = writing.rare.map((text, index): Words => ({ text, tone: 'hope', px: pxFor(text), from: afterFear + index * TELLING.every }));
    // Where there is little room one hope takes its place early: it is few of them, not none.
    const inOrder = g.width < NARROW ? [...fears.slice(0, 1), ...hopes.slice(0, 1), ...fears.slice(1)] : [...fears, ...hopes];
    for (const words of inOrder) write(words);
  };

  /** How much of a line is in by now, 0 to 1. */
  const isIn = ({ from }: Words): number => (from === 0 ? 1 : Math.min(1, Math.max(0, (camera.told - from) / TELLING.fade)));

  /** 1 in open sky, 0 over text, and a short ramp between so nothing pops as the sky turns. */
  const roomAt = (x: number, y: number, boxes: readonly Box[], edge = QUIET_EDGE): number => {
    let level = 1;
    for (const box of boxes) {
      const outX = Math.max(box.left - x, 0, x - box.left - box.width);
      const outY = Math.max(box.top - y, 0, y - box.top - box.height);
      if (outX < edge && outY < edge) level = Math.min(level, Math.sqrt(outX * outX + outY * outY) / edge);
    }
    return level;
  };

  /** His line is drawn on the canvas, so the stars keep clear of it too while it shows. */
  const quietBoxes = (g: Geometry): readonly Box[] => {
    const boxes = [...quiet, ...lights.written()];
    if (camera.his > 0.5) boxes.push({ left: g.his.x - 20, top: g.his.y - 20, width: hisWidth + 50, height: 40 });
    if (camera.words < 0.3) return boxes;
    for (const { words, x, y } of stars) if (words !== null) boxes.push(wordsBox(words, x, y));
    return boxes;
  };
  let hisWidth = 0;

  /** How much of a star has gone where words are about to be. What a picture leaves there goes little by little, or they would cut it. */
  const hushed = (star: Star): number =>
    wasPlaying && travel < 1 ? Math.min(1, Math.max(0, (travel * travelSeconds() - star.waits * HUSH.spread) / HUSH.seconds)) : 1;

  /** What each pass of this frame has to paint: across, down and radius of a dot, then the next one's. */
  const batches = PASSES.map((): number[] => []);

  const drawDots = (g: Geometry): void => {
    const boxes = quietBoxes(g);
    const middle = waveFrom ?? (figure === 'galaxy' ? g.heart : figure === 'name' ? g.name.at : isFace() ? g.face.at : g.scene.at);
    const swells = figure === 'name' ? WAVE.name : WAVE.swells;
    const stepsBack = camera.words * (1 - TOLD_DOTS[writing.tone]);
    const frays = wasPlaying && travel < 1 ? FRAYED_EDGE * (1 - travel) : 0;
    for (const batch of batches) batch.length = 0;
    for (const star of stars) {
      if (star === hisStar || star.isInFront || star.drawnSize === 0) continue;
      const x = star.x + star.pushX;
      const y = star.y + star.pushY;
      if (x < -8 || y < -8 || x > g.width + 8 || y > g.height + 8) continue;
      const room = roomAt(x, y, boxes, star.far ? QUIET_EDGE : QUIET_EDGE + star.delay * frays);
      let size = star.drawnSize * (star.far || room === 1 ? room : 1 - (1 - room) * hushed(star));
      if (star.words !== null) size *= 1 - camera.words;
      else if (stepsBack > 0) size *= 1 - stepsBack * (1 - inArrow(star));
      if (!star.far) {
        if (camera.wave >= 0) {
          const [dx, dy] = [x - middle.x, (y - middle.y) * 1.4];
          const away = Math.sqrt(dx * dx + dy * dy) / g.radius - camera.wave * 1.5;
          size *= 1 + swells * Math.exp(-away * away * 40) * (1 - camera.wave);
        }
        if (loudness > 0 && figure === 'galaxy') size *= 1 + loudness * SWELL;
        size *= 1 - camera.out * OUT;
      }
      if (size < 0.15) continue;
      const batch = batches[(PASS_OF.get(star.ink) ?? 0) + (star.onTop ? INKS.length : 0)];
      if (batch === undefined) continue;
      batch.push(x, y, size);
      if (star.tailX === 0 && star.tailY === 0) continue;
      for (const [share, left] of TRAIL) batch.push(x + star.tailX * share, y + star.tailY * share, size * left);
    }
    batches.forEach((batch, pass) => {
      if (batch.length === 0) return;
      context.fillStyle = colour[PASSES[pass] ?? 'paper'];
      context.beginPath();
      for (let at = 0; at < batch.length; at += 3) {
        const [x, y, size] = [batch[at] ?? 0, batch[at + 1] ?? 0, batch[at + 2] ?? 0];
        context.moveTo(x + size, y);
        context.arc(x, y, size, 0, Math.PI * 2);
      }
      context.fill();
    });
  };

  /** Her hand: what of it is behind him, or on this side. */
  const drawHand = (g: Geometry, on: CanvasRenderingContext2D, isInFront: boolean): void => {
    if (grip === null) return;
    const boxes = quietBoxes(g);
    for (const ink of INKS) {
      on.fillStyle = colour[ink];
      on.beginPath();
      for (const star of hand) {
        if (star.ink !== ink || star.isInFront !== isInFront || star.size === 0) continue;
        const size = star.size * roomAt(star.x, star.y, boxes);
        if (size < 0.15) continue;
        on.moveTo(star.x + size, star.y);
        on.arc(star.x, star.y, size, 0, Math.PI * 2);
      }
      on.fill();
    }
  };

  /** The stars that pass on this side of him. Its canvas has a size only while there is something to put on it. */
  const drawInFront = (g: Geometry): void => {
    if (over === null) return;
    const near = figure === 'whirl' ? stars.filter(({ isInFront }) => isInFront) : [];
    if (near.length === 0 && grip === null && !lights.isRoundHim()) {
      if (over.canvas.width > 0) over.canvas.width = 0;
      return;
    }
    if (over.canvas.width !== canvas.width) over.canvas.width = canvas.width;
    if (over.canvas.height !== canvas.height) over.canvas.height = canvas.height;
    const scale = canvas.width / g.width;
    over.setTransform(scale, 0, 0, scale, 0, 0);
    over.clearRect(0, 0, g.width, g.height);
    drawHand(g, over, true);
    for (const ink of INKS) {
      over.fillStyle = colour[ink];
      over.beginPath();
      for (const { ink: own, x, y, pushX, pushY, drawnSize } of near) {
        if (own !== ink) continue;
        over.moveTo(x + pushX + drawnSize, y + pushY);
        over.arc(x + pushX, y + pushY, drawnSize, 0, Math.PI * 2);
      }
      over.fill();
    }
  };

  /** A colour that comes from somewhere as print does: dots that grow until there is nothing between them. */
  const drawSpread = (g: Geometry, from: Point, ink: string, spread: number): void => {
    if (spread <= 0) return;
    context.fillStyle = ink;
    if (spread >= 1) {
      context.fillRect(0, 0, g.width, g.height);
      return;
    }
    const pitch = SPREAD.pitch * unit(g);
    const far = farthest({ width: g.width, height: g.height, heart: from });
    context.beginPath();
    for (let row = 0; row * pitch < (g.height + pitch) * 2; row += 1) {
      const y = (row * pitch) / 2;
      for (let x = ((row % 2) * pitch) / 2; x < g.width + pitch; x += pitch) {
        const dx = x - from.x;
        const dy = y - from.y;
        const size = spreadAt(Math.hypot(dx, dy) / far, Math.atan2(dy, dx), spread) * SPREAD.dot * pitch;
        if (size < 0.3) continue;
        context.moveTo(x + size, y);
        context.arc(x, y, size, 0, Math.PI * 2);
      }
    }
    context.fill();
  };

  /** The bright edge that goes in front of a colour, and then the colour. */
  const drawWithEdge = (g: Geometry, from: Point, edge: string, ink: string, spread: number): void => {
    drawSpread(g, from, edge, spread <= 0 ? 0 : Math.min(1, spread + SPREAD.leads * Math.min(1, spread * 8)));
    drawSpread(g, from, ink, spread);
  };

  /** What he goes through. On the last ride, the orange of the heart and then the night. Before it, the sky of the next place. */
  const drawSpreads = (g: Geometry): void => {
    if (tide !== null) {
      const { from, ink, edge, spread } = tide;
      drawWithEdge(g, from, token[edge ?? ink], token[ink], spread);
    }
    if (figure !== 'whirl' || ride === null || ride.moment.dark >= 1) return;
    const { heart } = ride.disc.way;
    drawSpread(g, heart, token.orange, ride.moment.warm);
    drawWithEdge(g, heart, token.canary, token.night, ride.moment.dark);
  };

  /** The flash of the few that have one: a cross of whole pixels, that grows and goes by steps. */
  const drawFlashes = (g: Geometry): void => {
    if (figure !== 'name' || options.still || travel < 1) return;
    const pixel = Math.max(1, Math.round(unit(g) * 1.4));
    const boxes = quietBoxes(g);
    for (const star of flashing) {
      const arms = glintAt(star.key, clock);
      if (arms === 0) continue;
      const x = Math.round(star.x + star.pushX);
      const y = Math.round(star.y + star.pushY);
      if (roomAt(x, y, boxes) < 1) continue;
      context.fillStyle = colour[star.ink === 'blue' ? 'pale' : star.ink];
      context.fillRect(x - arms * pixel, y, (arms * 2 + 1) * pixel, pixel);
      context.fillRect(x, y - arms * pixel, pixel, (arms * 2 + 1) * pixel);
    }
  };

  const drawWords = (): void => {
    if (camera.words < 0.02) return;
    context.textBaseline = 'middle';
    for (const star of stars) {
      if (star.words === null) continue;
      const { text, tone, px } = star.words;
      context.globalAlpha = camera.words * (1 - camera.his * 0.5) * isIn(star.words);
      context.font = `500 ${px.toFixed(1)}px ${MONO}`;
      context.fillStyle = tone === 'fear' ? FEAR_TEXT : tone === 'hope' ? colour.canary : colour.paper;
      const x = star.x + star.pushX;
      const y = star.y + star.pushY;
      if (tone !== 'plain') {
        context.textAlign = 'center';
        context.fillText(text, x, y);
        continue;
      }
      context.textAlign = 'left';
      context.fillText(text, x + (LAMP.radius + LAMP.gap) * px, y);
      context.beginPath();
      context.arc(x, y, LAMP.radius * px * isIn(star.words), 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  };

  const drawHisLight = (g: Geometry): void => {
    if (hisStar === null) return;
    const x = hisStar.x + hisStar.pushX;
    const y = hisStar.y + hisStar.pushY;
    const size = hisStar.drawnSize + camera.his * 5;
    context.fillStyle = camera.his > 0 ? colour.orange : colour[hisStar.ink];
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
    if (camera.his < 0.02) return;
    const ring = options.still ? 0.35 : (clock * 0.6) % 1;
    context.strokeStyle = colour.orange;
    context.lineWidth = 2;
    context.globalAlpha = camera.his * (1 - ring);
    context.beginPath();
    context.arc(x, y, size + 4 + ring * 26, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = camera.his;
    context.fillStyle = colour.paper;
    context.font = `500 ${Math.round(Math.min(26, 13 + g.radius * 0.013))}px ${MONO}`;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    hisWidth = context.measureText(HIS_LINE).width;
    context.fillText(HIS_LINE, x + size + 16, y);
    context.globalAlpha = 1;
  };

  const drawDrops = (g: Geometry): void => {
    const from = drops.length > 0 ? (pourFrom?.() ?? null) : null;
    if (from === null) return;
    const dx = g.face.at.x + MOUTH.x * g.face.height - from.x;
    const dy = g.face.at.y + MOUTH.y * g.face.height - from.y;
    context.fillStyle = colour.orange;
    context.beginPath();
    for (const drop of drops) {
      if (drop.age <= 0) continue;
      const t = easeInOut(drop.age);
      const bend = Math.sin(t * Math.PI) * hashBetween(drop.key, 0.12, 0.2);
      const x = from.x + dx * t + dy * bend;
      const y = from.y + dy * t - dx * bend * 0.2;
      const size = 1.4 + hash(drop.key + 0.5) * 2.4;
      context.moveTo(x + size, y);
      context.arc(x, y, size, 0, Math.PI * 2);
    }
    context.fill();
  };

  const draw = (g: Geometry): void => {
    const scale = canvas.width / g.width;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, g.width, g.height);
    drawSpreads(g);
    drawDots(g);
    drawHand(g, context, false);
    drawInFront(g);
    drawFlashes(g);
    const around = aroundTheName(g);
    if (around !== null) lights.draw(around);
    drawWords();
    drawHisLight(g);
    drawDrops(g);
  };

  /** What the lights need to know about everything else on the last screen. Null until there is a name to go around. */
  const aroundTheName = (g: Geometry): Around | null => {
    const room = nameRoom;
    const name = nameBox(g);
    if (room === null || name === null) return null;
    return {
      width: g.width,
      name,
      room,
      scale: unit(g),
      place: (orbit) => ringPlace(orbit, g, room, 0),
      isClear: (box) => {
        if (box.left < EDGE_OF_LIGHTS || box.left + box.width > g.width - EDGE_OF_LIGHTS || box.top < EDGE_OF_LIGHTS || box.top + box.height > g.height) return false;
        return ![name, ...quiet, ...inFront].some((other) => touch(box, other, LIGHT_GAP, g.name.ring.air));
      }
    };
  };

  /** Every light on the last screen takes one of the stars that are turning around the name. */
  const settleLights = (afresh: boolean): void => {
    const print = prints.get('name');
    if (geometry === null || print === undefined || figure !== 'name') return;
    const around = aroundTheName(geometry);
    if (around === null) return;
    const free = stars.filter((star) => !star.far && dotOf(star, print) === undefined).map(({ orbit }) => ({ orbit, at: around.place(orbit) }));
    const nearest = (near: Point, taken: ReadonlySet<Orbit>): Orbit | null => {
      let best: Orbit | null = null;
      let least = Infinity;
      for (const { orbit, at } of free) {
        const away = Math.hypot(at.x - near.x, at.y - near.y);
        if (away >= least || taken.has(orbit)) continue;
        best = orbit;
        least = away;
      }
      return best;
    };
    lights.settle(around, geometry.name.ring.lights, nearest, afresh);
  };

  const isBusy = (): boolean =>
    dirty || travel < 1 || ringing || drops.length > 0 || gsap.isTweening(camera) || gsap.isTweening(clearing);

  const frame = (_time: number, deltaMs: number): void => {
    if (geometry === null) return;
    const dt = Math.min(MAX_STEP, deltaMs / 1000);
    const alive = !options.still && isPressRunning();
    if (!alive && !isBusy()) return;
    dirty = false;
    if (alive) {
      clock += dt;
      // Close up, the same turn would carry the words off the screen.
      spin += dt * SPIN_PER_SECOND * (1 - camera.zoom * 0.96) * (figure === 'name' ? LAST_SPIN : 1 + whirling);
      passed.x += wind.x * dt;
      passed.y += wind.y * dt;
    }
    if (travel < 1) travel = Math.min(1, travel + dt / travelSeconds());
    for (const drop of drops) drop.age += dt / DROP_SECONDS;
    drops = drops.filter((drop) => drop.age < 1);
    placeStars(geometry, dt);
    placeHand(geometry);
    if (!options.still) stepPushes(dt);
    const around = aroundTheName(geometry);
    if (around !== null) lights.step(dt, around);
    // The talk goes on in a hidden tab, and there it is only heard. The stars are drawn where they got to on the way back.
    if (document.hidden) {
      dirty = true;
      return;
    }
    draw(geometry);
  };

  const travelSeconds = (): number => {
    return figure === 'galaxy' || figure === 'whirl' || figure === 'name' || isFace() ? TRAVEL_SECONDS : PICTURE_TRAVEL_SECONDS;
  };

  /** Every star trades places with the one that is best placed for where it has to go. Nobody sees it: they are all alike. */
  const tradePlaces = (g: Geometry, before: Play | null): void => {
    const near = stars.slice(firstNear());
    const from = { x: new Float32Array(near.length), y: new Float32Array(near.length) };
    const to = { x: new Float32Array(near.length), y: new Float32Array(near.length) };
    const seenNow = new Uint8Array(near.length);
    const willBeSeen = new Uint8Array(near.length);
    const tied = new Uint8Array(near.length);
    // Up close, the ones that say something or point at his light are themselves.
    const isUpClose = closeness !== 'far' || camera.words > 0.02 || camera.arrow > 0;
    near.forEach((star, index) => {
      from.x[index] = star.x + star.pushX;
      from.y[index] = star.y + star.pushY;
      seenNow[index] = star.drawnSize > SEEN_SIZE ? 1 : 0;
      tied[index] = star === hisStar || (isUpClose && (star.words !== null || star.arrow !== null)) ? 1 : 0;
      aim(star, g);
      to.x[index] = target.x;
      to.y[index] = target.y;
      willBeSeen[index] = target.size > SEEN_SIZE ? 1 : 0;
    });
    const after = acting?.play ?? null;
    const both = before === null || after === null ? null : { before, after };
    const shared = both?.after.shares.flatMap((share) => {
      const same = both.before.shares.find(({ id }) => id === share.id);
      return same === undefined ? [] : [{ before: same, after: share }];
    });
    const home = both === null ? null : { before: { x: both.before.homeX, y: both.before.homeY }, after: { x: both.after.homeX, y: both.after.homeY } };
    swap(near, trade({ from, to, seen: seenNow, willBeSeen, tied, shared: shared ?? [], home }));
    setTheWave(near, to.x, to.y, after ?? before, after === null);
  };

  /** Each star takes over from the one it was given. They go round in rings, and the last of a ring gets what the first one had. */
  const swap = (near: readonly Star[], given: Int32Array): void => {
    const isDone = new Uint8Array(near.length);
    near.forEach((first, start) => {
      if (isDone[start] === 1 || given[start] === start) return;
      const { x, y, drawnSize, ink, onTop, paceX, paceY, pushX, pushY, speedX, speedY } = first;
      let star = first;
      let at = start;
      for (;;) {
        isDone[at] = 1;
        at = given[at] ?? start;
        const next = near[at];
        if (at === start || next === undefined) break;
        takeOver(star, next);
        star = next;
      }
      takeOver(star, { x, y, drawnSize, ink, onTop, paceX, paceY, pushX, pushY, speedX, speedY });
    });
  };

  /**
   * The change goes through the drawing like a wave. One that forms starts where he is and gets to the rest. One that ends
   * opens where words are about to be, or starts at its edges and he is the last to go.
   */
  const setTheWave = (near: readonly Star[], toX: Float32Array, toY: Float32Array, play: Play | null, isEnding: boolean): void => {
    const opening = isEnding && play !== null ? whereWordsGo(near) : null;
    const { x, y } = opening === null ? middleOf(near, isEnding, toX, toY, play) : { x: 0, y: 0 };
    const away = Float32Array.from(near, (star, index) => {
      if (opening !== null) return outside(opening, star.x, star.y);
      const [dx, dy] = isEnding ? [star.x - x, star.y - y] : [(toX[index] ?? 0) - x, (toY[index] ?? 0) - y];
      return Math.sqrt(dx * dx + dy * dy);
    });
    const inOrder = away.slice().sort();
    const nearest = opening === null ? 0 : (inOrder[0] ?? 0);
    const farthest = Math.max(nearest + 1, inOrder[Math.floor(away.length * WAVE_REACH)] ?? 1);
    near.forEach((star, index) => {
      const share = Math.min(1, ((away[index] ?? 0) - nearest) / (farthest - nearest));
      const wave = opening !== null ? share * OPENING_SHARE : (isEnding ? 1 - share : share) * WAVE_SHARE;
      star.waits = wave + star.delay * (1 - WAVE_SHARE);
    });
  };

  /** Where he is in a drawing, or the middle of it if he is not there. */
  const middleOf = (near: readonly Star[], isEnding: boolean, toX: Float32Array, toY: Float32Array, play: Play | null): Point => {
    const his = play?.shares.find(({ id }) => id === 'him.torso') ?? { first: 0, count: near.length };
    let [x, y] = [0, 0];
    for (let index = his.first; index < his.first + his.count; index += 1) {
      x += isEnding ? (near[index]?.x ?? 0) : (toX[index] ?? 0);
      y += isEnding ? (near[index]?.y ?? 0) : (toY[index] ?? 0);
    }
    return { x: x / Math.max(1, his.count), y: y / Math.max(1, his.count) };
  };

  /** The place for words with the most stars in it, if there is one that a drawing is in the way of. */
  const whereWordsGo = (near: readonly Star[]): Box | null => {
    let [found, most]: [Box | null, number] = [null, IN_THE_WAY];
    for (const box of quiet) {
      const inside = near.reduce((sum, star) => sum + (star.drawnSize > SEEN_SIZE && outside(box, star.x, star.y) < 0 ? 1 : 0), 0);
      if (inside > most) [found, most] = [box, inside];
    }
    return found;
  };

  const setOff = (before: Play | null = null): void => {
    if (geometry !== null && !options.still && geometry.width > 0) {
      acting?.play.at(0);
      tradePlaces(geometry, before);
    }
    for (const star of stars) {
      star.fromX = star.x;
      star.fromY = star.y;
      star.fromSize = star.drawnSize;
      star.fromInk = star.ink;
      star.wasOnTop = star.onTop;
      const keeps = Math.min(1, MOMENTUM.most / Math.max(1, Math.hypot(star.paceX, star.paceY)));
      star.goesX = star.paceX * keeps;
      star.goesY = star.paceY * keeps;
    }
    wasPlaying = before !== null;
    travel = options.still ? 1 : 0;
    dirty = true;
  };

  const easeCamera = (to: Partial<typeof camera>, duration: number, ease = 'power2.inOut'): void => {
    dirty = true;
    if (options.still) Object.assign(camera, to);
    else gsap.to(camera, { ...to, duration, ease, overwrite: 'auto' });
  };

  /** Lets the told lines in, one after another. Whoever asked for less motion gets them all. */
  const tellWords = (): void => {
    const all = stars.reduce((latest, { words }) => Math.max(latest, words?.from ?? 0), 0) + TELLING.fade;
    gsap.killTweensOf(camera, 'told');
    camera.told = options.still ? all : 0;
    if (!options.still) gsap.to(camera, { told: all, duration: all, ease: 'none' });
  };

  const wave = (from: Point | null): void => {
    if (options.still) return;
    waveFrom = from;
    gsap.killTweensOf(camera, 'wave');
    camera.wave = 0;
    gsap.to(camera, {
      wave: 1,
      duration: SPEAK_SECONDS,
      ease: 'none',
      onComplete: () => {
        camera.wave = -1;
        dirty = true;
      }
    });
  };

  gsap.ticker.add(frame);

  return {
    resize(next) {
      const isFirst = geometry === null;
      geometry = next;
      const dpr = Math.min(MAX_DPR, devicePixelRatio || 1);
      const across = Math.round(next.width * dpr);
      const down = Math.round(next.height * dpr);
      // Setting the size wipes the canvas and asks for its memory again, even when it is the same.
      if (canvas.width !== across) canvas.width = across;
      if (canvas.height !== down) canvas.height = down;
      if (isFirst) populate(Math.round(Math.min(STARS.max, Math.max(STARS.min, (next.width * next.height) / STARS.pixelsEach))));
      if (closeness !== 'far') {
        handOutWords(next);
        handOutArrow(next);
      }
      makeRoomForTheName();
      settleLights(true);
      travel = 1;
      dirty = true;
    },
    move(next, stays) {
      if (geometry === null) return;
      geometry = next;
      makeRoomForTheName();
      if (stays) setOff();
    },
    spin: () => spin,
    dotsPerFigure: () => Math.floor(stars.length * FIGURE_SHARE),
    dotsForTheName: () => Math.floor(stars.length * FIGURE_SHARE * NAME_SHARE),
    stage(picture, play) {
      plays.set(picture, play);
      if (figure !== picture || acting !== null) return;
      acting = { play, began: clock };
      setOff();
    },
    learn(name, print) {
      prints.set(name, print);
      if (name === 'name') {
        nameInk = extentOf(print.dots);
        makeRoomForTheName();
        settleLights(true);
      }
      if (figure === name) setOff();
    },
    lights(common, own) {
      lights.say(common, own);
      settleLights(false);
      dirty = true;
    },
    receive(text, start, landed) {
      lights.receive(text, start, (at) => {
        wave(at);
        landed();
      });
      settleLights(false);
      dirty = true;
    },
    traveller: () => lights.traveller(),
    carry(next) {
      ride = next;
      dirty = true;
    },
    hold(next) {
      if (next === null && grip === null) return;
      grip = next;
      dirty = true;
    },
    tint(next) {
      if (next === null && tide === null) return;
      tide = next;
      dirty = true;
    },
    blow(nextWind, nextWhirling) {
      wind = nextWind;
      whirling = nextWhirling;
    },
    under(next) {
      colour.blue = token[next];
      dirty = true;
    },
    goOut() {
      if (options.still || !isPressRunning()) return;
      gsap.killTweensOf(camera, 'out');
      gsap.to(camera, {
        keyframes: [
          { out: 1, duration: 0.12, ease: 'power2.in' },
          { out: 0.5, duration: 0.05, delay: 0.1 },
          { out: 1, duration: 0.05 },
          { out: 0, duration: 1.1, delay: 0.3, ease: 'power2.inOut' }
        ]
      });
    },
    show(nextFigure, nextCloseness, nextWriting) {
      if (nextFigure !== figure) {
        const before = acting?.play ?? null;
        figure = nextFigure;
        const play = plays.get(figure);
        acting = play === undefined ? null : { play, began: clock };
        lights.open(figure === 'name');
        settleLights(true);
        setOff(before);
      }
      if (nextCloseness === closeness) return;
      if (closeness === 'far') {
        writing = nextWriting;
        if (geometry !== null) {
          handOutWords(geometry);
          handOutArrow(geometry);
        }
        // Once, on the way in. Going from all the lights to his, what is already written stays.
        tellWords();
      }
      closeness = nextCloseness;
      const close = nextCloseness === 'far' ? 0 : 1;
      easeCamera({ zoom: close, words: close }, 1.1);
      const isHis = nextCloseness === 'his';
      easeCamera({ his: isHis ? 1 : 0 }, 0.5);
      easeCamera({ arrow: isHis ? 1 : 0 }, isHis ? ARROW.forms : ARROW.scatters, 'none');
    },
    settlesIn() {
      if (options.still) return 0;
      const moving = gsap.getTweensOf(camera).map((tween) => tween.duration() - tween.time());
      const pouring = drops.map((drop) => (1 - drop.age) * DROP_SECONDS);
      return Math.max(0, (1 - travel) * travelSeconds(), ...moving, ...pouring);
    },
    frighten(fear, showTheFew) {
      const few = showTheFew ? 1 : 0;
      if (camera.fear === fear && camera.few === few) return;
      easeCamera({ fear, few }, 1.2, 'power1.inOut');
    },
    keepQuiet(boxes, solid) {
      quiet = boxes;
      inFront = solid;
      dirty = true;
    },
    clear(box) {
      if (box === null) {
        clearingAhead = null;
        easeCamera({ open: 0 }, 0.45);
        return;
      }
      const to = { x: box.left + box.width / 2, y: box.top + box.height / 2, rx: box.width / 2 + 46, ry: box.height / 2 + 34 };
      clearingAhead = to;
      if (camera.open < 0.05 || options.still) Object.assign(clearing, to);
      else gsap.to(clearing, { ...to, duration: 0.4, ease: 'power2.inOut', overwrite: 'auto' });
      easeCamera({ open: 1 }, 0.5, 'power3.out');
    },
    voice(level) {
      if (options.still || level === loudness) return;
      loudness = level;
      dirty = true;
    },
    speak: () => wave(null),
    shudder() {
      if (options.still || !isPressRunning()) return;
      gsap.killTweensOf(camera, 'shake');
      camera.shake = 1;
      gsap.to(camera, { shake: 0, duration: 0.9, ease: 'power2.out' });
    },
    pour(from) {
      if (options.still) return;
      pourFrom = from;
      drops = Array.from({ length: DROPS }, (_, key): Drop => ({ key, age: -hash(key + 0.3) * 0.9 }));
    },
    push(x, y, strength) {
      // A finger has no way to point without touching.
      lights.pointAt({ x, y });
      dirty = true;
      if (options.still) return;
      for (const star of stars) {
        const dx = star.x - x;
        const dy = star.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance > PUSH.tapReach || distance < 0.5) continue;
        const speed = (1 - distance / PUSH.tapReach) ** 2 * strength;
        star.speedX += (dx / distance) * speed;
        star.speedY += (dy / distance) * speed;
      }
    },
    pointAt(point) {
      pointer = options.still ? null : point;
      pointerRested = 0;
      lights.pointAt(point);
      dirty = true;
    },
    dispose() {
      if (over !== null) over.canvas.width = 0;
      gsap.ticker.remove(frame);
      gsap.killTweensOf(camera);
      gsap.killTweensOf(clearing);
    }
  };
}
