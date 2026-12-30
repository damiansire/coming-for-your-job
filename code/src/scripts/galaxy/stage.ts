// The page. Holds the one piece of state there is, which beat is being said, and tells the sky, the words and
// him what that beat asks for. One touch on the star starts it and from there it runs by itself, each line after the one
// before. Going back, starting over and changing language all go through say().

import { gsap, onMotionBranch } from '../core/motion';
import { byId, find } from '../core/dom';
import { leaveSight, onScreen, standing } from '../core/journey';
import { firstLang } from '../core/lang';
import { tokens, type TokenName } from '../core/tokens';
import { fetchOnTheWay } from '../core/prefetch';
import { keepGoingUnseen } from '../core/unseen';
import { countMilestone, countVisit } from '../core/visits';
import { giveMouth } from '../cast/mouth';
import { attachAllOperators, disposeAllOperators, operatorFor, type OperatorHandle } from '../cast/operator';
import { CHAPTERS, chapterOf, COPY, COVER, KEEPS, TALK, WRITTEN, type Beat, type Lang, type Phrase, type Picture, type Place, type Speaker, type Waiting } from '../../content/galaxy-talk';
import { DISPLAY } from '../../content/strings';
import { createBalloon } from './balloon';
import { createCarrier, type Room } from './carrier';
import { PLACES } from './course';
import type { Polar, Standing } from './epilogue';
import type { Start } from './lights';
import { TALK_VIEW, type Point, type View } from './shapes';
import { createSky, CURTAIN_SECONDS, type Box, type Closeness, type Figure, type Geometry, type Ring, type SkyHandle } from './sky';
import { printFace, printLine, type Expression, type Print } from './print';
import { ALWAYS, BREEZE, GUST, heardAround, HIS_STAR, HOP, LEAVES, lit, RISES, SETTLES, SIP, windForce } from './score';
import { dipUnder, extentOf, fitBeside, slideAside, type Frame, type Lane } from './room';
import { createSameFinger } from './same-finger';
import { createSounds } from './sounds';
import { STAGED } from './theatre';
import type { Cue, Heard } from './theatre/heard';
import { PHONE, SEND } from './theatre/home';
import { SHUTS_AT } from './theatre/late';
import { rehearse, SCENE, type Dawn, type Scene } from './theatre/pen';
import { beatMilestone, endMilestone, placeOf, playMilestone } from './milestones';
import { createTurn } from './turn';
import { letterTimes, silentMs, spread, type Pace } from './typing';
import { clipOf, createVoice } from './voice';
import { stretchOf } from './timeline';
import { createVoyage, type Route } from './voyage';
import { createWishForm } from './wish-form';

const stage = byId('stage', HTMLElement);
const canvas = byId('sky', HTMLCanvasElement);
const dotsCanvas = byId('sky-dots', HTMLCanvasElement);
const over = byId('sky-over', HTMLCanvasElement);
/** What is written on his phone before he sends it. */
const draft = byId('draft', HTMLElement);
const galaxyLine = byId('galaxy-line', HTMLElement);
const hisLine = byId('his-line', HTMLElement);
/** The whole screen, and it goes where she takes him, so what he says does too. The line itself is moved by other things. */
const hisPlace = byId('his-place', HTMLElement);
/** What somebody says who has no voice to say it with: written under their mouth. */
const unheardLine = byId('unheard-line', HTMLElement);
const heard = byId('heard', HTMLElement);
const steps = byId('steps', HTMLElement);
const timelineGone = byId('timeline-gone', HTMLElement);
const nextKey = byId('next', HTMLButtonElement);
const nextLabel = byId('next-label', HTMLElement);
const backKey = byId('back', HTMLButtonElement);
const pauseKey = byId('pause', HTMLButtonElement);
const forwardKey = byId('forward', HTMLButtonElement);
const after = byId('after', HTMLElement);
const againKey = byId('again', HTMLButtonElement);
const againLabel = byId('again-label', HTMLElement);
const homeKey = byId('home', HTMLButtonElement);
const homeLabel = byId('home-label', HTMLElement);
const backLabel = byId('back-label', HTMLElement);
const pauseLabel = byId('pause-label', HTMLElement);
const forwardLabel = byId('forward-label', HTMLElement);
const langKey = byId('lang', HTMLButtonElement);
const chapters = byId('chapters', HTMLElement);
const chapterKeys = Array.from(chapters.querySelectorAll('button'));
/** Where there is no room for the list, what opens it. */
const chaptersKey = byId('chapters-key', HTMLButtonElement);
const world = byId('world', HTMLElement);
const figure = find(world, '.figure', HTMLElement);
const planet = find(world, '.planet-art', SVGGElement);
/** The sign to the talks, stuck in his planet. Only where there are talks to go to: damiansire.com, not this repo alone. */
const signFound = document.getElementById('talks');
const talksSign = signFound instanceof HTMLAnchorElement ? signFound : null;
/** In its own units, as Planet.astro draws it. */
const PLANET_RADIUS = 180;

const FACES: Readonly<Record<'face' | 'bitter' | 'smile', Expression>> = {
  face: { eyes: 'open', mouth: null },
  bitter: { eyes: 'shut', mouth: 'M-38 -178 C-33 -186 -28 -174 -23 -182 C-19 -187 -15 -178 -11 -182' },
  smile: { eyes: 'open', mouth: 'M-41 -187 C-34 -174 -18 -172 -7 -185' }
};
/** Above this proportion he stands beside the galaxy, below it he stands under it. */
const WIDE = 1.05;
const SHORT = 500;
/** No phone on its side is this narrow: it is standing up, and its keyboard has taken half of the page. */
const NARROW = 480;
const shapeOf = (width: number, height: number): 'wide' | 'tall' => (width > NARROW && width / height > WIDE ? 'wide' : 'tall');
/** An upright phone with the browser's bars on it. His balloon comes up to where the pictures end, so they move up. */
const SQUAT = 740;
/** On a screen wider than this, in its own heights, all of it stays together in the middle and the rest is only sky (index.astro, --across). */
const WIDEST = 2;
/** Shorter than this, the top of the galaxy is out of sight on the last screen and fewer lights fit around the question. */
const TINY = 600;
/** Past this many letters his balloon would climb into the drawing on a phone, so it is set smaller. */
const LONG_LINE = 112;
/** Past this many, on a small phone, it takes the whole width of the screen, so it stays off what the galaxy says. */
const ROOMY_LINE = 45;
const FAR_SHOULDER = '-36 -162';
/** The mate takes this long to go up before the face can taste it. */
const SIP_SECONDS = 1;
/** A picture is up for this long at least before the next one starts, and for as long as what happens in it. Less if they go by like wind. */
const LOOK_MS = { usual: 3400, gust: 2900 } as const;
/** And this long after a phrase with no picture of its own. */
const BREATHE_MS = 1500;
/** The last words of a story, said over a picture that is already there, come after a silence. */
const PUNCHLINE_PAUSE_MS = 1300;
/** Before the first word there is only his phone, with the first line written on it, and the star that sends it. */
const SILENCE = -1;
/** The last line. The talk stops here until somebody asks for it again, on the key that says so. */
const ENDING = TALK.length - 1;
/** He writes it once the phone has been seen, and slower than he talks. */
const DRAFT_DELAY_MS = 900;
const DRAFT_LETTER_MS = 90;
/** A line starts writing itself after this long even if its voice is still on the way. */
const VOICE_PATIENCE_SECONDS = 0.7;
/** A voice that has not ended this long after it should was stopped by the phone, and its end may never come. */
const VOICE_OVERRUN_SECONDS = 1.5;
/** With no motion the last screen is all there at once, and whoever is going fast has to see it before they can touch it. */
const LAST_SCREEN_REST_MS = 900;
/** The silence after a line, before somebody answers it. With no voice to have followed, there is more to finish reading. */
const GAP_MS = { voiced: 1000, silent: 1500 } as const;
/** What he was telling melts back into her before she says a word. It comes out of the silence, so the talk is as long. */
const MELTS_MS = 460;
/** The line that fills the sky with things to read stays up this much longer. */
const READING_MS = 3000;
/** From here on a silence is a time to think. In a longer one a star falls, once this share of it has gone by. */
const CALM = { from: 3000, long: 4000, falls: 0.42 } as const;
/** However short the line, what the stars make of it has to form and be looked at. A galaxy that only answers needs less. */
const SHORTEST_MS = { picture: 3000, galaxy: 1900 } as const;
/** Whoever lets the talk go on sees the key come up before anything else moves. */
const GOES_ON_SECONDS = 0.35;
/** A double tap on the key asks for one line, not two. */
const FORWARD_REST_MS = 600;
/** Before going to the talks: what is written fades and the galaxy closes. If the stars were drawing, they go back first. */
const LEAVING_MS = { galaxy: 420, picture: 1050 } as const;
/** On the last screen he looks at whoever is there, and then up, where the question is being asked. */
const LOOK_UP_AFTER = 1.5;
/** How slowly he looks up, how often he looks for a star that is moving, and the nod when it gets there. */
const LOOK_UP_SECONDS = 0.7;
const GLANCE_SECONDS = 0.08;
const NOD = { sq: 1.4, head: 70 } as const;
/** What somebody writes moves him, and not only in one sense: the star goes round him and takes him off the ground. In seconds, and in the units he is drawn in. */
const MOVED = { after: 0.75, seconds: 1.5, height: 34 } as const;
const FIGURE_UNITS = 330;
/** What he says goes up with him, and it keeps this far from the line it would touch on a phone. So does he, on the last screen. */
const RISING_GAP = 5;
/** How long her "Coming." stays on the key of whoever cannot wait. */
const ANSWER_SECONDS = 1.4;
/** While she says that she is drawing him, he is only his dots: from this share of the line on, how fast they come apart, and how long they stay. */
const UNDRAWN = { from: 0.5, seconds: 0.45, stays: 1.15, whole: 0.76, least: 0.33 } as const;
/** His star rings once he has said that it does. */
const RINGS_AFTER = 0.05;
/** Her voice is a wave, and in her hand he feels it: when it gets to him, and how much, next to a gust. */
const HER_VOICE = { after: 0.32, strength: 0.4 } as const;

const closenessOf = (beat: Beat): Closeness => (beat.sky === 'words' ? 'reading' : beat.sky === 'mine' ? 'his' : 'far');
function figureOf(beat: Beat): Figure {
  switch (beat.sky) {
    case 'galaxy':
    case 'words':
    case 'mine':
    case 'fear':
      return 'galaxy';
    case 'face':
    case 'bitter':
    case 'smile':
    case 'question':
      return beat.sky;
    default: {
      const unknown: never = beat.sky;
      throw new Error(`No figure for ${String(unknown)}`);
    }
  }
}

