// The sky: printed dots that can be a galaxy, a face or a question. It knows nothing about the talk. It is told which shape to
// take and where the words are, and it moves every star there without ever cutting.
//
// A star's place has two owners that never touch each other: the shape (a blend from wherever it was to wherever it
// belongs, plus the clearing the words open) and the push (a spring the pointer and the taps add speed to).

import { gsap, isPressRunning } from '../core/motion';
import { hash, hashBetween } from '../core/seed';
import { tokens, type TokenName } from '../core/tokens';
import { HIS_LINE, type Picture } from '../../content/galaxy-talk';
import { arcsOn, cardOn, type Dots } from './dots';
import { glintAt, glints, grainOf, QUESTION_SHARE, shineAt, type Grain, type Polar, type Room } from './epilogue';
import { FALL_LASTS, fallingAt } from './falling';
import { trade } from './flow';
import { fingerOf, handAt, type Finger, type Grip } from './hand';
import { createLights, type Around, type Start } from './lights';
import { boxOf, extentOf } from './room';
import {
  arrowDots,
  CLEARING_REACH,
  clearedDistance,
  courageOf,
  easeInOut,
  flatOf,
  orbitOf,
  projected,
  projectionOf,
  seen,
  type Arrow,
  type Orbit,
  type Point,
  type Projection,
  type View
} from './shapes';
import type { Ink, Print } from './print';
import { farthest, spreadAt } from './spread';
import { INKS, SCENE, type Play, type Scene } from './theatre/pen';

/** What the galaxy draws, or it at rest. */
export type Figure = 'galaxy' | Printed | Picture;
/** What is made of the dots of a print. A picture is acted out instead. */
export type Printed = 'face' | 'bitter' | 'smile' | 'question';
export type Closeness = 'far' | 'reading' | 'his';