let lang: Lang = firstLang();
let at = SILENCE;
/** Which address this is, for counting how far people get on each one. */
const place = placeOf(location.pathname);
let wentForwardAt = -Infinity;
/** What the stars are showing, which a line told in pictures changes while it is being said, and since when. */
let shown: Figure = 'galaxy';
let shownAt = 0;
/** This line is said over a picture that was already up, so there is nothing new to wait for. */
let isOverTheSame = false;
/** What is up is what was being told, and somebody talks over it. */
const isSaidOver = (): boolean => (TALK[at]?.over ?? null) !== null;
let still = false;
let sky: SkyHandle | null = null;
let him: OperatorHandle | null = null;
let letGo: (() => void) | null = null;
/** The sky of the place where they are. */
let skyNow: TokenName = PLACES.home.sky;
const openMouth = giveMouth(world);
let stopTalking: (() => void) | null = null;
let cues: gsap.core.Tween[] = [];
/** What is still to be heard in this line. Apart from the cues, which are what the line waits for. */
let soundCues: gsap.core.Tween[] = [];
const finger = createSameFinger();
/** The step to the next line, once this one is over. */
let onward: gsap.core.Tween | null = null;
/** Somebody wants time to think: this line goes on to its end, and the talk waits there. */
let isPaused = false;
/** It is there already: the next line would have started by now. */
let isHeldBack = false;
/** The silence some lines ask for after them. Nobody can skip it. */
let silence: gsap.core.Tween | null = null;
/** What the key that goes on says and answers while she takes her time. */
let waiting: Waiting | null = null;
/** The colour that is coming out of a picture, and the place that has that sky. */
let dawning: { readonly to: Place; readonly tide: gsap.core.Timeline } | null = null;
const voice = createVoice();
const sounds = createSounds(voice.mix);
const leaveThisLine = (): void => {
  onward = null;
  goToTheNext();
};
function dropTheNext(): void {
  onward?.kill();
  onward = null;
  isHeldBack = false;
}
const turn = createTurn(
  (ms) => {
    dropTheNext();
    if (isPaused) holdBack();
    else onward = gsap.delayedCall(ms / 1000, leaveThisLine);
  },
  () => (sky?.settlesIn() ?? 0) * 1000
);

/** What a light leaves over and under what it says. On a small screen that much would leave it no place to say anything. */
const AIR = { usual: 10, small: 4 } as const;
/** Flatter than while they talk, as if we had stepped back: a horizon with the question in the middle of it. */
const HORIZON: View = { tilt: 0.24, lean: -0.1 };
/** Turns around the question, clockwise from its right, and how far out. The first ones are for what others look forward to. */
const lightsAt = (...places: readonly (readonly [number, number])[]): readonly Polar[] => places.map(([turn, reach]) => ({ angle: turn * Math.PI * 2, reach }));
const LIGHTS_BESIDE = lightsAt([0.472, 1.18], [0.555, 1.36], [0.617, 1.18], [0.683, 1.42], [0.75, 1.24], [0.811, 1.44], [0.875, 1.22]);
/** A phone on its side only has room to read over the question, so two of them wait at the end of it and leave that to the visitor's. */
const LIGHTS_FLAT = lightsAt([0.472, 1.18], [0.58, 1.3], [0.7, 1.2], [0.83, 1.2]);
/** On a tall screen the sides of the galaxy fall outside, so they go over the question and then under it. */
const LIGHTS_ABOVE = lightsAt([0.597, 1.3], [0.665, 1.12], [0.728, 1.36], [0.79, 1.14], [0.855, 1.32], [0.917, 1.16], [0.18, 1.2]);
/** On a short one there is no room to read anything over the question but the first ones, so they go down its side to under it. */
const LIGHTS_ABOUT = lightsAt([0.728, 1.3], [0.665, 1.12], [0.58, 1.22], [0.34, 1.22], [0.26, 1.24], [0.18, 1.2]);
/** And on the smallest, two of the others and the best place for what is left there: under the question, where a whole line fits. */
const LIGHTS_FEW = lightsAt([0.665, 1.12], [0.34, 1.22], [0.18, 1.2], [0.58, 1.22]);

/** Where his feet are, from the top of the box he is drawn in. */
const FEET_AT = 0.97;
/** From the middle of him to the end of his arms, in his heights. */
const HALF_OF_HIM = 0.34;
/** How much her hand takes to each side of him and under him, in his own sizes. */
const PALM_ROOM = { aside: 0.25, under: 0.24 } as const;
/** What is written leaves before the galaxy moves. */
const LINES_LEAVE_SECONDS = 0.3;
/** On the last screen the stars set the question first. Until then they may be where the rest is about to be written. */
const QUESTION_FIRST_SECONDS = 2.2;

/** From the tip of the arrow to his light, so its ring has room to open. */
const ARROW_GAP = 46;
/** Where the printed face has ink, from its middle, in face heights. Until it is printed, the whole head. */
let faceInk: Box = { left: -0.46, top: -0.5, width: 0.92, height: 1 };
/** What the face keeps between itself and his balloon, tail included. */
const BALLOON_GAP = 24;
/** How much of the screen his phone may take before the talk: over him, or beside him. On its side, a phone has no height to spare. */
const HELD_UP = {
  tall: { at: { x: 0.5, y: 0.35 }, wide: 0.8, high: 0.57 },
  wide: { at: { x: 0.34, y: 0.465 }, wide: 0.4, high: 0.78 },
  short: { at: { x: 0.45, y: 0.5 }, wide: 0.4, high: 0.95 }
} as const;
/** The room of a picture, from its middle, in its heights, and what it keeps between itself and his balloon. */
const PICTURE_ROOM: Box = { left: -SCENE.width / SCENE.height / 2, top: -0.5, width: SCENE.width / SCENE.height, height: 1 };
const PICTURE_GAP = 16;
/** What the face keeps between itself and the galaxy's words, and the edge of the screen. */
const WORDS_GAP = 48;
/** And her words, between themselves and his balloon. */
const LINES_GAP = 10;
/** How much smaller than in the sky what she says may be under a picture, and by how much each time. */
const FIT = { least: 0.6, step: 0.05 } as const;
const SCREEN_GAP = 16;
/** Between the keys and what she says: over them, and beside them. */
const KEYS_GAP = { over: 6, beside: 12 } as const;

const hisBalloon = createBalloon(hisLine);
/** His balloon where it is going to be, before any entrance scales it, and as big as it is going to get. */
function balloon(): Box | null {
  if (hisLine.hidden) return null;
  const { rest } = carrier.offset();
  const { left, top, width, height } = hisBalloon.whole();
  return { left: left + rest.x, top: top + rest.y, width, height };
}

/**
 * How far from where he stands on his planet he can go with what he says still on the screen: up, in his heights, and what
 * he says to the right, in pixels. On a tall screen, what the stars draw and the galaxy says is right over his balloon.
 */
function roomToMove(): Room {
  if (hisLine.hidden) return { up: Infinity, right: Infinity };
  const { scene } = layout();
  const words = galaxyLine.hidden ? 0 : galaxyLine.offsetTop + galaxyLine.offsetHeight;
  const ceiling = stage.dataset['shape'] === 'tall' ? Math.max(words, scene.at.y + scene.height / 2) : 0;
  const { left, top, width } = hisBalloon.whole();
  return {
    up: Math.max(0, (top - ceiling - RISING_GAP) / figure.offsetHeight),
    right: Math.max(0, stage.clientWidth - left - width - RISING_GAP)
  };
}

/** From where to where the words of a line go between these two heights. Null if none is there. */
function wordsBetween(line: HTMLElement, top: number, bottom: number): Lane | null {
  if (line.hidden) return null;
  const from = stage.getBoundingClientRect();
  // Word by word: a sentence that wraps is as wide as the whole column, however short its lines are.
  const words = Array.from(line.querySelectorAll('.word'), (word) => word.getBoundingClientRect()).filter(
    (word) => word.width > 0 && word.top - from.top < bottom && word.bottom - from.top > top
  );
  if (words.length === 0) return null;
  return { left: Math.min(...words.map((word) => word.left)) - from.left, right: Math.max(...words.map((word) => word.right)) - from.left };
}

/** Where the face may move sideways: between the galaxy's words, if they are beside it, and the edges of the screen. */
function laneOfTheFace(face: Geometry['face'], width: number): Lane {
  const top = face.at.y + face.height * faceInk.top;
  const beside = wordsBetween(galaxyLine, top, top + face.height * faceInk.height);
  return { left: Math.max(SCREEN_GAP, (beside?.right ?? -Infinity) + WORDS_GAP), right: width - SCREEN_GAP };
}

/** Before the talk there is only his phone, as big as it fits: what is written on it has to be read. */
function frameOfThePhone(width: number, height: number, along: (share: number) => number): Frame {
  const { at: middle, wide, high } = HELD_UP[shapeOf(width, height) === 'tall' ? 'tall' : height < SHORT ? 'short' : 'wide'];
  return { at: { x: along(middle.x), y: height * middle.y }, height: SCENE.height * Math.min((width * wide) / PHONE.width, (height * high) / PHONE.height) };
}

/** One place decides where things are. The stylesheet reads the same numbers through custom properties. */
function measure(): Geometry {
  const geometry = layout();
  const inTheWay = balloon();
  if (inTheWay === null) return geometry;
  // Neither the face nor a picture goes under what he says. First they move away from him, as far as the screen and the galaxy's
  // words let them, and only what is left they make up by getting smaller, from their side away from him.
  const outOfTheWay = (frame: Frame, ink: Box, gap: number, lane: Lane): Frame => fitBeside(slideAside(frame, ink, inTheWay, gap, lane), ink, inTheWay, gap);
  const face = outOfTheWay(geometry.face, faceInk, BALLOON_GAP, laneOfTheFace(geometry.face, geometry.width));
  // On a tall screen the pictures are over his balloon, and there is nothing beside them.
  if (stage.dataset['shape'] === 'tall') return { ...geometry, face };
  return { ...geometry, face, scene: outOfTheWay(geometry.scene, PICTURE_ROOM, PICTURE_GAP, { left: PICTURE_GAP, right: geometry.width }) };
}

function layout(): Geometry {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (shapeOf(width, height) === 'wide') {
    const isShort = height < SHORT;
    const across = isShort ? width : Math.min(width, height * WIDEST);
    const along = (share: number): number => (width - across) / 2 + across * share;
    const questionWidth = isShort ? width * 0.5 : Math.min(width * 0.64, height * 1.36);
    const ring: Ring = { radius: Math.min(questionWidth * 0.71, height * 0.94), view: HORIZON, room: { x: 1.12, y: 2.1 }, lights: isShort ? LIGHTS_FLAT : LIGHTS_BESIDE, air: isShort ? AIR.small : AIR.usual };
    const radius = Math.min(width * 0.4, height * 0.82);
    const heart = { x: along(0.39), y: height * 0.46 };
    // On a phone on its side his balloon and what she says leave less room under it, so it goes up a little.
    const his = { x: heart.x - radius * 0.2, y: heart.y + radius * (height < SHORT ? 0.3 : 0.42) };
    return {
      width,
      height,
      heart,
      radius,
      face: { at: { x: along(0.465), y: height * 0.44 }, height: height * 0.72 },
      // A phone on its side has no room above his balloon, so the question stays to the left of it.
      question: { at: isShort ? { x: width * 0.36, y: height * 0.2 } : { x: width * 0.5, y: height * 0.25 }, width: questionWidth, height: height * 0.18, ring },
      scene: at === SILENCE ? frameOfThePhone(width, height, along) : { at: { x: along(0.34), y: height * (height < SHORT ? 0.48 : 0.45) }, height: Math.min(height * (height < SHORT ? 0.6 : 0.72), (width * 0.58 * SCENE.height) / SCENE.width) },
      his,
      arrow: { tip: { x: his.x - ARROW_GAP, y: his.y }, towards: { x: 1, y: 0 }, length: radius * 0.42 }
    };
  }
  const isSquat = height < SQUAT;
  const his = { x: width * 0.2, y: height * 0.55 };
  return {
    width,
    height,
    heart: { x: width * 0.5, y: height * 0.36 },
    radius: Math.min(width * 0.64, height * 0.36),
    face: { at: { x: width * 0.5, y: height * (isSquat ? 0.265 : 0.31) }, height: Math.min(height * (isSquat ? 0.3 : 0.34), width * 0.86) },
    question: {
      at: { x: width * 0.5, y: height * (isSquat ? 0.19 : 0.225) },
      width: width * (isSquat ? 0.68 : 0.72),
      height: height * 0.14,
      ring: { radius: width * (isSquat ? 0.54 : 0.6), view: TALK_VIEW, room: { x: 1.16, y: isSquat ? 1.7 : 1.9 }, lights: height < TINY ? LIGHTS_FEW : isSquat ? LIGHTS_ABOUT : LIGHTS_ABOVE, air: height < TINY ? AIR.small : AIR.usual }
    },
    scene: at === SILENCE ? frameOfThePhone(width, height, (share) => width * share) : { at: { x: width * 0.5, y: height * (isSquat ? 0.285 : 0.33) }, height: Math.min(height * 0.4, (width * 0.92 * SCENE.height) / SCENE.width) },
    his,
    // His light is by the edge here, so the arrow comes down on it, from under what the galaxy says.
    arrow: { tip: { x: his.x, y: his.y - ARROW_GAP * 0.7 }, towards: { x: 0, y: 1 }, length: height * 0.075 }
  };
}

function lay(): void {
  carrier.relay();
  const { width, height } = layout();
  const shape = shapeOf(width, height);
  stage.dataset['shape'] = shape;
  stage.toggleAttribute('data-squat', shape === 'tall' && height < SQUAT);
  // His balloon next: how wide it is depends on the type of this shape, and where the face goes depends on how wide it is.
  if (!hisLine.hidden) hisBalloon.hug();
  centreTheLine();
  carrier.fit(roomToMove());
  const geometry = measure();
  stage.style.setProperty('--heart-x', `${geometry.heart.x}px`);
  stage.style.setProperty('--heart-y', `${geometry.heart.y}px`);
  stage.style.setProperty('--radius', `${geometry.radius}px`);
  followTheDrawing(geometry);
  const { face } = layout();
  // From where the face would be with nothing in its way, so the galaxy's words keep their width from line to line.
  stage.style.setProperty('--face-left', `${face.at.x - face.height * 0.46}px`);
  placed = geometry;
  sky?.resize(geometry);
  voyage.relay();
  makeRoom();
}

/** Where his feet are on his planet, and how tall he is there. */
function onHisPlanet(): { readonly home: Point; readonly tall: number } {
  const tall = figure.offsetHeight;
  return { home: { x: world.offsetLeft + world.offsetWidth / 2, y: world.offsetTop + tall * FEET_AT }, tall };
}

/** Where he stands on the last screen, for the star that goes round him. */
function whereHeStands(): Standing {
  const { home, tall } = onHisPlanet();
  return { ...home, tall, beside: Math.min(home.x, stage.clientWidth - home.x) - SCREEN_GAP };
}

const isSameFrame = (one: Frame, other: Frame): boolean => one.at.x === other.at.x && one.at.y === other.at.y && one.height === other.height;
/** Where the sky was last told that everything is. */
let placed: Geometry | null = null;

/** What is written under a drawing goes where it goes (index.astro). */
function followTheDrawing({ scene: { at: middle, height } }: Geometry): void {
  stage.style.setProperty('--scene-x', `${middle.x}px`);
  stage.style.setProperty('--scene-y', `${middle.y}px`);
  stage.style.setProperty('--scene-tall', `${height}px`);
}

/** A new line may come with a balloon of another width. If what the stars draw has to make room for it, they go there. */
function reframe(figure: Figure, again = false): void {
  const drawn = isFaceName(figure) ? 'face' : isPicture(figure) ? 'scene' : null;
  if (drawn === null) return;
  // She talks over a picture that is there to be looked at. If his balloon has gone there is more room, and it stays where it is.
  if (figure === shown && !again && isSaidOver() && TALK[at]?.who === 'galaxy') return;
  const geometry = measure();
  if (placed !== null && isSameFrame(geometry[drawn], placed[drawn])) return;
  placed = geometry;
  followTheDrawing(geometry);
  // Not if it is about to start again: setting off once is enough.
  sky?.move(geometry, figure === shown && !again);
}

/**
 * Where the middle of what moves the talk is. Before it, a star on his phone, under what he wrote. From then on, the two keys,
 * on the bottom edge of the screen: they keep one place, so nobody has to chase them from touch to touch.
 */
function keysPlace({ width, height, scene }: Geometry): Point {
  if (at === SILENCE) {
    const size = scene.height / SCENE.height;
    return { x: scene.at.x + (SEND.x - SCENE.width / 2) * size, y: scene.at.y + (SEND.y - SCENE.height / 2) * size };
  }
  const half = { width: steps.offsetWidth / 2, height: steps.offsetHeight / 2 };
  // On a phone, however it is held, the corner across from him: a thumb is there already, and what she says is not. If not, right
  // under what the stars draw, and what she says about it.
  const isOnAPhone = stage.dataset['shape'] === 'tall' || height < SHORT;
  const left = isOnAPhone ? Math.max(SCREEN_GAP, width * 0.026) : scene.at.x - half.width;
  return { x: Math.round(left) + half.width, y: height - half.height };
}

let isQuestionComing = false;

/** Over a picture that stays she talks as big as in the sky, if there is room for it over the keys and what he says. If not, as big as there is. */
function fitUnderThePicture(): void {
  // What a key says goes over it. A phone on its side has no room for that, and its keys keep quiet.
  const word = stage.clientHeight < SHORT ? 0 : pauseLabel.offsetHeight;
  const keys = keysPlace(layout()).y - steps.offsetHeight / 2 - KEYS_GAP.over - word;
  const isUnder = stage.dataset['shape'] === 'tall' && !hisLine.hidden && !hisLine.hasAttribute('data-gone');
  const floor = Math.min(keys, isUnder ? (balloon()?.top ?? Infinity) - LINES_GAP : Infinity);
  for (let fit = 1; ; fit -= FIT.step) {
    galaxyLine.style.setProperty('--fit', fit.toFixed(2));
    if (fit - FIT.step < FIT.least || galaxyLine.offsetTop + galaxyLine.offsetHeight <= floor) return;
  }
}

/** The galaxy's words go around her heart, however many they are, or right under his balloon if it would cover any of them. */
function centreTheLine(): void {
  if (galaxyLine.hidden) return;
  if (stage.hasAttribute('data-over')) fitUnderThePicture();
  const lift = -galaxyLine.offsetHeight / 2;
  galaxyLine.style.setProperty('--lift', `${lift}px`);
  const inTheWay = balloon();
  // On a tall screen his balloon is always under her words.
  if (inTheWay === null || stage.dataset['shape'] === 'tall') return;
  // Offsets, because they ignore words still moving in.
  const { offsetLeft, offsetTop } = galaxyLine;
  const words = Array.from(galaxyLine.querySelectorAll<HTMLElement>('.word'), (word) => ({ left: offsetLeft + word.offsetLeft, top: offsetTop + word.offsetTop, width: word.offsetWidth, height: word.offsetHeight }));
  const dip = dipUnder(words, inTheWay, LINES_GAP);
  if (dip > 0) galaxyLine.style.setProperty('--lift', `${lift + dip}px`);
}

/**
 * What is written under a picture goes in the middle of it, unless the keys are there too, as on the smallest phones on their
 * side. Then it moves away from them.
 */
function clearTheKeys(line: HTMLElement, keys: Point): void {
  line.style.removeProperty('--aside');
  const words = wordsBetween(line, keys.y - steps.offsetHeight / 2 - KEYS_GAP.over, Infinity);
  if (words === null) return;
  const under = keys.x + steps.offsetWidth / 2 + KEYS_GAP.beside - words.left;
  if (under > 0) line.style.setProperty('--aside', `${under}px`);
}

/** Him, and where her hand is thickest: nothing can be read there either. */
const withHerHand = ({ left, top, width, height }: Box): Box => ({ left: left - width * PALM_ROOM.aside, top, width: width * (1 + 2 * PALM_ROOM.aside), height: height * (1 + PALM_ROOM.under) });