/** What is left of the galaxy once some of its stars have set the question: it opens around it and keeps turning. */
export interface Ring {
  readonly radius: number;
  readonly view: View;
  /** The room it leaves the question, in halves of the question: across and down. */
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
  /** As big as fits in this width and this height. */
  readonly question: { readonly at: Point; readonly width: number; readonly height: number; readonly ring: Ring };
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
  /** The question gets fewer: the rest stay as the galaxy around it. */
  dotsForTheQuestion(): number;
  /** Hands over a figure's dots once they are printed. */
  learn(figure: Printed, print: Print): void;
  /** Hands over something he tells, once every star knows its part in it. */
  stage(picture: Picture, play: Play): void;
  /**
   * The lines are what the lights say when the camera is close enough to read them. Again is for a picture that is already up:
   * it is acted out from the start. One that is over comes as it was left, with everything in it already done.
   */
  show(figure: Figure, closeness: Closeness, lines: readonly string[], again?: boolean, isOver?: boolean): void;
  /** Nothing new comes for a while, or it does again. Meanwhile the camera gets a little closer to what is up. */
  linger(isCalm: boolean): void;
  /** A star falls, far behind everything. */
  fall(): void;
  /** What the lights around the question say: what he would keep doing and what this visitor left. Say it before show(). */
  lights(common: readonly string[], own: readonly string[]): void;
  /** What a visitor has just written leaves as a star, goes round him, then round the question, and joins the lights. The whole sky notices. */
  receive(text: string, start: () => Start, landed: () => void): void;
  /** Where that star is while it is on its way. */
  traveller(): Point | null;
  /** Her hand, with him in it, on every frame she has him. Null, and there is none. */
  hold(grip: Grip | null): void;
  /** The next sky, while it comes. Null once the page has its colour. */
  tint(tide: Tide | null): void;
  /** How fast the far stars go by, in heights of the screen per second, and how much faster than usual the galaxy turns. */
  blow(wind: Point, whirling: number): void;
  /** The colour of the page under all this. The holes of what the stars draw are made of it. */
  under(colour: TokenName): void;
  /** Every star goes out but the ones of what is up. With the question they come back, one by one and each in its place. */
  goDark(): void;
  /** How long until everything it was asked for is drawn and still, in seconds. */
  settlesIn(): number;
  /** Where the page prints its own text. Stars shrink to nothing there. Say it before show(), which lays words around it. */
  keepQuiet(boxes: readonly Box[], solid: readonly Box[]): void;
  /** Turns this share of the galaxy red. */
  frighten(fear: number): void;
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

/** A line, written next to the light it comes from. */
interface Words {
  readonly text: string;
  readonly px: number;
  /** When it comes in, in seconds from the moment the camera gets close. */
  readonly from: number;
}

/**
 * What is known of the stars, a list for each thing, where every star has its number. The far ones go first. All of them are gone
 * through several times on every frame: when each was an object, most of that was waiting for the memory.
 */
interface Stars {
  readonly count: number;
  /** The first of the ones that are not far. Far stars never join a figure: they are the sky behind it. */
  readonly near: number;
  readonly orbits: readonly Orbit[];
  /** Where it is in the disc before the disc turns, and how far off its plane. */
  readonly discX: Float64Array;
  readonly discY: Float64Array;
  readonly lift: Float64Array;
  /** Where it is in the far sky when it is one more of it, in shares of the screen. */
  readonly farX: Float64Array;
  readonly farY: Float64Array;
  readonly delay: Float64Array;
  readonly size: Float64Array;
  /** How much fear it takes to turn it red. */
  readonly courage: Float64Array;
  /** What it is printed in when it is only a star: the number of its pass. */
  readonly home: Uint8Array;
  /** How it looks when it is part of the question. */
  readonly grains: readonly Grain[];
  /** Where it belongs right now, how big it is there and its pass. */
  readonly toX: Float64Array;
  readonly toY: Float64Array;
  readonly toSize: Float64Array;
  readonly toPass: Uint8Array;
  /** From where it is to where its trail ends. Zero, and it has none. */
  readonly tailX: Float64Array;
  readonly tailY: Float64Array;
  /** Where it set off from, in pixels, and how it looked. */
  readonly fromX: Float64Array;
  readonly fromY: Float64Array;
  readonly fromSize: Float64Array;
  readonly fromPass: Uint8Array;
  /** Where it was last drawn, before the push, and where it had been the time before. */
  readonly x: Float64Array;
  readonly y: Float64Array;
  readonly wasX: Float64Array;
  readonly wasY: Float64Array;
  readonly drawn: Float64Array;
  readonly pass: Uint8Array;
  /** How fast it was going when it set off, in pixels per second. */
  readonly goesX: Float64Array;
  readonly goesY: Float64Array;
  /** When it sets off, as a share of the waiting. */
  readonly waits: Float64Array;
  /** 1 if it was out when it set off, so it comes on where it goes. */
  readonly isRelit: Uint8Array;
  readonly pushX: Float64Array;
  readonly pushY: Float64Array;
  readonly speedX: Float64Array;
  readonly speedY: Float64Array;
  /** How big this frame draws it. Zero, and it does not. */
  readonly shown: Float64Array;
  /** The ones this frame draws, pass by pass. */
  readonly order: Uint16Array;
}

/** A print with its dots in lists, as the stars are. */
interface Listed extends Print {
  readonly x: Float64Array;
  readonly y: Float64Array;
  readonly pass: Uint8Array;
}

/** What takes any place of the disc to the screen, for as long as nothing moves. */
interface Lens extends Projection {
  readonly x: number;
  readonly y: number;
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
  /** It goes over him, on the other canvas. */
  isInFront: boolean;
}

/** Every ink twice, the second time for what goes over the rest of its drawing. What a star is printed in is a number in here. */
const PASSES: readonly Ink[] = [...INKS, ...INKS];
const passOf = (ink: Ink): number => INKS.indexOf(ink);
// Not one of the two inks on purpose: the orange is already the planet and the heart, and fear has to look like neither.
const RED = '#FF2A3C';
const FAR_SHARE = 0.11;
// The rest of the stars, less a margin: a screen never prints exactly the number of dots it was asked for.
const FIGURE_SHARE = 0.83;
// Enough for a face two hundred units tall to keep its smile.
const STARS = { min: 4600, max: 9500, pixelsEach: 190 } as const;
const SPIN_PER_SECOND = 0.022;
/** While nothing new comes the camera gets closer, this much every second and no more than this. It takes that long to set off, and to stop. */
const CLOSER = { each: 0.0065, most: 0.075, eases: 1.2 } as const;
/** On the last screen there is no hurry. */
const LAST_SPIN = 0.35;
/** Of the far stars, the ones so far away that at night they are only blue, and how much bigger that lets them be. */
const DUSK = { share: 0.42, growth: 1.7 } as const;
/** How much the stars of the question come and go, and grow as the light goes along it. The light leans like handwriting. */
const QUESTION_LIGHT = { twinkle: 0.3, shine: 0.28, slant: -0.05 } as const;
/** The galaxy around the question: the size of its dots, and how uneven the edge it leaves around it. */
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
/**
 * The sky goes out like a screen that is shut, and comes back star by star: over how long, and how much of that is waiting. Of
 * the waiting, how much goes by until the last of the ones that were never out has set off, and until the first of the rest
 * is lit.
 */
const DARK = { falls: 0.55, seconds: 3.2, waiting: 0.86, leave: 0.22, relight: 0.16 } as const;
const SWIRL = 0.16;
const CLOSE_UP = 5.2;
const PUSH = { stiffness: 46, damping: 8, pointerReach: 105, pointerForce: 900, tapReach: 340 } as const;
const COMPANY_RADIUS = 0.14;
const CANDIDATES = 40;
/** The arrow to his light: how far apart its dots are, how big, how far it nudges and how often, in the galaxy's dot units. */
const ARROW = { pitch: 7.4, dot: 2.9, nudge: 5, rate: 0.8, forms: 1.2, scatters: 0.5, delay: 0.45 } as const;
const WORDS_PX = 14;
const PLAIN_PX = 17;
const PLAIN_PX_NARROW = 14;
/** The light a plain line comes from, in font sizes: how big, and how far from its words. */
const LAMP = { radius: 0.36, gap: 0.6 } as const;
/** On a phone any more room than this between two lines is room another one needs. */
const ENOUGH_ROOM_NARROW = 9;
/** A letter of the page's mono, in font sizes. */
const MONO_ADVANCE = 0.6;
/** From here on, Japanese among them, a letter takes a whole font size. */
const FIRST_WIDE_LETTER = '\u2E80';
/** Clear space around each line, in font sizes. */
const WORDS_GAP = { x: 2.2, y: 1.9 } as const;
/** Lines keep this far from the edge, so the slow turn of the sky does not carry them off. */
const VIEW_EDGE = 22;
const NARROW = 700;
/** When the lines start coming in, and how often. */
const TELLING = { start: 0.7, every: 0.4, fade: 0.4 } as const;
/** With something to read among them the lights step back and are only dust, or nobody would know which ones speak. */
const TOLD_DOTS = 0.3;
const HELD_SPEED = 0.5;
/** A pointer that is not going anywhere lets go of the stars, in seconds: it would leave a hole in what they draw. */
const POINTER_RESTS = { after: 0.25, seconds: 0.6 } as const;
/** A picture goes out star by star where words are about to be, in the order they set off: over how long, and how long each takes, in seconds. */
const HUSH = { spread: 0.5, seconds: 0.2 } as const;
/** With fewer stars than this in them, words are not in the way of a drawing. */
const IN_THE_WAY = 30;
/** A frame that takes longer than this many seconds does not count whole, or everything would jump. */
const MAX_STEP = 0.05;
const SPEAK_SECONDS = 1.1;
/** How much bigger a wave makes the dots it goes by. The ones of the question touch already: any more and the letters are blots. */
const WAVE = { swells: 0.75, question: 0.3 } as const;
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

/** How far a place is from a box. Inside it is below zero, down to the line that goes along the middle of it. */
function outside({ left, top, width, height }: Box, x: number, y: number): number {
  const dx = Math.max(left - x, x - left - width);
  const dy = Math.max(top - y, y - top - height);
  return dx > 0 && dy > 0 ? Math.sqrt(dx * dx + dy * dy) : Math.max(dx, dy);
}

function starsOf(count: number): Stars {
  const near = Math.ceil(count * FAR_SHARE);
  const orbits = Array.from({ length: count }, (_, star) => orbitOf(star));
  const flat = orbits.map(flatOf);
  const each = (what: (star: number, orbit: Orbit) => number): Float64Array => Float64Array.from(orbits.map((orbit, star) => what(star, orbit)));
  const numbers = (): Float64Array => new Float64Array(count);
  const passes = (): Uint8Array => new Uint8Array(count);
  const nearCore = ({ radius }: Orbit): number => Math.max(0, 1 - radius / 0.42);
  const homeOf = (orbit: Orbit, star: number): Ink => {
    const roll = hash(star + 0.91);
    if (star < near) return roll < 0.7 ? 'pale' : 'paper';
    return hash(star + 0.97) < 0.07 + nearCore(orbit) * 0.75 ? 'orange' : roll < 0.16 ? 'pale' : 'paper';
  };
  return {
    count,
    near,
    orbits,
    discX: Float64Array.from(flat.map(({ x }) => x)),
    discY: Float64Array.from(flat.map(({ y }) => y)),
    lift: each((_, { lift }) => lift),
    farX: each((star) => hash(star + 0.07)),
    farY: each((star) => hash(star + 0.13)),
    delay: each((star) => hash(star + 0.19)),
    size: each((star, orbit) => (star < near ? hashBetween(star + 0.29, 0.5, 1.2) : 0.55 + Math.pow(hash(star + 0.91), 3) * 2.2 + nearCore(orbit) * 0.7)),
    courage: each((star, orbit) => courageOf(orbit, star)),
    home: Uint8Array.from(orbits.map((orbit, star) => passOf(homeOf(orbit, star)))),
    grains: orbits.map((_, star) => grainOf(star)),
    toX: numbers(),
    toY: numbers(),
    toSize: numbers(),
    toPass: passes(),
    tailX: numbers(),
    tailY: numbers(),
    fromX: numbers(),
    fromY: numbers(),
    fromSize: numbers(),
    fromPass: passes(),
    x: numbers(),
    y: numbers(),
    wasX: numbers(),
    wasY: numbers(),
    drawn: numbers(),
    pass: passes(),
    goesX: numbers(),
    goesY: numbers(),
    waits: numbers(),
    isRelit: passes(),
    pushX: numbers(),
    pushY: numbers(),
    speedX: numbers(),
    speedY: numbers(),
    shown: numbers(),
    order: new Uint16Array(count)
  };
}

/** A print with its dots in lists, as the stars are. */
const listed = (print: Print): Listed => ({
  ...print,
  x: Float64Array.from(print.dots.map(({ x }) => x)),
  y: Float64Array.from(print.dots.map(({ y }) => y)),
  pass: Uint8Array.from(print.dots.map(({ ink }) => passOf(ink)))
});

interface Canvases {
  /** For what is written among the stars. */
  readonly sky: HTMLCanvasElement;
  /** Under it, for the dots, which the graphics card paints. Where it cannot, they go on the one above. */
  readonly dots?: HTMLCanvasElement;
  /** Over him, for the few stars that pass on this side of him. Without it they all go behind. */
  readonly over?: HTMLCanvasElement;
}

interface Options {
  readonly still: boolean;
  readonly spin?: number;
  /** What a picture has acted out since the last frame: from one second of it to another. */
  acted?(scene: Scene, from: number, to: number): void;
  /** When each of the lights that say something is lit, in seconds from now. */
  told?(seconds: readonly number[]): void;
}

export function createSky(canvases: Canvases, options: Options): SkyHandle {
  const { sky: canvas } = canvases;
  const context = canvas.getContext('2d');
  if (context === null) throw new Error('The sky needs a 2D canvas');
  const over = canvases.over?.getContext('2d') ?? null;
  const inFrontOfHim = over === null ? null : arcsOn(over);
  const byHand = arcsOn(context);
  const card = canvases.dots === undefined ? null : cardOn(canvases.dots);
  let dots = card ?? byHand;
  /**
   * The card may be taken away at any moment, by a driver that starts again or a phone that needs the memory. A canvas without
   * its card is a white box, so it goes too.
   */
  const loseTheCard = (): void => {
    dots = byHand;
    canvases.dots?.remove();
    dirty = true;
  };
  canvases.dots?.addEventListener('webglcontextlost', loseTheCard);
  const token = tokens();
  /** All of them stay as they are but the blue, which is whatever the page has under the drawings. */
  const colour: Record<Ink, string> = { paper: token.paper, orange: token.orange, over: token.over, pale: token['on-blue-2'], red: RED, canary: token.canary, blue: token.blue };
  const inkOf = (pass: number): string => colour[PASSES[pass] ?? 'paper'];
  const lights = createLights(context, { still: options.still, star: token.canary, words: token.paper, font: MONO, over });

  let geometry: Geometry | null = null;
  let stars = starsOf(0);
  /** The number of his. */
  let hisStar = -1;
  /** The few that flash on the last screen. */
  let flashing: readonly number[] = [];
  /** What some of them say, and the places of some in the arrow to his. */
  const said = new Map<number, Words>();
  const inLine = new Map<number, Point>();
  /** How long the last step they took was, in seconds. */
  let lasted = 0;
  /** Where the question has ink, in its own units, once it is printed. */
  let questionInk: Box | null = null;
  let figure: Figure = 'galaxy';
  let closeness: Closeness = 'far';
  let spin = options.spin ?? 0.4;
  // The only clock. Everything that moves by itself derives from it, so stopping it stops the whole sky.
  let clock = 0;
  let travel = 1;
  let dirty = true;
  let ringing = false;
  /** Some star is out of its place because something pushed it. */
  let arePushed = false;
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
  const prints = new Map<Figure, Listed>();
  const plays = new Map<Figure, Play>();
  /** What the stars are playing, and when it began. */
  let acting: { readonly play: Play; readonly began: number } | null = null;
  /** The next one comes as it was left. */
  let comesOver = false;
  /** Since when there has been nothing new to look at. */
  let calmFrom: number | null = null;
  /** How much closer the camera is by now, and how fast it is going. */
  let closer = 0;
  let closing = 0;
  /** The star that is falling, by its number, and since when. */
  let falling: { readonly which: number; readonly began: number } | null = null;
  let fallen = 0;
  /** They come from a picture, or from her face. */
  let wasDrawn = false;
  /** Something else is up, and the stars have yet to set off for it: how, and the tick it changed in. */
  let leaving: { isPageDrawn: boolean; readonly go: () => void } | null = null;

  // Everything GSAP eases lives here. The draw only reads it. A wave below zero is no wave.
  const camera = { zoom: 0, words: 0, his: 0, arrow: 0, open: 0, wave: -1, shake: 0, fear: 0, told: 0, dark: 0 };
  /** It was all dark, and it is coming back. */
  let isRelighting = false;
  const clearing = { x: 0, y: 0, rx: 1, ry: 1 };
  /** Where the clearing is going, or null when it is closing. Words are laid out around it before it gets there. */
  let clearingAhead: typeof clearing | null = null;
  let writing: readonly string[] = [];

  const populate = (count: number): void => {
    stars = starsOf(count);
    const { near, orbits } = stars;
    flashing = Array.from(orbits.keys()).filter((star) => glints(star));
    // His light: away from the middle, so the camera has somewhere to go, and in company, so there is something to
    // read when it gets there.
    const places = orbits.slice(near).map((orbit) => seen(orbit, 0));
    const company = (here: Point): number =>
      places.reduce((sum, { x, y }) => sum + ((x - here.x) ** 2 + (y - here.y) ** 2 < COMPANY_RADIUS ** 2 ? 1 : 0), 0);
    let most = -1;
    let asked = 0;
    for (const [index, place] of places.entries()) {
      const radius = orbits[near + index]?.radius ?? 0;
      if (radius <= 0.4 || radius >= 0.6) continue;
      const around = company(place);
      if (around > most) [most, hisStar] = [around, near + index];
      asked += 1;
      if (asked === CANDIDATES) break;
    }
  };

  /** Dot size follows the galaxy's, or a small phone gets moire and a wide screen gets dust. */
  const unit = (g: Geometry): number => Math.max(0.85, Math.min(1.9, g.radius / 520));

  /** The galaxy as it is seen now, with the camera this close to his light. */
  const lensOf = (g: Geometry, zoom: number): Lens => {
    const turned = projectionOf(spin);
    const { discX, discY, lift } = stars;
    const his = projected(turned, discX[hisStar] ?? 0, discY[hisStar] ?? 0, lift[hisStar] ?? 0);
    const size = g.radius * (1 + (CLOSE_UP - 1) * zoom);
    const focus = { x: g.heart.x + his.x * g.radius, y: g.heart.y + his.y * g.radius };
    return {
      xx: turned.xx * size,
      xy: turned.xy * size,
      xLift: turned.xLift * size,
      yx: turned.yx * size,
      yy: turned.yy * size,
      yLift: turned.yLift * size,
      x: focus.x + (g.his.x - focus.x) * zoom - his.x * size,
      y: focus.y + (g.his.y - focus.y) * zoom - his.y * size
    };
  };

  /** Where a star of the galaxy is through that lens. */
  const through = (lens: Lens, star: number): Point => {
    const { x, y } = projected(lens, stars.discX[star] ?? 0, stars.discY[star] ?? 0, stars.lift[star] ?? 0);
    return { x: lens.x + x, y: lens.y + y };
  };

  /** Behind everything, and going by: the stars from one number to another. Whatever leaves on one side comes in on the other. */
  const aimAtTheFarSky = (g: Geometry, first: number, until: number, scale: number): void => {
    const { farX, farY, delay, size, home, toX, toY, toSize, toPass, tailX, tailY } = stars;
    const width = g.width + PASSING.margin * 2;
    const height = g.height + PASSING.margin * 2;
    const goneX = (passed.x * g.height) / width;
    const goneY = (passed.y * g.height) / height;
    const blown = Math.hypot(wind.x, wind.y);
    const trail = blown <= PASSING.trailFrom ? 0 : -g.height * PASSING.trailSeconds * (1 - PASSING.trailFrom / blown);
    for (let star = first; star < until; star += 1) {
      const speed = PASSING.slowest + PASSING.spread * (delay[star] ?? 0);
      const across = (farX[star] ?? 0) + goneX * speed;
      const along = (farY[star] ?? 0) + goneY * speed;
      toX[star] = (across - Math.floor(across)) * width - PASSING.margin;
      toY[star] = (along - Math.floor(along)) * height - PASSING.margin;
      toSize[star] = (size[star] ?? 0) * scale;
      toPass[star] = home[star] ?? 0;
      tailX[star] = wind.x * trail * speed;
      tailY[star] = wind.y * trail * speed;
    }
  };

  const isFace = (): boolean => figure === 'face' || figure === 'bitter' || figure === 'smile';

  const frameOf = (shown: Figure, print: Print, g: Geometry): { readonly at: Point; readonly height: number } =>
    shown === 'question' ? { at: g.question.at, height: Math.min(g.question.height, g.question.width / print.aspect) } : g.face;

  /** What is under the mouth goes down with the voice, less and less until the chin, so it opens and the jaw stays on. */
  const jawDrop = (x: number, y: number): number => {
    if (y < MOUTH.y || y > JAW.chin) return 0;
    const aside = (x - MOUTH.x) / JAW.width;
    return loudness * JAW.drop * Math.exp(-aside * aside * 2) * (1 - (y - MOUTH.y) / (JAW.chin - MOUTH.y));
  };

  /** How many have a part in what is up. They are the first of the ones that are not far. */
  const acts = (): number => (acting === null ? 0 : Math.min(acting.play.count, stars.count - stars.near));

  /** How far into the arrow this star is, 0 to 1. They do not all set off at once. */
  const inArrow = (star: number): number =>
    camera.arrow === 0 || !inLine.has(star) ? 0 : easeInOut(Math.min(1, Math.max(0, (camera.arrow - (stars.delay[star] ?? 0) * ARROW.delay) / (1 - ARROW.delay))));

  /** Takes the ones of the arrow from their place in the galaxy to the one they have in it. */
  const lineUp = (g: Geometry, scale: number): void => {
    if (camera.arrow === 0) return;
    const { toX, toY, toSize, toPass } = stars;
    const nudge = Math.sin(clock * Math.PI * 2 * ARROW.rate) * ARROW.nudge * scale;
    for (const [star, place] of inLine) {
      const share = inArrow(star);
      const [x, y, size] = [toX[star] ?? 0, toY[star] ?? 0, toSize[star] ?? 0];
      toX[star] = x + (place.x + g.arrow.towards.x * nudge - x) * share;
      toY[star] = y + (place.y + g.arrow.towards.y * nudge - y) * share;
      toSize[star] = size + (ARROW.dot * scale - size) * share;
      if (share > 0.5) toPass[star] = passOf('orange');
    }
  };

  /** Where the question has ink on screen, or null until it is printed. */
  const questionBox = (g: Geometry): Box | null => {
    const print = prints.get('question');
    return print === undefined || questionInk === null ? null : boxOf(frameOf('question', print, g), questionInk);
  };

  /** The room the galaxy leaves the question. Worked out once for every place the question goes to. */
  let questionRoom: Room | null = null;
  const makeRoomForTheQuestion = (): void => {
    const ink = geometry === null ? null : questionBox(geometry);
    if (geometry === null || ink === null) return;
    const { room } = geometry.question.ring;
    questionRoom = { x: ink.left + ink.width / 2, y: ink.top + ink.height / 2, rx: (ink.width / 2) * room.x, ry: (ink.height / 2) * room.y };
  };

  /** A place of the galaxy around the question, as far as the room it leaves. */
  const ringPlace = (orbit: Orbit, g: Geometry, room: Room): Point => {
    const { radius, view } = g.question.ring;
    const p = seen(orbit, spin, view);
    return outOf(room, 1, room.x + p.x * radius, room.y + p.y * radius, 0);
  };

  /** The galaxy the question came out of, from this star on. Its inner edge is a little further out for some than for others. */
  const aimAtTheRing = (g: Geometry, room: Room, first: number, scale: number): void => {
    const { count, discX, discY, lift, delay, size, home, toX, toY, toSize, toPass, tailX, tailY } = stars;
    const { radius, view } = g.question.ring;
    const turned = projectionOf(spin, view);
    for (let star = first; star < count; star += 1) {
      const p = projected(turned, discX[star] ?? 0, discY[star] ?? 0, lift[star] ?? 0);
      const seed = delay[star] ?? 0;
      const place = outOf(room, 1, room.x + p.x * radius, room.y + p.y * radius, seed, 1 + seed * RING_LOOK.fray);
      toX[star] = place.x;
      toY[star] = place.y;
      toSize[star] = (size[star] ?? 0) * scale * RING_LOOK.dot;
      toPass[star] = home[star] ?? 0;
      tailX[star] = tailY[star] = 0;
    }
  };

  const aimAtTheGalaxy = (g: Geometry, scale: number): void => {
    const { count, near, discX, discY, lift, size, home, courage, toX, toY, toSize, toPass } = stars;
    const { xx, xy, xLift, yx, yy, yLift, x, y } = lensOf(g, camera.zoom);
    const grown = scale * (1 + camera.zoom * 1.5);
    for (let star = near; star < count; star += 1) {
      const across = discX[star] ?? 0;
      const down = discY[star] ?? 0;
      const up = lift[star] ?? 0;
      toX[star] = x + across * xx + down * xy + up * xLift;
      toY[star] = y + across * yx + down * yy + up * yLift;
      toSize[star] = (size[star] ?? 0) * grown;
      toPass[star] = home[star] ?? 0;
    }
    lineUp(g, scale);
    if (camera.fear <= 0) return;
    for (let star = near; star < count; star += 1) if ((courage[star] ?? 1) <= camera.fear) toPass[star] = passOf('red');
  };

  const aimAtThePicture = (g: Geometry, play: Play): void => {
    const { near, toX, toY, toSize, toPass } = stars;
    const { at } = g.scene;
    const height = g.scene.height * (1 + closer);
    const size = height / SCENE.height;
    for (let slot = 0; slot < acts(); slot += 1) {
      const star = near + slot;
      const y = play.y[slot] ?? 0;
      const shake = camera.shake === 0 ? 0 : camera.shake * Math.sin(clock * 57 + y * 0.016) * 0.022 * height;
      toX[star] = at.x + ((play.x[slot] ?? 0) - SCENE.width / 2) * size + shake;
      toY[star] = at.y + (y - SCENE.height / 2) * size;
      toSize[star] = (play.size[slot] ?? 0) * size;
      toPass[star] = (play.ink[slot] ?? 0) + (slot >= play.over ? INKS.length : 0);
    }
  };

  const aimAtThePrint = (g: Geometry, print: Listed, dots: number): void => {
    const { near, toX, toY, toSize, toPass } = stars;
    const { at, height } = frameOf(figure, print, g);
    const breath = figure === 'question' ? 0 : Math.sin(clock * 0.8) * 0.007;
    const isTalking = loudness > 0 && isFace();
    for (let dot = 0; dot < dots; dot += 1) {
      const star = near + dot;
      const x = print.x[dot] ?? 0;
      const y = print.y[dot] ?? 0;
      const shake = camera.shake === 0 ? 0 : camera.shake * Math.sin(clock * 57 + y * 7) * 0.022;
      toX[star] = at.x + (x + shake + y * breath) * height;
      toY[star] = at.y + (y * (1 + breath) + (isTalking ? jawDrop(x, y) : 0)) * height;
      toSize[star] = print.pitch * height * DOT_FILL;
      toPass[star] = print.pass[dot] ?? 0;
    }
    if (figure === 'question') setInStars(print, dots, print.pitch * height);
  };

  /** From ink to starlight: each dot of the question with its own size and colour, and a light that goes along it. */
  const setInStars = (print: Listed, dots: number, pitch: number): void => {
    const { near, delay, grains, toX, toY, toSize, toPass } = stars;
    for (let dot = 0; dot < dots; dot += 1) {
      const star = near + dot;
      const grain = grains[star];
      if (grain === undefined) return;
      const twinkle = grain.twinkle === 0 ? 0 : Math.sin((clock * grain.twinkle + (delay[star] ?? 0)) * Math.PI * 2) * QUESTION_LIGHT.twinkle;
      const shine = options.still ? 0 : shineAt((print.x[dot] ?? 0) / print.aspect + (print.y[dot] ?? 0) * QUESTION_LIGHT.slant, clock) * QUESTION_LIGHT.shine;
      toX[star] = (toX[star] ?? 0) + grain.x * pitch;
      toY[star] = (toY[star] ?? 0) + grain.y * pitch;
      toSize[star] = (toSize[star] ?? 0) * grain.size * (1 + twinkle + shine);
      toPass[star] = passOf(grain.ink);
    }
  };

  /** Works out where every star belongs right now, and how it looks there. */
  const aim = (g: Geometry): void => {
    const { count, near, delay, toSize, toPass, tailX, tailY } = stars;
    const scale = unit(g);
    aimAtTheFarSky(g, 0, near, scale);
    if (figure === 'question') {
      for (let star = 0; star < near; star += 1) {
        if ((delay[star] ?? 1) >= DUSK.share) continue;
        toSize[star] = (toSize[star] ?? 0) * DUSK.growth;
        toPass[star] = passOf('blue');
      }
    }
    const print = figure === 'galaxy' ? undefined : prints.get(figure);
    let drawing = count - near;
    if (acting !== null) {
      aimAtThePicture(g, acting.play);
      drawing = acts();
    } else if (print === undefined) {
      aimAtTheGalaxy(g, scale);
    } else {
      drawing = Math.min(drawing, print.x.length);
      aimAtThePrint(g, print, drawing);
    }
    // Only what is in the sky behind leaves a trail.
    tailX.fill(0, near, near + drawing);
    tailY.fill(0, near, near + drawing);
    // Left over once the figure is full. Around the question they are the galaxy it came out of. Around the rest, only sky.
    if (figure === 'question' && acting === null && questionRoom !== null) aimAtTheRing(g, questionRoom, near + drawing, scale);
    else aimAtTheFarSky(g, near + drawing, count, scale * 0.7);
  };

  /** Where a point ends up once a room has been made for something else, a bit wider for some than for others. */
  const outOf = (room: Room, open: number, x: number, y: number, seed: number, wide = 1): Point => {
    const dx = x - room.x;
    const dy = y - room.y;
    const across = room.rx * wide;
    const down = room.ry * wide;
    const distance = Math.sqrt((dx / across) ** 2 + (dy / down) ** 2);
    if (distance >= CLEARING_REACH) return { x, y };
    const to = clearedDistance(distance, open);
    // Dead centre has no way out of its own, so it takes one from the star's seed.
    if (distance < 0.001) return { x: room.x + Math.cos(seed * Math.PI * 2) * to * across, y: room.y + Math.sin(seed * Math.PI * 2) * to * down };
    return { x: room.x + (dx * to) / distance, y: room.y + (dy * to) / distance };
  };

  /** Moves a star out of the clearing, in place. Only the galaxy opens up: what it draws is whole until it has melted. */
  const makeWay = (star: number, there: number): void => {
    const isGalaxy = figure === 'galaxy' ? there : 1 - there;
    if (isGalaxy <= 0) return;
    const { x, y, delay } = stars;
    const place = outOf(clearing, camera.open * (1 - inArrow(star)) * isGalaxy, x[star] ?? 0, y[star] ?? 0, delay[star] ?? 0);
    x[star] = place.x;
    y[star] = place.y;
  };

  /** How long what is up has been acting. It starts when the stars have come. */
  const actedFor = (): number => (acting === null ? 0 : Math.max(0, clock - acting.began - CURTAIN_SECONDS));
  const calmFor = (): number => (calmFrom === null ? 0 : clock - calmFrom);
  /** Starts a picture, or takes it from where it had been left. */
  const actOut = (play: Play): typeof acting => ({ play, began: clock - (comesOver ? CURTAIN_SECONDS + play.scene.lasts : 0) });

  const placeStars = (g: Geometry, dt: number): void => {
    if (options.still) acting?.play.at(acting.play.scene.best);
    else acting?.play.at(actedFor(), calmFor());
    aim(g);
    const { count, x, y, wasX, wasY, drawn, pass, toX, toY, toSize, toPass } = stars;
    if (dt > 0) {
      wasX.set(x);
      wasY.set(y);
      lasted = dt;
    }
    if (travel < 1) {
      travelOn();
      return;
    }
    x.set(toX);
    y.set(toY);
    drawn.set(toSize);
    pass.set(toPass);
    if (camera.open > 0 && figure === 'galaxy') for (let star = 0; star < count; star += 1) makeWay(star, 1);
  };

  /** Every star on its way from where it set off to where it belongs. */
  const travelOn = (): void => {
    const { count, near, x, y, drawn, pass, toX, toY, toSize, toPass, fromX, fromY, fromSize, fromPass, goesX, goesY, waits, isRelit } = stars;
    // What a star had when it set off wears out.
    const since = travel * travelSeconds();
    const coasts = MOMENTUM.seconds * (1 - Math.exp(-since / MOMENTUM.seconds));
    const waiting = isRelighting ? DARK.waiting : DELAY_SHARE;
    for (let star = 0; star < count; star += 1) {
      const t = easeInOut(Math.min(1, Math.max(0, (travel - (waits[star] ?? 0) * waiting) / (1 - waiting))));
      // The far ones are in their place in every figure, and they may be going by fast.
      if (t >= 1 || star < near || isRelit[star] === 1) {
        x[star] = toX[star] ?? 0;
        y[star] = toY[star] ?? 0;
      } else {
        const startX = (fromX[star] ?? 0) + (goesX[star] ?? 0) * coasts;
        const startY = (fromY[star] ?? 0) + (goesY[star] ?? 0) * coasts;
        const dx = (toX[star] ?? 0) - startX;
        const dy = (toY[star] ?? 0) - startY;
        const bow = Math.sin(t * Math.PI) * SWIRL;
        x[star] = startX + dx * t - dy * bow;
        y[star] = startY + dy * t + dx * bow;
      }
      const size = fromSize[star] ?? 0;
      drawn[star] = size + ((toSize[star] ?? 0) - size) * t;
      pass[star] = (t < 0.5 ? fromPass[star] : toPass[star]) ?? 0;
      if (camera.open > 0) makeWay(star, t);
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
    if (pointer === null && !arePushed) return;
    arePushed = false;
    const { count, x, y, pushX, pushY, speedX, speedY } = stars;
    for (let star = 0; star < count; star += 1) {
      let atX = pushX[star] ?? 0;
      let atY = pushY[star] ?? 0;
      let goesX = speedX[star] ?? 0;
      let goesY = speedY[star] ?? 0;
      let held = false;
      if (pointer !== null) {
        const dx = (x[star] ?? 0) + atX - pointer.x;
        const dy = (y[star] ?? 0) + atY - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < PUSH.pointerReach && distance > 0.5) {
          held = true;
          const force = (1 - distance / PUSH.pointerReach) * PUSH.pointerForce * holds * dt;
          goesX += (dx / distance) * force;
          goesY += (dy / distance) * force;
        }
      }
      if (atX === 0 && atY === 0 && goesX === 0 && goesY === 0) continue;
      goesX += (-PUSH.stiffness * atX - PUSH.damping * goesX) * dt;
      goesY += (-PUSH.stiffness * atY - PUSH.damping * goesY) * dt;
      atX += goesX * dt;
      atY += goesY * dt;
      // A star the pointer still holds must keep its small push, or it would drop it and take it back on every frame.
      if (!held && Math.abs(atX) + Math.abs(atY) + Math.abs(goesX) + Math.abs(goesY) < 0.05) {
        atX = atY = goesX = goesY = 0;
      } else {
        arePushed = true;
        // A star leaning on a resting pointer is not going anywhere, so it is no reason to keep drawing.
        if (!held || Math.abs(goesX) + Math.abs(goesY) > HELD_SPEED) ringing = true;
      }
      pushX[star] = atX;
      pushY[star] = atY;
      speedX[star] = goesX;
      speedY[star] = goesY;
    }
  };

  const wordsBox = ({ text, px }: Words, x: number, y: number): Box => {
    const width = Array.from(text).reduce((sum, letter) => sum + (letter >= FIRST_WIDE_LETTER ? 1 : MONO_ADVANCE), 0) * px;
    return { left: x - LAMP.radius * px, top: y - px / 2, width: (LAMP.radius * 2 + LAMP.gap) * px + width, height: px };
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
    inLine.clear();
    const { left, top, width, height } = arrowBox(g);
    const middle = { x: left + width / 2, y: top + height / 2 };
    const lens = lensOf(g, 1);
    const free: { readonly star: number; readonly away: number }[] = [];
    for (let star = stars.near; star < stars.count; star += 1) {
      if (star === hisStar || said.has(star)) continue;
      const place = through(lens, star);
      free.push({ star, away: Math.hypot(place.x - middle.x, place.y - middle.y) });
    }
    free.sort((one, other) => one.away - other.away);
    arrowDots(g.arrow, ARROW.pitch * unit(g)).forEach((dot, index) => {
      const nearest = free[index];
      if (nearest !== undefined) inLine.set(nearest.star, dot);
    });
  };

  /** Gives lines to the lights that can carry one without touching another, the page's own text or his light. */
  const handOutWords = (g: Geometry): void => {
    said.clear();
    const lens = lensOf(g, 1);
    const places: { readonly star: number; readonly at: Point }[] = [];
    for (let star = stars.near; star < stars.count; star += 1) {
      if (star === hisStar) continue;
      const place = through(lens, star);
      places.push({ star, at: clearingAhead === null ? place : outOf(clearingAhead, 1, place.x, place.y, stars.delay[star] ?? 0) });
    }
    const isNarrow = g.width < NARROW;
    const size = WORDS_PX * unit(g);
    const gapX = WORDS_GAP.x * size;
    const gapY = isNarrow ? size * 0.8 : WORDS_GAP.y * size;
    const taken: Box[] = [{ left: g.his.x - 40, top: g.his.y - size, width: 400, height: size * 2 }, arrowBox(g)];
    const fits = (box: Box): boolean => {
      if (box.left < VIEW_EDGE || box.left + box.width > g.width - VIEW_EDGE || box.top < VIEW_EDGE || box.top + box.height > g.height - VIEW_EDGE) return false;
      if (inFront.some((solid) => touch(box, solid, 4, 4))) return false;
      return !quiet.some((printed) => touch(box, printed, 14, 10)) && !taken.some((other) => touch(box, other, gapX, gapY));
    };
    const enough = isNarrow ? ENOUGH_ROOM_NARROW : Infinity;
    const write = (words: Words): void => {
      let best: { readonly star: number; readonly box: Box } | null = null;
      let mostRoom = -1;
      // It takes the same room wherever it goes, and measuring it for every light would stop the sky for a moment.
      const { left, top, width, height } = wordsBox(words, 0, 0);
      for (const { star, at } of places) {
        if (said.has(star)) continue;
        const box: Box = { left: left + at.x, top: top + at.y, width, height };
        if (!fits(box)) continue;
        // They go as far as they can from each other and from the page's text, so the eye takes them one by one.
        const room = Math.min(enough, ...taken.map((other) => between(box, other)), ...quiet.map((printed) => between(box, printed) * 1.6));
        if (room <= mostRoom) continue;
        best = { star, box };
        mostRoom = room;
      }
      if (best === null) return;
      said.set(best.star, words);
      taken.push(best.box);
    };

    // The longest first: they are the hardest to place, and on a phone the short ones would leave them no room.
    const px = isNarrow ? PLAIN_PX_NARROW : PLAIN_PX * unit(g);
    for (const text of [...writing].sort((one, other) => other.length - one.length)) write({ text, px, from: TELLING.start + writing.indexOf(text) * TELLING.every });
  };

  /** How much of a line is in by now, 0 to 1. */
  const isIn = ({ from }: Words): number => (from === 0 ? 1 : Math.min(1, Math.max(0, (camera.told - from) / TELLING.fade)));

  /** His line is drawn on the canvas, so the stars keep clear of it too while it shows. */
  const quietBoxes = (g: Geometry): readonly Box[] => {
    const boxes = [...quiet, ...lights.written()];
    if (camera.his > 0.5) boxes.push({ left: g.his.x - 20, top: g.his.y - 20, width: hisWidth + 50, height: 40 });
    if (camera.words < 0.3) return boxes;
    for (const [star, words] of said) boxes.push(wordsBox(words, stars.x[star] ?? 0, stars.y[star] ?? 0));
    return boxes;
  };
  let hisWidth = 0;
  /** The left, top, right and bottom of each of them on this frame, one after another. */
  let quietEdges = new Float64Array(0);

  /** 1 in open sky, 0 over text, and a short ramp between so nothing pops as the sky turns. */
  const roomAt = (x: number, y: number, edge = QUIET_EDGE): number => {
    let level = 1;
    for (let box = 0; box < quietEdges.length; box += 4) {
      const outX = Math.max((quietEdges[box] ?? 0) - x, 0, x - (quietEdges[box + 2] ?? 0));
      if (outX >= edge) continue;
      const outY = Math.max((quietEdges[box + 1] ?? 0) - y, 0, y - (quietEdges[box + 3] ?? 0));
      if (outY < edge) level = Math.min(level, Math.sqrt(outX * outX + outY * outY) / edge);
    }
    return level;
  };

  /** How much of a star has gone where words are about to be. What a picture leaves there goes little by little, or they would cut it. */
  const hushed = (star: number): number =>
    wasDrawn && travel < 1 ? Math.min(1, Math.max(0, (travel * travelSeconds() - (stars.waits[star] ?? 0) * HUSH.spread) / HUSH.seconds)) : 1;

  /** How many of the stars each pass has on this frame, and then where its next one goes. */
  const passes = new Uint16Array(PASSES.length);

  /** Works out how big every star is drawn, and puts them in the order they are: the passes go one over another. Says how many. */
  const lookAtThem = (g: Geometry): number => {
    const { count, near, x, y, pushX, pushY, drawn, pass, delay, shown, order } = stars;
    const middle = waveFrom ?? (figure === 'galaxy' ? g.heart : figure === 'question' ? g.question.at : isFace() ? g.face.at : g.scene.at);
    const swells = figure === 'question' ? WAVE.question : WAVE.swells;
    const louder = loudness > 0 && figure === 'galaxy' ? 1 + loudness * SWELL : 1;
    const frays = wasDrawn && travel < 1 ? FRAYED_EDGE * (1 - travel) : 0;
    const acting = near + acts();
    passes.fill(0);
    for (let star = 0; star < count; star += 1) {
      shown[star] = 0;
      let size = drawn[star] ?? 0;
      if (size === 0 || star === hisStar) continue;
      const atX = (x[star] ?? 0) + (pushX[star] ?? 0);
      const atY = (y[star] ?? 0) + (pushY[star] ?? 0);
      if (atX < -8 || atY < -8 || atX > g.width + 8 || atY > g.height + 8) continue;
      const isFar = star < near;
      const room = roomAt(atX, atY, isFar ? QUIET_EDGE : QUIET_EDGE + (delay[star] ?? 0) * frays);
      if (room < 1) size *= isFar ? room : 1 - (1 - room) * hushed(star);
      // With something to read among them, the rest step back.
      if (camera.words > 0) size *= 1 - camera.words * (said.has(star) ? 1 : (1 - TOLD_DOTS) * (1 - inArrow(star)));
      if (!isFar) {
        if (camera.wave >= 0) {
          const dx = atX - middle.x;
          const dy = (atY - middle.y) * 1.4;
          const away = Math.sqrt(dx * dx + dy * dy) / g.radius - camera.wave * 1.5;
          size *= 1 + swells * Math.exp(-away * away * 40) * (1 - camera.wave);
        }
        size *= louder;
      }
      if (camera.dark > 0 && (isFar || star >= acting)) size *= 1 - camera.dark;
      if (size < 0.15) continue;
      shown[star] = size;
      const own = pass[star] ?? 0;
      passes[own] = (passes[own] ?? 0) + 1;
    }
    let many = 0;
    for (let own = 0; own < passes.length; own += 1) {
      const those = passes[own] ?? 0;
      passes[own] = many;
      many += those;
    }
    for (let star = 0; star < count; star += 1) {
      if (shown[star] === 0) continue;
      const own = pass[star] ?? 0;
      const next = passes[own] ?? 0;
      order[next] = star;
      passes[own] = next + 1;
    }
    return many;
  };

  const drawDots = (g: Geometry, on: Dots): void => {
    const { x, y, pushX, pushY, pass, tailX, tailY, drawn, shown, order } = stars;
    const many = lookAtThem(g);
    let last = -1;
    for (let next = 0; next < many; next += 1) {
      const star = order[next] ?? 0;
      const own = pass[star] ?? 0;
      if (own !== last) on.ink(inkOf(own));
      last = own;
      const atX = (x[star] ?? 0) + (pushX[star] ?? 0);
      const atY = (y[star] ?? 0) + (pushY[star] ?? 0);
      const size = shown[star] ?? 0;
      on.dot(atX, atY, size);
      const trailX = tailX[star] ?? 0;
      const trailY = tailY[star] ?? 0;
      if (trailX === 0 && trailY === 0) continue;
      for (const [share, left] of TRAIL) on.dot(atX + trailX * share, atY + trailY * share, size * left);
    }
    if (hisStar < 0 || isHisLit()) return;
    on.ink(inkOf(pass[hisStar] ?? 0));
    on.dot((x[hisStar] ?? 0) + (pushX[hisStar] ?? 0), (y[hisStar] ?? 0) + (pushY[hisStar] ?? 0), drawn[hisStar] ?? 0);
  };

  /** Her hand: what of it is behind him, or on this side. */
  const drawHand = (on: Dots, isInFront: boolean): void => {
    if (grip === null) return;
    for (const ink of INKS) {
      on.ink(colour[ink]);
      for (const star of hand) {
        if (star.ink !== ink || star.isInFront !== isInFront || star.size === 0) continue;
        const size = star.size * roomAt(star.x, star.y);
        if (size >= 0.15) on.dot(star.x, star.y, size);
      }
    }
  };

  /** What of her hand is on this side of him. Its canvas has a size only while there is something to put on it. */
  const drawInFront = (g: Geometry): void => {
    if (over === null || inFrontOfHim === null) return;
    if (grip === null && !lights.isRoundHim()) {
      if (over.canvas.width > 0) over.canvas.width = 0;
      return;
    }
    if (over.canvas.width !== canvas.width) over.canvas.width = canvas.width;
    if (over.canvas.height !== canvas.height) over.canvas.height = canvas.height;
    inFrontOfHim.begin(g.width, g.height);
    drawHand(inFrontOfHim, true);
    inFrontOfHim.end();
  };

  /** A colour that comes from somewhere as print does: dots that grow until there is nothing between them. */
  const drawSpread = (g: Geometry, from: Point, ink: string, spread: number): void => {
    if (spread <= 0) return;
    dots.ink(ink);
    if (spread >= 1) {
      dots.flood();
      return;
    }
    const pitch = SPREAD.pitch * unit(g);
    const far = farthest(g.width, g.height, from);
    for (let row = 0; row * pitch < (g.height + pitch) * 2; row += 1) {
      const y = (row * pitch) / 2;
      for (let x = ((row % 2) * pitch) / 2; x < g.width + pitch; x += pitch) {
        const dx = x - from.x;
        const dy = y - from.y;
        const size = spreadAt(Math.hypot(dx, dy) / far, Math.atan2(dy, dx), spread) * SPREAD.dot * pitch;
        if (size >= 0.3) dots.dot(x, y, size);
      }
    }
  };

  /** Behind the drawing and off the words, like the rest of the far sky. */
  const drawTheFall = (g: Geometry): void => {
    if (falling === null) return;
    const scale = Math.max(1, unit(g));
    dots.ink(colour.paper);
    for (const { x, y, size } of fallingAt(falling.which, clock - falling.began, g.width, g.height)) {
      const shown = size * scale * roomAt(x, y);
      if (shown >= 0.3) dots.dot(x, y, shown);
    }
    if (clock - falling.began >= FALL_LASTS) falling = null;
  };

  /** The sky of the next place, with the bright edge that goes in front of it. */
  const drawTide = (g: Geometry): void => {
    if (tide === null) return;
    const { from, ink, edge, spread } = tide;
    drawSpread(g, from, token[edge ?? ink], spread <= 0 ? 0 : Math.min(1, spread + SPREAD.leads * Math.min(1, spread * 8)));
    drawSpread(g, from, token[ink], spread);
  };

  /** The flash of the few that have one: a cross of whole pixels, that grows and goes by steps. */
  const drawFlashes = (g: Geometry): void => {
    if (figure !== 'question' || options.still || travel < 1) return;
    const pixel = Math.max(1, Math.round(unit(g) * 1.4));
    for (const star of flashing) {
      const arms = glintAt(star, clock);
      if (arms === 0) continue;
      const { x, y } = whereIs(star);
      const [left, top] = [Math.round(x), Math.round(y)];
      if (roomAt(left, top) < 1) continue;
      const ink = PASSES[stars.pass[star] ?? 0] ?? 'paper';
      context.fillStyle = colour[ink === 'blue' ? 'pale' : ink];
      context.fillRect(left - arms * pixel, top, (arms * 2 + 1) * pixel, pixel);
      context.fillRect(left, top - arms * pixel, pixel, (arms * 2 + 1) * pixel);
    }
  };

  /** Where a star is on the screen, push and all. */
  const whereIs = (star: number): Point => ({ x: (stars.x[star] ?? 0) + (stars.pushX[star] ?? 0), y: (stars.y[star] ?? 0) + (stars.pushY[star] ?? 0) });

  const drawWords = (): void => {
    if (camera.words < 0.02) return;
    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.fillStyle = colour.paper;
    for (const [star, words] of said) {
      const { text, px } = words;
      const { x, y } = whereIs(star);
      context.globalAlpha = camera.words * (1 - camera.his * 0.5) * isIn(words);
      context.font = `500 ${px.toFixed(1)}px ${MONO}`;
      context.fillText(text, x + (LAMP.radius + LAMP.gap) * px, y);
      context.beginPath();
      context.arc(x, y, LAMP.radius * px * isIn(words), 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  };

  /** Until she shows him which one is his, it is one more dot. */
  const isHisLit = (): boolean => camera.his > 0;

  const drawHisLight = (g: Geometry): void => {
    if (hisStar < 0 || !isHisLit()) return;
    const { x, y } = whereIs(hisStar);
    const size = (stars.drawn[hisStar] ?? 0) + camera.his * 5;
    context.fillStyle = colour.orange;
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

  /** Something is up that is not a dot. */
  const isWriting = (): boolean => figure === 'question' || lights.isUp() || camera.words > 0 || isHisLit() || drops.length > 0;
  // It may be a canvas that another sky has left something on.
  let wasWriting = true;

  const draw = (g: Geometry): void => {
    quietEdges = Float64Array.from(quietBoxes(g).flatMap(({ left, top, width, height }) => [left, top, left + width, top + height]));
    dots.begin(g.width, g.height);
    drawTide(g);
    drawTheFall(g);
    drawDots(g, dots);
    drawHand(dots, false);
    dots.end();
    drawInFront(g);
    const writes = isWriting();
    // On its own canvas, what is written has to be wiped by itself. An empty one is left alone: it is as big as the screen.
    if (dots !== byHand && (writes || wasWriting)) byHand.begin(g.width, g.height);
    wasWriting = writes;
    if (!writes) return;
    drawFlashes(g);
    const around = aroundTheQuestion(g);
    if (around !== null) lights.draw(around);
    drawWords();
    drawHisLight(g);
    drawDrops(g);
  };

  /** What the lights need to know about everything else on the last screen. Null until there is a question to go around. */
  const aroundTheQuestion = (g: Geometry): Around | null => {
    const room = questionRoom;
    const question = questionBox(g);
    if (room === null || question === null) return null;
    return {
      width: g.width,
      question,
      room,
      scale: unit(g),
      place: (orbit) => ringPlace(orbit, g, room),
      isClear: (box) => {
        if (box.left < EDGE_OF_LIGHTS || box.left + box.width > g.width - EDGE_OF_LIGHTS || box.top < EDGE_OF_LIGHTS || box.top + box.height > g.height) return false;
        return ![question, ...quiet, ...inFront].some((other) => touch(box, other, LIGHT_GAP, g.question.ring.air));
      }
    };
  };

  /** Every light on the last screen takes one of the stars that are turning around the question. */
  const settleLights = (afresh: boolean): void => {
    const print = prints.get('question');
    if (geometry === null || print === undefined || figure !== 'question') return;
    const around = aroundTheQuestion(geometry);
    if (around === null) return;
    const free = stars.orbits.slice(stars.near + print.dots.length).map((orbit) => ({ orbit, at: around.place(orbit) }));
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
    lights.settle(around, geometry.question.ring.lights, nearest, afresh);
  };

  const isBusy = (): boolean =>
    dirty || travel < 1 || ringing || drops.length > 0 || gsap.isTweening(camera) || gsap.isTweening(clearing);

  const frame = (_time: number, deltaMs: number): void => {
    if (geometry === null) return;
    if (leaving !== null) {
      if (!leaving.isPageDrawn) {
        leaving.isPageDrawn = true;
        return;
      }
      leave();
    }
    const dt = Math.min(MAX_STEP, deltaMs / 1000);
    const alive = !options.still && isPressRunning();
    if (!alive && !isBusy()) return;
    dirty = false;
    if (alive) {
      const before = actedFor();
      // Not held back like the rest on a slow computer: what is acted out has to keep up with what is being said.
      clock += deltaMs / 1000;
      if (acting !== null) options.acted?.(acting.play.scene, before, actedFor());
      // Close up, the same turn would carry the words off the screen.
      spin += dt * SPIN_PER_SECOND * (1 - camera.zoom * 0.96) * (figure === 'question' ? LAST_SPIN : 1 + whirling);
      passed.x += wind.x * dt;
      passed.y += wind.y * dt;
      closing += ((calmFrom === null || closer >= CLOSER.most ? 0 : CLOSER.each) - closing) * (1 - Math.exp(-dt / CLOSER.eases));
      closer += closing * dt;
    }
    if (travel < 1) travel = Math.min(1, travel + dt / travelSeconds());
    for (const drop of drops) drop.age += dt / DROP_SECONDS;
    drops = drops.filter((drop) => drop.age < 1);
    placeStars(geometry, dt);
    placeHand(geometry);
    if (!options.still) stepPushes(dt);
    const around = aroundTheQuestion(geometry);
    if (around !== null) lights.step(dt, around);
    // The talk goes on in a hidden tab, and there it is only heard. The stars are drawn where they got to on the way back.
    if (document.hidden) {
      dirty = true;
      return;
    }
    draw(geometry);
  };

  const travelSeconds = (): number =>
    isRelighting ? DARK.seconds : figure === 'galaxy' || figure === 'question' || isFace() ? TRAVEL_SECONDS : PICTURE_TRAVEL_SECONDS;

  /** Every star trades places with the one that is best placed for where it has to go. Nobody sees it: they are all alike. */
  const tradePlaces = (g: Geometry, before: Play | null): void => {
    aim(g);
    const { count, near, x, y, pushX, pushY, drawn, toX, toY, toSize } = stars;
    const many = count - near;
    const from = { x: new Float32Array(many), y: new Float32Array(many) };
    const to = { x: new Float32Array(toX.subarray(near)), y: new Float32Array(toY.subarray(near)) };
    const seenNow = new Uint8Array(many);
    const willBeSeen = new Uint8Array(many);
    const tied = new Uint8Array(many);
    // Up close, the ones that say something or point at his light are themselves.
    const isUpClose = closeness !== 'far' || camera.words > 0.02 || camera.arrow > 0;
    for (let index = 0; index < many; index += 1) {
      const star = near + index;
      from.x[index] = (x[star] ?? 0) + (pushX[star] ?? 0);
      from.y[index] = (y[star] ?? 0) + (pushY[star] ?? 0);
      seenNow[index] = (drawn[star] ?? 0) > SEEN_SIZE ? 1 : 0;
      willBeSeen[index] = (toSize[star] ?? 0) > SEEN_SIZE ? 1 : 0;
      tied[index] = star === hisStar || (isUpClose && (said.has(star) || inLine.has(star))) ? 1 : 0;
    }
    const after = acting?.play ?? null;
    const both = before === null || after === null ? null : { before, after };
    const shared = both?.after.shares.flatMap((share) => {
      const same = both.before.shares.find(({ id }) => id === share.id);
      return same === undefined ? [] : [{ before: same, after: share }];
    });
    const home = both === null ? null : { before: { x: both.before.homeX, y: both.before.homeY }, after: { x: both.after.homeX, y: both.after.homeY } };
    swap(trade({ from, to, seen: seenNow, willBeSeen, tied, shared: shared ?? [], home }));
    setTheWave(after ?? before, after === null);
  };

  /** Each star takes over from the one it was given: where it is, how it looks and how it was moving. */
  const swap = (given: Int32Array): void => {
    const { near, x, y, wasX, wasY, drawn, pass, pushX, pushY, speedX, speedY } = stars;
    for (const list of [x, y, wasX, wasY, drawn, pass, pushX, pushY, speedX, speedY]) {
      const had = list.slice(near);
      for (let index = 0; index < given.length; index += 1) list[near + index] = had[given[index] ?? index] ?? 0;
    }
  };

  /**
   * The change goes through the drawing like a wave. One that forms starts where he is and gets to the rest. One that ends
   * opens where words are about to be, or starts at its edges and he is the last to go.
   */
  const setTheWave = (play: Play | null, isEnding: boolean): void => {
    const { count, near, x, y, toX, toY, delay, waits } = stars;
    const [inX, inY] = isEnding ? [x, y] : [toX, toY];
    const opening = isEnding && wasDrawn ? whereWordsGo() : null;
    const middle = opening === null ? middleOf(inX, inY, play) : { x: 0, y: 0 };
    const away = new Float32Array(count - near);
    for (let index = 0; index < away.length; index += 1) {
      const atX = inX[near + index] ?? 0;
      const atY = inY[near + index] ?? 0;
      away[index] = opening === null ? Math.sqrt((atX - middle.x) ** 2 + (atY - middle.y) ** 2) : outside(opening, atX, atY);
    }
    const inOrder = away.slice().sort();
    const nearest = opening === null ? 0 : (inOrder[0] ?? 0);
    const farthest = Math.max(nearest + 1, inOrder[Math.floor(away.length * WAVE_REACH)] ?? 1);
    for (let index = 0; index < away.length; index += 1) {
      const share = Math.min(1, ((away[index] ?? 0) - nearest) / (farthest - nearest));
      const wave = opening !== null ? share * OPENING_SHARE : (isEnding ? 1 - share : share) * WAVE_SHARE;
      waits[near + index] = wave + (delay[near + index] ?? 0) * (1 - WAVE_SHARE);
    }
  };

  /** Where he is in a drawing, or the middle of it if he is not there. */
  const middleOf = (inX: Float64Array, inY: Float64Array, play: Play | null): Point => {
    const { count, near } = stars;
    const his = play?.shares.find(({ id }) => id === 'him.torso') ?? { first: 0, count: count - near };
    let [x, y] = [0, 0];
    for (let star = near + his.first; star < near + his.first + his.count; star += 1) {
      x += inX[star] ?? 0;
      y += inY[star] ?? 0;
    }
    return { x: x / Math.max(1, his.count), y: y / Math.max(1, his.count) };
  };

  /** The place for words with the most stars in it, if there is one that a drawing is in the way of. */
  const whereWordsGo = (): Box | null => {
    const { count, near, x, y, drawn } = stars;
    let [found, most]: [Box | null, number] = [null, IN_THE_WAY];
    for (const box of quiet) {
      let inside = 0;
      for (let star = near; star < count; star += 1) if ((drawn[star] ?? 0) > SEEN_SIZE && outside(box, x[star] ?? 0, y[star] ?? 0) < 0) inside += 1;
      if (inside > most) [found, most] = [box, inside];
    }
    return found;
  };

  /**
   * Relights is true when all the stars were out but the ones of a drawing. Those set off before the rest are lit, so what they
   * were drawing is never on top of what comes.
   */
  const setOff = (before: Play | null = null, relights = false, wasFace = false): void => {
    wasDrawn = before !== null || wasFace;
    if (geometry !== null && !options.still && geometry.width > 0) {
      // From where it has got to: it may only be moving over, in the middle of what it was acting out.
      acting?.play.at(actedFor(), calmFor());
      tradePlaces(geometry, before);
    }
    isRelighting = relights;
    const { count, x, y, wasX, wasY, drawn, pass, fromX, fromY, fromSize, fromPass, goesX, goesY, delay, waits, isRelit } = stars;
    fromX.set(x);
    fromY.set(y);
    fromSize.set(drawn);
    fromPass.set(pass);
    for (let star = 0; star < count; star += 1) {
      const isOut = relights && (drawn[star] ?? 0) <= SEEN_SIZE;
      isRelit[star] = isOut ? 1 : 0;
      if (relights) waits[star] = isOut ? DARK.relight + hash(star + 0.37) * (1 - DARK.relight) : (delay[star] ?? 0) * DARK.leave;
      const paceX = lasted === 0 ? 0 : ((x[star] ?? 0) - (wasX[star] ?? 0)) / lasted;
      const paceY = lasted === 0 ? 0 : ((y[star] ?? 0) - (wasY[star] ?? 0)) / lasted;
      const keeps = Math.min(1, MOMENTUM.most / Math.max(1, Math.sqrt(paceX * paceX + paceY * paceY)));
      goesX[star] = paceX * keeps;
      goesY[star] = paceY * keeps;
    }
    travel = options.still ? 1 : 0;
    dirty = true;
  };

  /** Whoever is about to set off does it now. */
  const leave = (): void => {
    const waiting = leaving;
    leaving = null;
    waiting?.go();
  };

  const easeCamera = (to: Partial<typeof camera>, duration: number, ease = 'power2.inOut'): void => {
    dirty = true;
    if (options.still) Object.assign(camera, to);
    else gsap.to(camera, { ...to, duration, ease, overwrite: 'auto' });
  };

  /** Lets the told lines in, one after another. Whoever asked for less motion gets them all. */
  const tellWords = (told: number): void => {
    const all = Math.max(0, ...Array.from(said.values(), ({ from }) => from)) + TELLING.fade;
    gsap.killTweensOf(camera, 'told');
    camera.told = options.still ? all : Math.min(told, all);
    if (options.still) return;
    gsap.to(camera, { told: all, duration: all - camera.told, ease: 'none' });
    hearThem(camera.told);
  };

  /** Says when each of the lines still to come will be in, from this moment of the telling. */
  const hearThem = (told: number): void => {
    const left = Array.from(said.values(), ({ from }) => from - told).filter((seconds) => seconds >= 0);
    options.told?.(left.sort((one, other) => one - other));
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
      leave();
      const isFirst = geometry === null;
      geometry = next;
      const dpr = Math.min(MAX_DPR, devicePixelRatio || 1);
      const across = Math.round(next.width * dpr);
      const down = Math.round(next.height * dpr);
      for (const one of dots === byHand || canvases.dots === undefined ? [canvas] : [canvas, canvases.dots]) {
        // Setting the size wipes the canvas and asks for its memory again, even when it is the same.
        if (one.width !== across) one.width = across;
        if (one.height !== down) one.height = down;
      }
      if (isFirst) populate(Math.round(Math.min(STARS.max, Math.max(STARS.min, (next.width * next.height) / STARS.pixelsEach))));
      if (closeness !== 'far') {
        handOutWords(next);
        handOutArrow(next);
      }
      makeRoomForTheQuestion();
      settleLights(true);
      travel = 1;
      dirty = true;
      // Its new size has wiped it, and the browser paints before the next frame.
      if (isFirst || document.hidden) return;
      placeStars(next, 0);
      draw(next);
    },
    move(next, stays) {
      if (geometry === null) return;
      leave();
      geometry = next;
      makeRoomForTheQuestion();
      if (stays) setOff();
    },
    spin: () => spin,
    dotsPerFigure: () => Math.floor(stars.count * FIGURE_SHARE),
    dotsForTheQuestion: () => Math.floor(stars.count * FIGURE_SHARE * QUESTION_SHARE),
    stage(picture, play) {
      plays.set(picture, play);
      if (figure !== picture || acting !== null) return;
      leave();
      acting = actOut(play);
      setOff();
    },
    learn(name, print) {
      prints.set(name, listed(print));
      if (name === 'question') {
        questionInk = extentOf(print.dots);
        makeRoomForTheQuestion();
        settleLights(true);
      }
      if (figure !== name) return;
      leave();
      setOff();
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
    goDark() {
      easeCamera({ dark: 1 }, DARK.falls, 'power2.in');
    },
    show(nextFigure, nextCloseness, lines, again = false, isOver = false) {
      leave();
      if (nextFigure !== figure || again) {
        // Acting the same thing out again, there is nothing to turn into anything.
        const before = nextFigure === figure ? null : (acting?.play ?? null);
        const wasFace = isFace();
        const relights = nextFigure === 'question' && camera.dark > 0;
        if (relights) {
          gsap.killTweensOf(camera, 'dark');
          stars.drawn.fill(0, 0, stars.near);
          stars.drawn.fill(0, stars.near + acts());
          camera.dark = 0;
        } else if (camera.dark > 0) {
          easeCamera({ dark: 0 }, DARK.falls);
        }
        figure = nextFigure;
        comesOver = isOver;
        calmFrom = null;
        closer = closing = 0;
        const play = plays.get(figure);
        acting = play === undefined ? null : actOut(play);
        lights.open(figure === 'question');
        settleLights(true);
        const go = (): void => setOff(before, relights, wasFace);
        if (options.still) go();
        else {
          // The page changes with the line too, and there is no room for both in one frame. They set off in the next.
          leaving = { isPageDrawn: false, go };
          travel = 0;
        }
      }
      if (nextCloseness === closeness) {
        if (closeness === 'far' || lines === writing) return;
        // Another language: the lights that are in change their words, and the ones still to come are heard.
        writing = lines;
        if (geometry !== null) {
          handOutWords(geometry);
          handOutArrow(geometry);
        }
        dirty = true;
        // Lines of another length, so there may be room for one more than before.
        tellWords(camera.told);
        return;
      }
      if (closeness === 'far') {
        writing = lines;
        if (geometry !== null) {
          handOutWords(geometry);
          handOutArrow(geometry);
        }
        // Once, on the way in. Going from all the lights to his, what is already written stays.
        tellWords(0);
      }
      closeness = nextCloseness;
      const close = nextCloseness === 'far' ? 0 : 1;
      easeCamera({ zoom: close, words: close }, 1.1);
      const isHis = nextCloseness === 'his';
      easeCamera({ his: isHis ? 1 : 0 }, 0.5);
      easeCamera({ arrow: isHis ? 1 : 0 }, isHis ? ARROW.forms : ARROW.scatters, 'none');
    },
    linger(isCalm) {
      if (isCalm) calmFrom ??= clock;
      else calmFrom = null;
    },
    fall() {
      if (options.still) return;
      falling = { which: fallen, began: clock };
      fallen += 1;
    },
    settlesIn() {
      if (options.still) return 0;
      const moving = gsap.getTweensOf(camera).map((tween) => tween.duration() - tween.time());
      const pouring = drops.map((drop) => (1 - drop.age) * DROP_SECONDS);
      return Math.max(0, (1 - travel) * travelSeconds(), ...moving, ...pouring);
    },
    frighten(fear) {
      if (camera.fear !== fear) easeCamera({ fear }, 1.2, 'power1.inOut');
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
      const { count, x: atX, y: atY, speedX, speedY } = stars;
      for (let star = 0; star < count; star += 1) {
        const dx = (atX[star] ?? 0) - x;
        const dy = (atY[star] ?? 0) - y;
        const distance = Math.hypot(dx, dy);
        if (distance > PUSH.tapReach || distance < 0.5) continue;
        const speed = (1 - distance / PUSH.tapReach) ** 2 * strength;
        speedX[star] = (speedX[star] ?? 0) + (dx / distance) * speed;
        speedY[star] = (speedY[star] ?? 0) + (dy / distance) * speed;
      }
      arePushed = true;
    },
    pointAt(point) {
      pointer = options.still ? null : point;
      pointerRested = 0;
      lights.pointAt(point);
      dirty = true;
    },
    dispose() {
      canvases.dots?.removeEventListener('webglcontextlost', loseTheCard);
      if (over !== null) over.canvas.width = 0;
      gsap.ticker.remove(frame);
      gsap.killTweensOf(camera);
      gsap.killTweensOf(clearing);
    }
  };
}