/** Keeps the stars off everything that has to be read. Offsets for the line, because they ignore words still moving in. */
function makeRoom(): void {
  centreTheLine();
  // From where the picture would be with nothing in its way: it makes room for his balloon, and the keys do not follow it.
  const keys = keysPlace(layout());
  steps.style.setProperty('--star-x', `${keys.x}px`);
  steps.style.setProperty('--star-y', `${keys.y}px`);
  clearTheKeys(galaxyLine, keys);
  clearTheKeys(unheardLine, keys);
  const from = stage.getBoundingClientRect();
  const onStageBox = (box: DOMRect, ahead: Point = { x: 0, y: 0 }): Box => ({ left: box.left - from.left + ahead.x, top: box.top - from.top + ahead.y, width: box.width, height: box.height });
  // What he says may still be on its way up with him, and what counts is where it is going.
  const { rest, now } = carrier.offset();
  const ahead = { x: rest.x - now.x, y: rest.y - now.y };
  // While they carry him there is nothing to read, and the stars are all around him. In her hand they are too.
  const readable = voyage.isUnderWay() ? [] : Array.from(stage.querySelectorAll(stage.hasAttribute('data-talking') ? '[data-quiet]:not([data-aside])' : '[data-quiet]:not(:disabled)'));
  // On a small screen the chapters are out of sight, or in a box of their own.
  const areListed = getComputedStyle(chaptersKey).display === 'none';
  const printed = readable
    .filter((node) => !node.hasAttribute('data-gone') && (areListed || !chapters.contains(node)) && (!isQuestionComing || !after.contains(node)) && (node !== figure || PLACES[whereNow()].stance.held === 0))
    .map((node) => ({ box: node.getBoundingClientRect(), goesWithHim: hisPlace.contains(node) }))
    .filter(({ box }) => box.width > 0)
    .map(({ box, goesWithHim }) => onStageBox(box, goesWithHim ? ahead : undefined));
  const { offsetWidth: keysWidth, offsetHeight: keysHeight } = steps;
  if (!voyage.isUnderWay() && keysWidth > 0) printed.push({ left: keys.x - keysWidth / 2, top: keys.y - keysHeight / 2, width: keysWidth, height: keysHeight });
  const him = onStageBox(figure.getBoundingClientRect(), ahead);
  sky?.keepQuiet(printed, [onStageBox(planet.getBoundingClientRect()), PLACES[whereNow()].stance.held === 0 ? him : withHerHand(him)]);
  // Only the galaxy can open up. A face with a clearing in it would just look bitten.
  if (galaxyLine.hidden || shown !== 'galaxy') {
    sky?.clear(null);
    return;
  }
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = galaxyLine;
  sky?.clear({ left: offsetLeft, top: offsetTop, width: offsetWidth, height: offsetHeight });
}

/** Whoever asked for less motion sees nothing move, so there is nothing to hear. */
const hear = (heard: Heard): void => {
  if (!still) sounds.play(heard);
};
/** Things that will be heard in this line, if it gets there. */
function hearLater(later: readonly Cue[], after = 0): void {
  soundCues.push(...later.map(({ at: seconds, ...heard }) => gsap.delayedCall(after + seconds, () => hear(heard))));
}

const isPicture = (figure: Figure): figure is Picture => figure in STAGED;

/** How long it takes for the stars to come and for everything they act out in a picture to have happened. */
const actMs = (picture: Picture): number => (CURTAIN_SECONDS + STAGED[picture].told) * 1000;

function turnInto(figure: Figure, closeness: Closeness, again = false, isOver = false): void {
  reframe(figure, again);
  // One that was already up goes on from where it is, and so does what it sounds like.
  if (figure !== shown || again) {
    // One that comes as it was left has nothing to wait for.
    shownAt = isOver ? -Infinity : performance.now();
    sounds.fade();
  }
  shown = figure;
  makeRoom();
  sky?.show(figure, closeness, WRITTEN[lang], again, isOver);
}

function wordsOf(sentence: string): readonly (HTMLElement | string)[] {
  return sentence.split(' ').flatMap((word, index) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.append(
      ...Array.from(word, (character) => {
        const letter = document.createElement('span');
        letter.className = 'letter';
        letter.textContent = character;
        return letter;
      })
    );
    return index === 0 ? [span] : [' ', span];
  });
}

/** One span per letter, so a line can write itself, inside one per word and per sentence, so it only breaks between them. */
function write(line: HTMLElement, text: string): void {
  line.toggleAttribute('data-long', text.length > LONG_LINE);
  line.toggleAttribute('data-roomy', text.length > ROOMY_LINE);
  const sentences = text.split(/(?<=[.?]) /).map((sentence) => {
    const span = document.createElement('span');
    span.className = 'sentence';
    span.append(...wordsOf(sentence));
    return span;
  });
  const paper = document.createElement('span');
  paper.className = 'paper';
  paper.append(...sentences.flatMap((span, index) => (index === 0 ? [span] : [' ', span])));
  line.replaceChildren(paper);
  line.hidden = false;
}

function show(line: HTMLElement, text: string | null): void {
  if (text === null) {
    line.hidden = true;
    line.replaceChildren();
    return;
  }
  if (line.textContent !== text) write(line, text);
}

const lettersOf = (line: HTMLElement): readonly HTMLElement[] => Array.from(line.querySelectorAll('.letter')).filter((letter) => letter instanceof HTMLElement);

function reveal(letters: readonly HTMLElement[], visible: boolean): void {
  for (const letter of letters) letter.style.visibility = visible ? '' : 'hidden';
}

/** Writes a piece of a line, letter by letter, over the time its voice takes. The letters keep their place from the start. */
function typeOut(letters: readonly HTMLElement[], text: string, startMs: number, ms: number, isHeard = true): void {
  const times = letterTimes(text, ms).filter((_, index) => Array.from(text)[index] !== ' ');
  const last = times.at(-1) ?? 0;
  const pen = { at: 0 };
  let written = 0;
  const write = (): void => {
    const before = written;
    while (written < letters.length && (times[written] ?? 0) <= pen.at) {
      const letter = letters[written];
      if (letter !== undefined) letter.style.visibility = '';
      written += 1;
    }
    if (written > before && isHeard) voice.tick();
  };
  // A hair past the last letter: GSAP rounds, and landing just short of it would leave the line without its full stop.
  cues.push(gsap.to(pen, { at: last + 1, duration: Math.max(0.01, last / 1000), delay: startMs / 1000, ease: 'none', onStart: write, onUpdate: write }));
}

function cancelCues(): void {
  for (const cue of [...cues, ...soundCues]) cue.kill();
  cues = [];
  soundCues = [];
}

/** How a line is spaced: its voice sets the words and the pictures set the silences. With no voice, the writing does. */
function paceOf({ who, say: { [lang]: text }, phrases, gesture }: Beat): Pace {
  const clip = clipOf(lang, who, text);
  const parts = phrases ?? [];
  if (parts.length < 2) {
    const ms = clip?.ms ?? silentMs(text);
    return { starts: [0], spoken: [ms], ms };
  }
  const look = gesture === 'gust' ? LOOK_MS.gust : LOOK_MS.usual;
  const said = clip?.phrases?.map((start, index, starts) => (starts[index + 1] ?? clip.ms) - start) ?? parts.map((part) => silentMs(part.say[lang]));
  const looks = parts.map(({ picture, air }, index) => {
    const isBeforePunchline = index === parts.length - 2 && parts.at(-1)?.picture === null;
    const acts = picture === null || (index === 0 && isOverTheSame) ? 0 : actMs(picture);
    return Math.max(picture === null ? BREATHE_MS : Math.max(look, acts), air === 0 ? 0 : (said[index] ?? 0) + air) + (isBeforePunchline ? PUNCHLINE_PAUSE_MS : 0);
  });
  if (clip?.phrases !== undefined) return spread(clip.phrases, clip.ms, looks);
  let clock = 0;
  const starts = parts.map(({ say: said }) => {
    const start = clock;
    clock += silentMs(said[lang]);
    return start;
  });
  return spread(starts, clock, looks);
}

/** How many letters a phrase has: the spaces between words are nobody's. */
const lettersIn = ({ say: said }: Phrase): number => Array.from(said[lang].replaceAll(' ', '')).length;

/** A line told in pictures: each phrase brings its words and what the stars make of it. */
function tell(line: HTMLElement, phrases: readonly Phrase[], pace: Pace): void {
  const letters = lettersOf(line);
  let used = 0;
  phrases.forEach((one, index) => {
    const { picture } = one;
    const words = one.say[lang];
    const start = pace.starts[index] ?? 0;
    const mine = letters.slice(used, (used += lettersIn(one)));
    if (!still) typeOut(mine, words, start, pace.spoken[index] ?? 0, line !== unheardLine);
    // The first picture is already on its way: say() asked for it with the line.
    if (index === 0) return;
    if (!still && line === hisLine) cues.push(gsap.delayedCall(start / 1000, () => hisBalloon.grow(index, makeRoom)));
    if (picture === null) return;
    cues.push(
      gsap.delayedCall(start / 1000, () => {
        stage.dataset['picture'] = picture;
        turnInto(picture, 'far');
        if (TALK[at]?.gesture !== 'gust' || still) return;
        carrier.gust(index % 2 === 0 ? 1 : -1, 1);
        hear(GUST);
      })
    );
  });
}

/** What each side has on screen during a beat: the line being said and, under it, the one it answers. */
function linesAt(index: number): Readonly<Record<Speaker, string | null>> {
  const now = TALK[index];
  if (now === undefined) return { galaxy: null, him: null, actor: null };
  const before = TALK[index - 1];
  // What she has just said about the lights stays up while one of them is pointed at.
  if (now.isUnspoken) return { galaxy: null, him: null, actor: null };
  if (now.who === 'him') {
    return {
      galaxy: now.sky === 'mine' && now.phrases === null && before?.who === 'galaxy' ? before.say[lang] : null,
      him: now.say[lang],
      // Whoever asked is still there, waiting for the answer.
      actor: now.over !== null && before?.who === 'actor' ? before.say[lang] : null
    };
  }
  if (now.who === 'actor') return { galaxy: null, him: null, actor: now.say[lang] };
  return { galaxy: now.say[lang], him: before?.who === 'him' ? before.say[lang] : null, actor: null };
}

/** What waits on his phone before the talk: the first thing he says. */
const toSend = (): string => TALK[0]?.say[lang] ?? '';

/** Before the talk they are where it starts, and once it is over, where it ended. */
const whereNow = (): Place => TALK[at]?.place ?? 'home';

/** The bar a phone puts over the page has the colour of the sky. */
const paintTheBar = (): void => find(document, 'meta[name="theme-color"]', HTMLMetaElement).setAttribute('content', tokens()[skyNow]);

function paintCopy(): void {
  const copy = COPY[lang];
  document.documentElement.lang = lang;
  // Each address has its own title, so it comes from the page and not from COPY.
  document.title = find(document, 'title', HTMLTitleElement).dataset[lang] ?? document.title;
  byId('role', HTMLElement).textContent = copy.role;
  if (talksSign !== null) {
    byId('talks-label', HTMLElement).textContent = copy.talks;
    talksSign.search = `?lang=${lang}`;
  }
  byId('closing', HTMLElement).textContent = copy.closing;
  nextLabel.textContent = copy.play;
  backLabel.textContent = copy.back;
  pauseLabel.textContent = isPaused ? copy.resume : copy.pause;
  forwardLabel.textContent = copy.forward;
  againLabel.textContent = copy.again;
  homeLabel.textContent = copy.home;
  byId('contact-label', HTMLElement).textContent = copy.contact;
  byId('feedback-link', HTMLElement).textContent = copy.feedback;
  wishForm.paint(lang);
  chaptersKey.textContent = copy.chapters;
  chapters.setAttribute('aria-label', copy.chapters);
  chapterKeys.forEach((key, chapter) => {
    key.textContent = CHAPTERS[chapter]?.title[lang] ?? '';
  });
  langKey.textContent = copy.otherLang;
  langKey.lang = lang === 'en' ? 'es' : 'en';
  find(world, '.op-btn', HTMLButtonElement).setAttribute('aria-label', copy.poke);
}

function poseArm(x: number, y: number, rotation: number): void {
  if (still) return;
  const arm = find(world, '.g-armFar', SVGGElement);
  gsap.to(arm, { x, y, rotation, svgOrigin: FAR_SHOULDER, duration: 0.35, ease: 'back.out(1.6)', overwrite: true });
}

function act(beat: Beat): void {
  if (him === null) return;
  const geometry = measure();
  const box = stage.getBoundingClientRect();
  const look = beat.sky === 'mine' && shown === 'galaxy' ? geometry.his : shown === 'galaxy' ? geometry.heart : stage.dataset['picture'] === undefined ? geometry.face.at : geometry.scene.at;
  if (beat.sky === 'question') him.lookAtViewer();
  else him.lookAtClient(box.left + look.x, box.top + look.y);

  if (still) {
    // With nothing moving, what is left of the gestures is how the sky ends up.
    if (beat.gesture === 'dark') sky?.goDark();
    return;
  }
  switch (beat.gesture) {
    case 'startle':
      him.kick({ sq: 2.6, rot: 90, head: 160, cap: 120, armFar: -160 });
      return;
    case 'hop':
      carrier.hop();
      hear(HOP);
      return;
    case 'lap':
      carrier.lap();
      return;
    case 'gust':
      carrier.gust(1, 1);
      hear(GUST);
      return;
    case 'run':
      carrier.run();
      return;
    case 'dark':
      cues.push(gsap.delayedCall(CURTAIN_SECONDS + SHUTS_AT, () => sky?.goDark()));
      return;
    case 'undrawn':
      undraw(paceOf(beat).ms / 1000);
      return;
    case 'offer':
    case null:
      if (beat.who === 'galaxy') cues.push(gsap.delayedCall(HER_VOICE.after, () => carrier.gust(1, HER_VOICE.strength)));
      return;
    default: {
      const unknown: never = beat.gesture;
      throw new Error(`No gesture for ${String(unknown)}`);
    }
  }
}

/** He comes apart into the dots that everything here is drawn with, and back. */
function undraw(lineSeconds: number): void {
  cues.push(
    gsap.fromTo(
      figure,
      { '--dot-ink': UNDRAWN.whole },
      {
        '--dot-ink': UNDRAWN.least,
        duration: UNDRAWN.seconds,
        delay: lineSeconds * UNDRAWN.from,
        immediateRender: false,
        ease: 'power2.out',
        repeat: 1,
        yoyo: true,
        repeatDelay: UNDRAWN.stays,
        onStart: () => {
          figure.toggleAttribute('data-undrawn', true);
        },
        onComplete: drawAgain
      }
    )
  );
}

function drawAgain(): void {
  figure.removeAttribute('data-undrawn');
  figure.style.removeProperty('--dot-ink');
}

/** From the offer until the galaxy has had its sip, he holds the mate out and his own sips wait. */
function holdOutTheMate(index: number): void {
  const offer = TALK.findIndex((beat) => beat.gesture === 'offer');
  const sip = TALK.findIndex((beat) => beat.sky === 'bitter');
  const offering = index >= offer && index <= sip;
  if (offering === (letGo !== null) || him === null) return;
  if (offering) {
    him.alReposo();
    letGo = him.hold();
    poseArm(-16, -14, 16);
  } else {
    letGo?.();
    letGo = null;
    poseArm(0, 0, 0);
  }
}

function sipTheMate(): void {
  sky?.pour(() => {
    const gourd = him?.anchorPoint('gourd') ?? null;
    if (gourd === null) return null;
    const box = stage.getBoundingClientRect();
    return { x: gourd.x - box.left, y: gourd.y - box.top };
  });
  soundCues.push(
    gsap.delayedCall(SIP_SECONDS, () => {
      sky?.shudder();
      hear(SIP);
    })
  );
}

/** Once he has shut the computer there is nothing left for him to do but look at the sky. */
function lookUp(): void {
  const { x, y } = measure().question.at;
  const box = stage.getBoundingClientRect();
  him?.lookAtClient(box.left + x, box.top + y, LOOK_UP_SECONDS);
}

/** What is up when a line begins. */
const firstPictureOf = ({ over, phrases }: Beat): Picture | null => over ?? phrases?.[0]?.picture ?? null;

/** Only what goes away has to melt before she talks. Over a picture of her own, or a face that stays, she starts at once. */
const meltsBefore = (next: Beat): boolean =>
  !still &&
  next.who === 'galaxy' &&
  firstPictureOf(next) === null &&
  (stage.dataset['picture'] !== undefined || (isFaceName(shown) && !isFaceName(figureOf(next))));

/** In a silence that is long enough to think, the camera comes closer, and if it is longer still a star falls. Not while he waits, or the sky changes. */
function letItSink({ waiting: isAwaited, gesture }: Beat, ms: number): void {
  if (shown === 'galaxy' || isAwaited !== null || gesture === 'dark' || dawning !== null || ms < CALM.from) return;
  // Or is about to: in this drawing it does so in the middle of the silence.
  const dawns = isPicture(shown) ? STAGED[shown].dawns : undefined;
  if (dawns !== undefined && performance.now() - shownAt < (CURTAIN_SECONDS + dawns.at + dawns.seconds) * 1000) return;
  sky?.linger(true);
  if (ms >= CALM.long) cues.push(gsap.delayedCall((ms * CALM.falls) / 1000, () => sky?.fall()));
}

/** Goes on to the next line by itself, once this one has had its time. */
function goOn(beat: Beat, toldMs: number, isVoiced: boolean): void {
  const next = TALK[at + 1];
  const melts = next !== undefined && next.place === beat.place && meltsBefore(next) ? MELTS_MS : 0;
  const gap = (isVoiced ? GAP_MS.voiced : GAP_MS.silent) + beat.air + (beat.sky === 'words' ? READING_MS : 0) - melts;
  const isHers = beat.who === 'galaxy';
  const shortest = isHers && isOverTheSame ? 0 : isHers && shown === 'galaxy' ? SHORTEST_MS.galaxy : SHORTEST_MS.picture;
  const acts = isPicture(shown) && !still ? actMs(shown) - (performance.now() - shownAt) : 0;
  if (beat.rest === 0) {
    const left = Math.max(gap, shortest - toldMs, acts);
    letItSink(beat, left);
    turn.finish(left);
    return;
  }
  letItSink(beat, Math.max(0, acts) + beat.rest + beat.air);
  silence = gsap.delayedCall((Math.max(0, acts) + beat.rest) / 1000, () => turn.finish(beat.air));
  cues.push(silence);
  if (beat.waiting !== null) makeThemWait(beat.waiting);
}

/** The key that goes on stays down until the line ends, and whoever does not see it is told. */
function holdForward(isDown: boolean): void {
  steps.toggleAttribute('data-hurried', isDown);
  if (isDown) forwardKey.setAttribute('aria-disabled', 'true');
  else forwardKey.removeAttribute('aria-disabled');
}

/** She takes her time, and the key that goes on says what he would. It does not hurry her. */
function makeThemWait(wait: Waiting): void {
  waiting = wait;
  steps.dataset['waiting'] = '';
  holdForward(false);
  sayOnTheKey(wait.ask[lang]);
}

/** The line is over and the talk waits. What is up goes on breathing, and the camera comes a little closer. */
function holdBack(): void {
  isHeldBack = true;
  if (waiting !== null) {
    // She has taken her time already, and the stars come back to where the key was talking.
    stopWaiting();
    makeRoom();
  }
  if (shown !== 'galaxy') sky?.linger(true);
}

/** Stops the talk at the end of this line, whenever that is, or lets it go on from there. */
function pause(isOn: boolean): void {
  if (isPaused === isOn) return;
  isPaused = isOn;
  steps.toggleAttribute('data-paused', isOn);
  pauseLabel.textContent = isOn ? COPY[lang].resume : COPY[lang].pause;
  // Whoever was in a hurry is not any more.
  if (isOn) {
    turn.unhurry();
    holdForward(false);
  }
  // It was only letting the line sink in.
  if (isOn && onward !== null) {
    dropTheNext();
    holdBack();
    return;
  }
  if (isOn || !isHeldBack) return;
  dropTheNext();
  onward = gsap.delayedCall(GOES_ON_SECONDS, leaveThisLine);
}

/** The one that is being told is lit. Before and after the talk there is none, and nothing to choose from. */
function markTheChapter(now: number | null): void {
  chapterKeys.forEach((key, chapter) => {
    if (chapter === now) key.setAttribute('aria-current', 'step');
    else key.removeAttribute('aria-current');
    key.disabled = now === null;
  });
  chaptersKey.disabled = now === null;
  if (now === null) openTheChapters(false);
}

/** Only on a small screen: anywhere else they are always there. */
function openTheChapters(isOpen: boolean): void {
  chapters.toggleAttribute('data-open', isOpen);
  chaptersKey.setAttribute('aria-expanded', String(isOpen));
}

/** Over the key, in the sky, so the stars leave room for it. */
function sayOnTheKey(text: string): void {
  forwardLabel.textContent = text;
  forwardLabel.dataset['quiet'] = '';
  makeRoom();
}

function stopWaiting(): void {
  silence?.kill();
  silence = null;
  if (waiting === null) return;
  waiting = null;
  delete steps.dataset['waiting'];
  delete steps.dataset['answered'];
  delete forwardLabel.dataset['quiet'];
  forwardLabel.textContent = COPY[lang].forward;
}

/** What she says to whoever asks how much longer: that it is coming, and nothing else changes. */
let answered: gsap.core.Tween | null = null;
function answerThem(wait: Waiting): void {
  const text = wait.answer[lang];
  const clip = clipOf(lang, 'galaxy', text);
  // Asked for at the very end, his next line would cut her short.
  const left = silence === null ? 0 : silence.startTime() - gsap.globalTimeline.time();
  if (clip !== null && left * 1000 < clip.ms) return;
  heard.textContent = text;
  steps.dataset['answered'] = '';
  sayOnTheKey(text);
  sky?.speak();
  talker = 'galaxy';
  if (clip !== null) voice.say(clip, { starts: [0], spoken: [clip.ms], ms: clip.ms }, { start: () => undefined, end: () => undefined });
  answered?.kill();
  answered = gsap.delayedCall(ANSWER_SECONDS, () => {
    if (waiting !== wait) return;
    delete steps.dataset['answered'];
    sayOnTheKey(wait.ask[lang]);
  });
}

/** Whose voice is being heard. She may answer in the middle of a line of his. */
let talker: Speaker = 'galaxy';
/** Writes the line as its voice says it. When both are done the talk goes on. */
function speak(line: HTMLElement, beat: Beat): void {
  const { phrases } = beat;
  const text = beat.say[lang];
  const clip = clipOf(lang, beat.who, text);
  const pace = paceOf(beat);
  const letters = lettersOf(line);
  // Still, all of it: what was being typed when the motion was turned off has letters to come.
  reveal(letters, still);

  let begun = false;
  let written = false;
  let said = clip === null;
  const startedAt = performance.now();
  let patience: gsap.core.Tween | null = null;
  const settleIfDone = (): void => {
    if (!written || !said) return;
    // Its voice may never come, and he was held for it.
    stopTalking?.();
    goOn(beat, performance.now() - startedAt, clip !== null);
  };
  const begin = (): void => {
    if (begun) return;
    begun = true;
    patience?.kill();
    if (phrases !== null) tell(line, phrases, pace);
    else if (!still) typeOut(letters, text, 0, pace.ms);
    // With nothing being typed the line still needs the time it takes to read.
    const writing = cues.reduce((latest, cue) => Math.max(latest, cue.delay() + cue.duration()), pace.ms / 1000);
    cues.push(
      gsap.delayedCall(writing, () => {
        written = true;
        settleIfDone();
      })
    );
  };
  if (clip === null) {
    begin();
    return;
  }

  if (letGo === null) him?.alReposo();
  const release = him?.hold() ?? null;
  stopTalking = () => {
    stopTalking = null;
    patience?.kill();
    release?.();
  };
  // Apart from the cues: those are the line itself, and this only watches over its start. A voice that has not come by
  // then may never come, and nobody should be left waiting for it.
  patience = gsap.delayedCall(VOICE_PATIENCE_SECONDS, () => {
    said = true;
    begin();
  });
  talker = beat.who;
  let isOver = false;
  const over = (): void => {
    if (isOver) return;
    isOver = true;
    stopTalking?.();
    said = true;
    settleIfDone();
  };
  voice.say(clip, pace, {
    start: () => {
      // It may come late, when the line was already given up for silent.
      said = false;
      dropTheNext();
      stopWaiting();
      turn.resume();
      begin();
      // After the rest of the cues, which are what the line waits for.
      cues.push(
        gsap.delayedCall(pace.ms / 1000 + VOICE_OVERRUN_SECONDS, () => {
          if (isOver) return;
          // What is left of it would be heard when the sound comes back, over something else.
          voice.hush();
          over();
        })
      );
    },
    end: over
  });
}

/** What may be heard in a line besides its voice. */
function heardIn(line: number): readonly Heard[] {
  const beat = TALK[line];
  return beat === undefined ? [] : [...picturesOf(beat).flatMap((picture) => STAGED[picture].heard ?? []), ...heardAround(beat)];
}

/** Fetches what is heard in the next line while this one is being read, so a tap answers at once. */
function warmNext(): void {
  const next = TALK[at + 1];
  const answer = TALK[at]?.waiting?.answer[lang];
  const clips = [next === undefined ? null : clipOf(lang, next.who, next.say[lang]), answer === undefined ? null : clipOf(lang, 'galaxy', answer)];
  for (const clip of clips) if (clip !== null) voice.warm(clip);
  if (!still) sounds.warm([...ALWAYS, ...[at, at + 1, at + SOON].flatMap(heardIn)]);
}

/** Nobody has spoken yet, or everybody has been asked to be quiet. */
function settle(): void {
  voyage.stop();
  sounds.blow(0);
  isQuestionComing = false;
  gsap.killTweensOf([galaxyLine, hisLine]);
  gsap.set([galaxyLine, hisLine], { clearProps: 'opacity,transform' });
  voice.hush();
  stopTalking?.();
  cancelCues();
  stopWaiting();
  drawAgain();
  show(unheardLine, null);
  dropTheNext();
  turn.begin();
  holdForward(false);
  delete stage.dataset['picture'];
}

/** The line along the top: where this line starts, then on to where it ends, as fast as its voice goes. */
function markTimeline(index: number): void {
  const { from, to, ms } = stretchOf(index, lang);
  gsap.killTweensOf(timelineGone);
  if (still || ms === 0) {
    gsap.set(timelineGone, { scaleX: to });
    return;
  }
  gsap.fromTo(timelineGone, { scaleX: from }, { scaleX: to, duration: ms / 1000, ease: 'none' });
}

/** Quiet restates a beat without acting it out: a new language, or the same beat after the motion setting changed. */
function say(index: number, how: 'live' | 'quiet' = 'live'): void {
  const beat = TALK[index];
  const melts = beat !== undefined && meltsBefore(beat);
  settle();
  const from = at;
  // The next line may go on with the picture that is up. For any other, and for this one again, it starts over.
  const goesOn = index === from + 1;
  at = index;
  if (beat !== undefined) countMilestone(beatMilestone(place, index));
  if (index === ENDING) countMilestone(endMilestone(place));
  const lines = linesAt(index);
  const isTalking = index !== SILENCE && index !== ENDING;
  stage.toggleAttribute('data-talking', isTalking);
  stage.dataset['sky'] = beat?.sky ?? 'galaxy';
  // Over a picture there is no galaxy to open, so what she says goes under it.
  const isOver = beat !== undefined && beat.over !== null && beat.who === 'galaxy';
  stage.toggleAttribute('data-caption', beat?.who === 'galaxy' && (beat.phrases !== null || isOver));
  // What was being told has been seen, so what she says is the only new thing there is: as big as in the sky.
  stage.toggleAttribute('data-over', isOver);
  // And a long line of his leaves her the place. It keeps its room, or the drawing would move.
  hisLine.toggleAttribute('data-gone', isOver && (lines.him?.length ?? 0) > ROOMY_LINE);
  show(draft, beat === undefined ? toSend() : null);
  show(galaxyLine, lines.galaxy);
  show(hisLine, lines.him);
  show(unheardLine, lines.actor);
  // The written lines come letter by letter, which a screen reader would spell. It gets them whole from here.
  heard.textContent = beat?.say[lang] ?? '';
  hisBalloon.open();
  if (lines.him !== null && beat?.who === 'him' && beat.phrases !== null && how === 'live' && !still) hisBalloon.begin(beat.phrases.map(lettersIn));
  else if (lines.him !== null) hisBalloon.hug();
  // As high as this line lets him, so it has to be written, and the galaxy's too.
  centreTheLine();
  if (dawning !== null && whereNow() !== dawning.to) stopDawning();
  carrier.belong(whereNow(), roomToMove());
  // At night the farthest stars have the blue the sky had during the day.
  sky?.under(index === ENDING ? 'blue' : skyNow);
  nextKey.hidden = index !== SILENCE;
  backKey.hidden = !isTalking;
  backKey.disabled = index === 0;
  markTheChapter(isTalking ? chapterOf(index) : null);
  pauseKey.hidden = !isTalking;
  if (!isTalking) pause(false);
  forwardKey.hidden = !isTalking;
  // Hidden by the stylesheet, so it fades. This keeps it out of reach of the keyboard meanwhile.
  homeKey.disabled = !isTalking;
  after.hidden = index !== ENDING;
  paintTheBar();
  paintCopy();
  markTimeline(index);
  warmNext();
  // Also on the first screen: whoever goes back to the start in the middle of the offer gets his arm back.
  holdOutTheMate(index);
  if (beat === undefined) {
    stage.dataset['picture'] = COVER;
    turnInto(COVER, 'far', from !== SILENCE);
    heard.textContent = toSend();
    const letters = lettersOf(draft);
    // The address made to be shared (content/addresses.ts) has it written from the start.
    const isWritten = still || stage.hasAttribute('data-at-once');
    reveal(letters, isWritten);
    // No voice here: nothing may sound before the first touch.
    if (!isWritten) typeOut(letters, toSend(), DRAFT_DELAY_MS, toSend().length * DRAFT_LETTER_MS);
    return;
  }
  if (index === ENDING) {
    if (how === 'live') finger.startsAt(performance.now() + (still ? LAST_SCREEN_REST_MS : 0));
    wishForm.greet(how === 'live');
    showTheLights();
    isQuestionComing = how === 'live' && !still;
    if (isQuestionComing) {
      hearLater(RISES);
      cues.push(
        gsap.delayedCall(QUESTION_FIRST_SECONDS, () => {
          isQuestionComing = false;
          makeRoom();
        })
      );
    }
  }
  const picture = how === 'quiet' && beat.over === null ? (beat.phrases?.at(-1)?.picture ?? null) : firstPictureOf(beat);
  if (picture !== null) stage.dataset['picture'] = picture;
  isOverTheSame = goesOn && picture !== null && picture === shown;
  // A picture is always seen from afar: close up, every star it borrows would bring its words along.
  turnInto(picture ?? figureOf(beat), picture === null ? closenessOf(beat) : 'far', picture !== null && !goesOn, beat.over !== null && !isOverTheSame);
  // What came to rest in the silence before goes on resting while it is the same drawing: it would leap to where it would be by now.
  if (beat.over !== null) sky?.linger(true);
  else if (!isOverTheSame) sky?.linger(false);
  sky?.frighten(beat.fear);
  if (how === 'quiet') {
    reveal([...lettersOf(galaxyLine), ...lettersOf(hisLine)], true);
    return;
  }
  // Whoever answers does it over a line that is already written.
  reveal(lettersOf(beat.who === 'galaxy' ? hisLine : galaxyLine), true);
  if (beat.who === 'him' && !still) gsap.fromTo(hisLine, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: '85% 100%', duration: 0.25, ease: 'back.out(1.7)' });
  if (beat.sky === 'bitter') sipTheMate();
  if (beat.place === 'storm' && beat.phrases === null) hear(BREEZE);
  if (beat.sky === 'mine' && beat.who === 'him' && beat.phrases === null) hearLater([{ at: RINGS_AFTER, ...HIS_STAR }], paceOf(beat).ms / 1000);
  act(beat);
  if (beat.isUnspoken) {
    cues.push(gsap.delayedCall(still ? 0 : LOOK_UP_AFTER, lookUp));
    return;
  }
  if (beat.who !== 'galaxy') {
    speak(beat.who === 'him' ? hisLine : unheardLine, beat);
    return;
  }
  const answer = (): void => {
    sky?.speak();
    speak(galaxyLine, beat);
  };
  if (!melts) {
    answer();
    return;
  }
  reveal(lettersOf(galaxyLine), false);
  cues.push(gsap.delayedCall(MELTS_MS / 1000, answer));
}

/** The page takes this long to go from one colour to another by itself (index.astro). */
const REPAINTS_SECONDS = 0.6;
/** The sky of where they go on from here comes out of what the stars are drawing. He does not move: he was there already. */
function dawn({ from, seconds }: Dawn): void {
  const to = TALK[at + 1]?.place;
  if (to === undefined || to === whereNow()) return;
  const source = (): Point => {
    const { at: middle, height } = measure().scene;
    const size = height / SCENE.height;
    return { x: middle.x + (from.x - SCENE.width / 2) * size, y: middle.y + (from.y - SCENE.height / 2) * size };
  };
  const tide = { spread: 0 };
  const spreads = (): void => sky?.tint({ from: source(), ink: PLACES[to].sky, edge: 'canary', spread: tide.spread });
  dawning = {
    to,
    tide: gsap
      .timeline({ onComplete: stopDawning })
      .to(tide, { spread: 1, duration: seconds, ease: 'power1.in', onUpdate: spreads })
      .call(() => carrier.find(to))
      .to({}, { duration: REPAINTS_SECONDS })
  };
}

function stopDawning(): void {
  dawning?.tide.kill();
  dawning = null;
  sky?.tint(null);
}

/** The page has the colour of the place, and so do the holes of what the stars draw over it. */
function enterPlace(place: Place): void {
  skyNow = PLACES[place].sky;
  stage.style.setProperty('--sky', `var(--${skyNow})`);
  stage.toggleAttribute('data-night', skyNow === 'night');
  // What the last line made of the sky ends with it.
  if (voyage.isUnderWay()) stage.dataset['sky'] = 'galaxy';
  sky?.under(skyNow);
  paintTheBar();
}

const voyage = createVoyage(() => him);

/** What stays behind when she takes him: his planet, and what is stuck in it. */
const ground = Array.from(world.querySelectorAll('.planet, .sign')).filter((part) => part instanceof SVGElement || part instanceof HTMLElement);

const carrier = createCarrier({
  stage,
  figure,
  ground,
  balloon: hisPlace,
  him: () => him,
  isStill: () => still,
  measure() {
    const { home, tall } = onHisPlanet();
    return { home, heart: layout().heart, him: tall, right: Math.max(0, (stage.clientWidth - home.x) / tall - HALF_OF_HIM) };
  },
  hold: (grip) => sky?.hold(grip),
  tint: (tide) => sky?.tint(tide),
  blow(wind, whirling) {
    sky?.blow(wind, whirling);
    sounds.blow(windForce(wind, whirling));
  },
  entered: enterPlace
});

/** She takes him to where the next line is said. What is written leaves before anything moves. */
function leaveFor(route: Route): void {
  settle();
  if (dawning !== null) stopDawning();
  const next = at + 1;
  voyage.leave(route, () => say(next));
  gsap.to([galaxyLine, hisLine], {
    opacity: 0,
    duration: LINES_LEAVE_SECONDS,
    onComplete: () => {
      show(galaxyLine, null);
      show(hisLine, null);
      // She closes over where her words were.
      makeRoom();
    }
  });
  turnInto('galaxy', 'far');
}

/** The next line, wherever it is said. In a tab nobody is looking at there is nothing to see, so nobody waits for the way there. */
function goToTheNext(): void {
  const next = TALK[at + 1];
  const way = still || document.hidden || next === undefined ? null : carrier.wayTo(next.place);
  if (way === null) say(at + 1);
  else leaveFor(way);
}

/** The one touch the talk needs. It also is the one that lets the browser sound. */
const play = (): void => {
  if (at !== SILENCE) return;
  countMilestone(playMilestone(place));
  say(firstLine());
};
/** The talk takes over six minutes. While working on it, ?line=26 starts there. The build leaves this out. */
function firstLine(): number {
  const asked = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('line')) : 0;
  return Number.isInteger(asked) && asked > 0 && asked <= ENDING ? asked : 0;
}
/** Says this line again, the way it is now. The ends stay quiet: nothing is being said there. */
const restate = (): void => {
  // What was sounding belongs to the line that is about to start again.
  sounds.fade();
  say(at, at === SILENCE || at === ENDING ? 'quiet' : 'live');
};
const goBack = (): void => {
  // There is nothing before the first line, and that is no reason to let the talk go on.
  if (at === 0 && !voyage.isUnderWay()) return;
  pause(false);
  if (voyage.isUnderWay()) {
    holdForward(false);
    voyage.turnBack(() => say(at));
  } else if (at > 0) say(at - 1);
};
/** Straight to a line, from wherever it is. If she is taking him somewhere, she brings him back first. */
const goTo = (line: number): void => {
  pause(false);
  holdForward(false);
  if (voyage.isUnderWay()) voyage.turnBack(() => say(line));
  else say(line);
};
const goHome = (): void => goTo(SILENCE);
/**
 * The talk goes on by itself. This is for whoever does not want to wait: it starts a talk that has not started, and one
 * that has goes on as soon as this line has been heard and drawn to its end. The key stays down until then.
 */
const goForward = (): void => {
  const now = performance.now();
  if (at === ENDING || now - wentForwardAt < FORWARD_REST_MS) return;
  wentForwardAt = now;
  if (at === SILENCE) {
    play();
    return;
  }
  if (waiting !== null) {
    answerThem(waiting);
    return;
  }
  // Whoever wants the next line does not want to wait any more.
  pause(false);
  holdForward(true);
  if (voyage.isUnderWay()) voyage.hurry();
  else turn.hurry();
};

/** What he would keep doing, and after it what this visitor has left. */
const showTheLights = (): void => sky?.lights(KEEPS[lang], wishForm.wishes());

const wishForm = createWishForm({
  leave(wish, from, landed) {
    if (sky === null) {
      landed();
      return;
    }
    const start = (): Start => {
      const box = stage.getBoundingClientRect();
      const { x, y } = from();
      return { from: { x: x - box.left, y: y - box.top }, him: whereHeStands() };
    };
    hear(LEAVES);
    sky.receive(wish, start, () => {
      if (!still) him?.kick(NOD);
      hearLater(SETTLES);
      landed();
    });
    if (!still) cues.push(gsap.delayedCall(MOVED.after, takeHimUp));
  },
  changed() {
    showTheLights();
  }
});

/** The star that goes round him takes him with it, until it goes on without him. */
function takeHimUp(): void {
  const unit = figure.offsetHeight / FIGURE_UNITS;
  const form = byId('wish', HTMLElement).getBoundingClientRect();
  const his = figure.getBoundingClientRect();
  // On a phone what is written there is right over his head.
  const isUnderTheForm = his.top > form.top && his.left < form.right && form.left < his.right;
  const height = Math.max(0, Math.min(MOVED.height * unit, isUnderTheForm ? his.top - form.bottom - RISING_GAP : Infinity));
  him?.kick({ rot: -46, head: 120, armFar: -170, armNear: 130, cap: 130 });
  him?.float(height / unit, MOVED.seconds);
}

/** He follows with his eyes the star that somebody has just left, until it finds its place. */
let lookedAt = 0;
function followTheStar(time: number): void {
  const star = sky?.traveller() ?? null;
  if (star === null || time - lookedAt < GLANCE_SECONDS) return;
  lookedAt = time;
  const box = stage.getBoundingClientRect();
  him?.lookAtClient(box.left + star.x, box.top + star.y, GLANCE_SECONDS * 2);
}

/** Mouths and stars move with whatever is being heard. */
function followTheVoice(): void {
  const level = voice.level();
  sky?.voice(talker === 'galaxy' ? level : 0);
  openMouth(talker === 'him' && !still ? level : 0);
}

async function learnTheQuestion(handle: SkyHandle): Promise<void> {
  await document.fonts.load('400 220px "Dela Gothic One"', DISPLAY[lang]);
  handle.learn('question', printLine(DISPLAY[lang], '"Dela Gothic One"', handle.dotsForTheQuestion()));
}

/** Where a printed face has ink, with half a dot around it. */
function inkOf({ dots, pitch }: Print): Box {
  const ink = extentOf(dots);
  return { left: ink.left - pitch / 2, top: ink.top - pitch / 2, width: ink.width + pitch, height: ink.height + pitch };
}

type FaceName = keyof typeof FACES;
const isFaceName = (figure: Figure): figure is FaceName => figure in FACES;

/** What each frame can spare for what is coming, in milliseconds. Next to nothing, if it is not about to be seen. */
const SPARE_MS = { soon: 5, later: 1 } as const;
/** It is about to be seen when there are this many lines left. */
const SOON = 2;
/** Does something long a little on every frame, so nothing on the screen waits for it. Null when nobody wants it any more. */
async function meanwhile<T>(work: Iterator<void, T>, isUrgent: () => boolean, isWanted: () => boolean): Promise<T | null> {
  for (;;) {
    if (!isWanted()) return null;
    const until = performance.now() + (isUrgent() ? SPARE_MS.soon : SPARE_MS.later);
    do {
      const step = work.next();
      if (step.done === true) return step.value;
    } while (performance.now() < until);
    // The clock that goes on in a hidden tab (core/unseen.ts). The browser's own frames stop there.
    await new Promise<void>((resolve) => gsap.ticker.add(() => resolve(), true));
  }
}

const picturesOf = ({ over: stays, phrases }: Beat): readonly Picture[] => [stays, ...(phrases ?? []).map(({ picture }) => picture)].filter((picture) => picture !== null);

/**
 * Gets everything the stars will be asked for ready, starting with what comes next in the talk. Whatever is asked for
 * before it is ready leaves the galaxy up until it is.
 */
async function learnTheTalk(handle: SkyHandle): Promise<void> {
  const head = find(world, '.g-head', SVGGElement);
  const dots = handle.dotsPerFigure();
  // A face is read from the page in one go, longer than a frame. That goes on the first screen, where nothing moves much.
  const waiting = new Map<Picture | FaceName, readonly number[]>([
    [COVER, [SILENCE]],
    ['face', [SILENCE]],
    ['bitter', [SILENCE]],
    ['smile', [SILENCE]]
  ]);
  TALK.forEach((beat, line) => {
    const figure = figureOf(beat);
    for (const one of [...picturesOf(beat), ...(isFaceName(figure) ? [figure] : [])]) waiting.set(one, [...(waiting.get(one) ?? []), line]);
  });
  const linesTo = (lines: readonly number[]): number => (lines.find((line) => line >= at) ?? Infinity) - at;
  // One the talk has already left behind may be holding up the one it needs now.
  const isUrgent = (lines: readonly number[]): boolean => at === SILENCE || [lines, ...waiting.values()].some((some) => linesTo(some) <= SOON);
  // A phone that is turned gets another sky, and with it another one of these.
  const isWanted = (): boolean => sky === handle;
  while (waiting.size > 0 && isWanted()) {
    const [next, lines] = [...waiting].sort(([, one], [, other]) => linesTo(one) - linesTo(other))[0] ?? [];
    if (next === undefined || lines === undefined) return;
    waiting.delete(next);
    if (!isFaceName(next)) {
      const play = await meanwhile(rehearse(STAGED[next], dots), () => isUrgent(lines), isWanted);
      if (play === null) return;
      handle.stage(next, play);
      continue;
    }
    const print = await printFace(head, FACES[next], dots);
    if (!isWanted()) return;
    handle.learn(next, print);
    if (next !== 'face') continue;
    faceInk = inkOf(print);
    // A face already up was placed by the whole head. Now it knows where its ink is.
    if (isFaceName(shown)) reframe(shown);
  }
}

/** Leaves written where everything is and goes. The talks page opens on this same picture and zooms in from it. */
function goToTheTalks(): void {
  if (talksSign === null) return;
  const geometry = measure();
  const ball = onScreen(planet);
  const outline = parseFloat(getComputedStyle(find(planet, 'circle.ln', SVGCircleElement)).strokeWidth);
  leaveSight({
    width: innerWidth,
    height: innerHeight,
    planet: { at: ball.at, radius: PLANET_RADIUS * ball.unit, line: outline * ball.unit },
    him: standing(figure.getBoundingClientRect()),
    galaxy: { heart: geometry.heart, radius: geometry.radius, spin: sky?.spin() ?? 0 }
  });
  location.assign(talksSign.href);
}

const putMateAway = (isAway: boolean): void => {
  gsap.to(find(world, '.x-gourd', SVGGElement), { scale: isAway ? 0 : 1, svgOrigin: '-72 -104', duration: isAway ? 0.25 : 0, ease: 'power2.in' });
};

function leaveForTheTalks(event: MouseEvent): void {
  // A new tab, or nobody who wants to see things move: the link does what links do.
  if (still || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (stage.dataset['leaving'] !== undefined) return;
  settle();
  him?.alReposo();
  const wait = shown === 'galaxy' ? LEAVING_MS.galaxy : LEAVING_MS.picture;
  stage.dataset['leaving'] = '';
  stage.dataset['sky'] = 'galaxy';
  turnInto('galaxy', 'far');
  sky?.frighten(0);
  sky?.clear(null);
  sky?.keepQuiet([], []);
  putMateAway(true);
  gsap.delayedCall(wait / 1000, goToTheTalks);
}

/** What happens in a picture besides the picture, between one frame and the next. */
function followThePicture({ heard = [], dawns }: Scene, from: number, to: number): void {
  // Whoever goes on doing it while she talks does it in silence.
  if (!isSaidOver()) sounds.follow(heard, from, to);
  if (dawns !== undefined && !still && from <= dawns.at && dawns.at < to) dawn(dawns);
}

const isControl = (target: EventTarget | null): boolean => target instanceof Element && target.closest('a, button, form, .links, .op-hit') !== null;

const onStage = (event: MouseEvent): { x: number; y: number } => {
  const box = stage.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
};

onMotionBranch((branch) => {
  still = branch.still;
  attachAllOperators({ still: branch.still, fine: branch.fine });
  him = operatorFor('cover');
  const handle = createSky(
    { sky: canvas, dots: dotsCanvas, over },
    { still: branch.still, acted: followThePicture, told: (seconds) => hearLater(lit(seconds)) }
  );
  sky = handle;
  lay();
  // Once GSAP is done with this branch. What starts inside of it is undone when a phone is turned, and he would go back to his
  // planet every time.
  queueMicrotask(restate);
  Promise.all([learnTheQuestion(handle), learnTheTalk(handle)]).catch((error: unknown) => console.error(error));
  return () => {
    settle();
    stopDawning();
    letGo?.();
    letGo = null;
    handle.dispose();
    // The sky that comes next starts from the galaxy.
    shown = 'galaxy';
    sky = null;
    him = null;
    disposeAllOperators();
  };
});

stage.addEventListener('click', (event) => {
  if (isControl(event.target)) return;
  const { x, y } = onStage(event);
  sky?.push(x, y, 620);
  play();
});
// The tap itself comes a moment later, and what it asks for has to move at once. Every touch does it, not only the first: a
// phone may have stopped the sound in the middle of a line.
for (const touch of ['pointerdown', 'click', 'keydown'] as const) addEventListener(touch, () => voice.wake(), { capture: true });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && at !== SILENCE) voice.wake();
});
stage.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse') sky?.pointAt(onStage(event));
});
stage.addEventListener('pointerleave', () => sky?.pointAt(null));
nextKey.addEventListener('click', play);
againKey.addEventListener('click', () => say(0));
backKey.addEventListener('click', goBack);
homeKey.addEventListener('click', goHome);
talksSign?.addEventListener('click', leaveForTheTalks);
// Fetched when somebody looks like going, so the zoom starts at once. The cover itself loads nothing for it.
if (talksSign !== null) fetchOnTheWay(talksSign);
// The browser may bring the page back just as it was left, with everything faded.
addEventListener('pageshow', (event) => {
  if (!event.persisted || stage.dataset['leaving'] === undefined) return;
  delete stage.dataset['leaving'];
  putMateAway(false);
  say(SILENCE);
});
chapterKeys.forEach((key, chapter) =>
  key.addEventListener('click', () => {
    // The list goes, and whoever got to it with the keyboard needs somewhere to be.
    if (chapters.hasAttribute('data-open')) chaptersKey.focus();
    openTheChapters(false);
    goTo(CHAPTERS[chapter]?.from ?? 0);
  })
);
chaptersKey.addEventListener('click', () => {
  openTheChapters(!chapters.hasAttribute('data-open'));
  if (chapters.hasAttribute('data-open')) chapterKeys[chapterOf(at)]?.focus();
});
// Whoever touches anything else is done with it.
addEventListener('pointerdown', ({ target }) => {
  if (target instanceof Node && !chapters.contains(target) && target !== chaptersKey) openTheChapters(false);
});
pauseKey.addEventListener('click', () => pause(!isPaused));
forwardKey.addEventListener('click', goForward);
stage.addEventListener(
  'click',
  (event) => {
    const now = performance.now();
    if (event.target instanceof Node && forwardKey.contains(event.target)) finger.startsAt(now);
    // The language has been in its corner all along, so nobody touches it by accident.
    if (at !== ENDING || (event.target instanceof Node && langKey.contains(event.target)) || !finger.isStill(now)) return;
    event.preventDefault();
    event.stopPropagation();
  },
  { capture: true }
);
langKey.addEventListener('click', () => {
  lang = lang === 'en' ? 'es' : 'en';
  if (sky !== null) learnTheQuestion(sky).catch((error: unknown) => console.error(error));
  if (!voyage.isUnderWay()) {
    restate();
    return;
  }
  // On the way there is nothing written but the keys, and what was said is in the other language.
  paintCopy();
  heard.textContent = '';
});
// Before the sky draws, which was here first: her hand and he have to be in the same place on every frame.
gsap.ticker.add((time, deltaMs) => carrier.step(time, deltaMs), false, true);
gsap.ticker.add(followTheVoice);
gsap.ticker.add(followTheStar);
// Whoever goes to another tab keeps hearing the talk, up to its last word or to where it waits for them.
keepGoingUnseen(gsap.ticker, document, () => at !== SILENCE && at !== ENDING && !isHeldBack);
/**
 * Somebody goes from button to button with the tab key. Not :focus-visible: a browser also says so of a button that was
 * clicked, as soon as any key is pressed.
 */
let isOnTheKeyboard = false;
addEventListener('pointerdown', () => (isOnTheKeyboard = false), { capture: true });
addEventListener('keydown', ({ key }) => (isOnTheKeyboard ||= key === 'Tab'), { capture: true });
/** The bar stops the talk, as it does with any video. But it also presses the button somebody got to with the keyboard, and it writes. */
const isSpaceTaken = (): boolean => at === SILENCE || at === ENDING || document.activeElement instanceof HTMLInputElement || (isOnTheKeyboard && (document.activeElement?.matches('a, button') ?? false));
/** The key on the screen goes down with the one on the keyboard, or on the remote of whoever gives this talk on a stage. */
const KEY_FOR: ReadonlyMap<string, HTMLButtonElement> = new Map([
  ['ArrowLeft', backKey],
  ['PageUp', backKey],
  ['ArrowRight', forwardKey],
  ['PageDown', forwardKey]
]);
addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  // Whoever is writing moves along their line, not along the talk.
  if (event.target instanceof HTMLInputElement) return;
  // Enter held down on a button would press it many times a second.
  if (event.repeat && event.key === 'Enter' && event.target instanceof HTMLButtonElement) event.preventDefault();
  // A cursor is blinking there: whatever is typed goes to it, touched or not.
  if (at === ENDING && Array.from(event.key).length === 1 && event.key !== ' ') wishForm.focus();
  if (event.key === 'Escape' && chapters.hasAttribute('data-open')) {
    openTheChapters(false);
    chaptersKey.focus();
    return;
  }
  if (event.key === ' ' && !isSpaceTaken()) {
    // Or it would also scroll, and press whatever was touched last.
    event.preventDefault();
    if (event.repeat) return;
    pauseKey.dataset['down'] = '';
    pause(!isPaused);
    return;
  }
  const key = KEY_FOR.get(event.key);
  if (key === undefined) return;
  // With the page zoomed in until it does not fit, these two are still for moving along it.
  const isAPage = event.key.startsWith('Page');
  if (isAPage && document.documentElement.scrollHeight > innerHeight) return;
  if (isAPage) event.preventDefault();
  // Held down it asks for one line, not for all of them.
  if (event.repeat) return;
  key.dataset['down'] = '';
  if (key === backKey) goBack();
  else goForward();
});
const letTheKeysUp = (): void => {
  for (const key of [pauseKey, ...KEY_FOR.values()]) delete key.dataset['down'];
};
addEventListener('keyup', (event) => {
  // Firefox presses the button when the bar comes up.
  if (event.key === ' ' && !isSpaceTaken()) event.preventDefault();
  letTheKeysUp();
});
addEventListener('blur', letTheKeysUp);
// An iPhone only shows a key going down where somebody listens to fingers.
steps.addEventListener('touchstart', () => undefined, { passive: true });
countVisit();
new ResizeObserver(lay).observe(stage);
/** On a screen with another density the page may keep its size, and the canvases need other pixels. */
let density = devicePixelRatio;
gsap.ticker.add(() => {
  if (devicePixelRatio === density) return;
  density = devicePixelRatio;
  lay();
});
// What there is to do on the last screen is measured before it has finished coming up, when it is still a little lower.
after.addEventListener('animationend', makeRoom);
document.fonts.addEventListener('loadingdone', makeRoom);
