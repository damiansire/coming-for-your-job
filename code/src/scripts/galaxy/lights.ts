// The lights of the last screen: the few things people look forward to, tied to each other, and whatever a visitor writes,
// which goes up and joins them. Each one takes the place of a star of the galaxy and turns with it. It knows nothing else
// about the sky: that is lent to it on every frame.

import { aroundHim, flightAt, pointOf, polarOf, type Pass, type Polar, type Room, type Standing } from './epilogue';
import { crosses } from './room';
import type { Orbit, Point } from './shapes';
import type { Box } from './sky';
import { shorten } from './wishes';

/** What the sky lends them. */
export interface Around {
  readonly width: number;
  /** Where the question is, and the room it keeps for itself, which a new star goes round. */
  readonly question: Box;
  readonly room: Room;
  /** The dot units of the whole sky. */
  readonly scale: number;
  /** Where a star of the galaxy is right now. */
  place(orbit: Orbit): Point;
  /** Whether something can be read there without touching anything else. */
  isClear(box: Box): boolean;
}

/** Where a new star was written and who it goes round. Asked for on every frame: a phone moves it all when its keyboard goes away. */
export interface Start {
  readonly from: Point;
  readonly him: Standing;
}

export interface Lights {
  /** Everything they say, in the order they are tied. With as many as before only the words change, as with a new language. */
  say(common: readonly string[], own: readonly string[]): void;
  /** Gives each light the star nearest to where it goes. The ones that already have one keep it, unless asked to let go. */
  settle(sky: Around, places: readonly Polar[], pick: (near: Point, taken: ReadonlySet<Orbit>) => Orbit | null, afresh: boolean): void;
  /** The last screen opens or closes. */
  open(isOpen: boolean): void;
  /** Something just written leaves as a star and goes round him before it goes up. It still needs to be settled. Landed is told where it did. */
  receive(text: string, start: () => Start, landed: (at: Point) => void): void;
  /** Whether there is anything of them to be seen. */
  isUp(): boolean;
  /** Where the star on its way is, or null when there is none. */
  traveller(): Point | null;
  /** Whether there is one going round him, which needs the canvas that goes over him. */
  isRoundHim(): boolean;
  /** Whoever points at a light reads it. */
  pointAt(point: Point | null): void;
  step(dt: number, sky: Around): void;
  draw(sky: Around): void;
  /** What is written right now, for the stars to leave it room. */
  written(): readonly Box[];
}

type Side = 'right' | 'left' | 'above' | 'below';
const SIDES: readonly Side[] = ['right', 'left', 'above', 'below'];

/** How a light can say what it says: on which side of it, and how much of the longest line there may be it takes. */
interface Reading {
  readonly side: Side;
  readonly cut: number;
}

interface Route extends Start {
  /** Over his head, from where it goes up. */
  readonly leaves: Point;
}

const routeOf = ({ from, him }: Start): Route => ({ from, him, leaves: aroundHim(1, from, him) });

interface Light {
  text: string;
  readonly isOwn: boolean;
  /** The star whose place it takes. Null until it is settled, or when there is no room for one more. */
  orbit: Orbit | null;
  /** Seconds since its turn came. Below zero it still waits for it. */
  age: number;
  /** The way it comes by, as things are now. Null for the ones that were here before the screen opened. */
  route: Route | null;
  readonly start: (() => Start) | null;
  landed: ((at: Point) => void) | null;
  /** How much of what it says can be read, 0 to 1, and how it is said. */
  told: number;
  reading: Reading;
  box: Box | null;
  /** 1 while it stays, down to 0 once it is deleted. */
  here: number;
  isLeaving: boolean;
}

/** The star that starts the talk, 46 units from its middle to a point. This is the same one, small. */
const STAR = { path: 'M0 -46 C5 -15 15 -5 46 0 C15 5 5 15 0 46 C-5 15 -15 5 -46 0 C-15 -5 -5 -15 0 -46Z', reach: 46 } as const;
/** From its middle to a point, in dot units. As it leaves the line it is as big as the one that was there. */
const SIZE = { common: 7, own: 10.5, leaving: 17 } as const;
/** The first one comes once the question is set, and the rest one after another. */
const ARRIVAL = { first: 1.5, every: 0.5, grows: 0.5 } as const;
/** Once round him, and the rest of the way. It is already going up while it finishes the turn, so it never stops in between. */
const CLIMB_SECONDS = 2.3;
const GOES_UP = { at: 1.9, blends: 0.8 } as const;
const FLIGHT_SECONDS = GOES_UP.at + 3.2;
/** How far out it goes round the question, when the screen is wide enough for it. */
const CRUISE = { reach: 1.22, edge: 18 } as const;
const TRAIL = { dots: 18, apart: 0.034, size: 3.6 } as const;
const PING = { seconds: 1.1, reach: 34 } as const;
/** The line between two of them: dots, like the one on the page it was written on. */
const TIE = { after: 0.2, seconds: 0.7, dot: 1.05, step: 6.6, gap: 13, ink: 0.6 } as const;
const LETTER_SECONDS = 0.045;
const WORDS = { after: 0.55, fade: 3.2, gap: 15, own: 1, common: 0.85 } as const;
/** The ones that were already here say what they are in turns. */
const TELLING = { each: 5.6, rest: 1 } as const;
/** Two lights never get closer than this, in dot units. */
const APART = 34;
/** How close a pointer has to be to a light to ask it. */
const ASKING = 30;
/** Of the width of the screen, what a line may take before it is cut. */
const WIDEST = { wide: 0.3, narrow: 0.62, narrowBelow: 700 } as const;
/** What a visitor left is what they look for up there: where there is no place to read all of it, it says less. The rest wait for room. */
const CUTS = { own: [1, 0.66, 0.45, 0.3], common: [1] } as const;
const cutsOf = ({ isOwn }: Pick<Light, 'isOwn'>): readonly number[] => (isOwn ? CUTS.own : CUTS.common);
/** With fewer letters than this it would say nothing. */
const SHORTEST = 10;
/** However few places there are, this many are for what a visitor leaves. */
const OWN_PLACES = 2;
const LEAVING_SECONDS = 0.35;
const EDGE = 14;

const AT_FIRST: Reading = { side: 'right', cut: 1 };

const touch = (a: Box, b: Box): boolean => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
const boxAround = ({ x, y }: Point, reach: number): Box => ({ left: x - reach, top: y - reach, width: reach * 2, height: reach * 2 });

const within = (value: number): number => Math.min(1, Math.max(0, value));

/** A share that overshoots a little and comes back, for what pops into its place. */
const pop = (t: number): number => {
  const back = within(t) - 1;
  return 1 + 2.2 * back ** 3 + 1.2 * back ** 2;
};

interface Options {
  readonly still: boolean;
  readonly star: string;
  readonly words: string;
  readonly font: string;
  /** The canvas that goes over him, if there is one. */
  readonly over: CanvasRenderingContext2D | null;
}

export function createLights(context: CanvasRenderingContext2D, options: Options): Lights {
  const star = new Path2D(STAR.path);
  let lights: Light[] = [];
  let isOpen = false;
  /** 0 to 1, the whole of it: it comes with the last screen and goes with it. */
  let shown = 0;
  /** Seconds since the screen opened. */
  let since = 0;
  let pointer: Point | null = null;
  let boxes: readonly Box[] = [];
  let travelling: Point | null = null;

  /** Seconds since it is in its place. */
  const atHome = ({ age, route }: Light): number => (route === null ? age : age - FLIGHT_SECONDS);
  const isFlying = (light: Light): boolean => light.route !== null && light.age < FLIGHT_SECONDS;

  const placeOf = (light: Light, sky: Around): Point | null => {
    if (light.orbit === null) return null;
    const home = sky.place(light.orbit);
    return light.route !== null && isFlying(light) ? alongTheWay(light.route, home, light.age, sky) : home;
  };

  /** Where it is this long after it was written: round him first, then up and round the question. */
  const alongTheWay = ({ from, him, leaves }: Route, home: Point, seconds: number, { room, width }: Around): Pass => {
    const round = aroundHim(seconds / CLIMB_SECONDS, from, him);
    if (seconds < GOES_UP.at) return round;
    const cruise = Math.min(CRUISE.reach, (width / 2 - CRUISE.edge) / room.rx);
    const up = pointOf(flightAt((seconds - GOES_UP.at) / (FLIGHT_SECONDS - GOES_UP.at), polarOf(leaves, room), polarOf(home, room), cruise), room);
    const share = within((seconds - GOES_UP.at) / GOES_UP.blends);
    const eased = share * share * (3 - 2 * share);
    return { x: round.x + (up.x - round.x) * eased, y: round.y + (up.y - round.y) * eased, isInFront: round.isInFront && share < 0.5 };
  };

  const isInSight = (at: Point, taken: ReadonlySet<Orbit>, sky: Around): boolean => {
    const isApart = [...taken].every((orbit) => {
      const other = sky.place(orbit);
      return Math.hypot(other.x - at.x, other.y - at.y) > APART * sky.scale;
    });
    return isApart && sky.isClear(boxAround(at, SIZE.own * sky.scale));
  };

  const pxOf = ({ scale, width }: Around): number => (width < WIDEST.narrowBelow ? 13 : 11.5 * Math.sqrt(scale) + 3);

  const wordsOf = ({ text, cut }: { readonly text: string; readonly cut: number }, sky: Around): string => {
    const widest = sky.width * (sky.width < WIDEST.narrowBelow ? WIDEST.narrow : WIDEST.wide);
    return shorten(text, Math.max(SHORTEST, Math.floor((widest * cut) / (pxOf(sky) * 0.6))));
  };

  /** Where its words go on this side. Over and under it they may slide, so as not to leave the screen. */
  const boxOn = (side: Side, at: Point, words: number, px: number, { scale, width }: Around): Box => {
    const gap = WORDS.gap * scale;
    const height = px * 1.3;
    const middle = Math.min(width - EDGE - words, Math.max(EDGE, at.x - words / 2));
    switch (side) {
      case 'right':
        return { left: at.x + gap, top: at.y - height / 2, width: words, height };
      case 'left':
        return { left: at.x - gap - words, top: at.y - height / 2, width: words, height };
      case 'above':
        return { left: middle, top: at.y - gap - height, width: words, height };
      case 'below':
        return { left: middle, top: at.y + gap, width: words, height };
      default: {
        const unknown: never = side;
        throw new Error(`No box on side ${String(unknown)}`);
      }
    }
  };

  /** Whether there is a side of this place where what it says would fit, cut this much, among the ones that are already there. */
  const canBeRead = (text: string, cut: number, at: Point, taken: ReadonlySet<Orbit>, sky: Around): boolean => {
    const px = pxOf(sky);
    context.font = `500 ${px.toFixed(1)}px ${options.font}`;
    const words = context.measureText(wordsOf({ text, cut }, sky)).width;
    const others = [...taken].map((orbit) => boxAround(sky.place(orbit), SIZE.own * sky.scale));
    return SIDES.some((side) => {
      const box = boxOn(side, at, words, px, sky);
      return sky.isClear(box) && !others.some((other) => touch(box, other));
    });
  };

  /** The newest one the visitor left always says what it is. The others take turns, unless somebody asks one. */
  const speakers = (sky: Around): ReadonlySet<Light> => {
    const home = lights.filter((light) => light.orbit !== null && !light.isLeaving && atHome(light) > WORDS.after);
    const newest = lights.filter((light) => light.isOwn && !light.isLeaving).at(-1);
    const speaking = new Set<Light>(home.filter((light) => light === newest));
    const { x, y } = pointer ?? { x: -Infinity, y: -Infinity };
    const asked = home.find((light) => {
      const at = placeOf(light, sky);
      return at !== null && Math.hypot(at.x - x, at.y - y) < ASKING;
    });
    if (asked !== undefined) return speaking.add(asked);
    const others = home.filter((light) => light !== newest);
    const turn = others[Math.floor(since / TELLING.each) % Math.max(1, others.length)];
    if (turn !== undefined && since % TELLING.each < TELLING.each - TELLING.rest) speaking.add(turn);
    return speaking;
  };

  const tell = (dt: number, sky: Around): void => {
    const speaking = speakers(sky);
    const px = pxOf(sky);
    context.font = `500 ${px.toFixed(1)}px ${options.font}`;
    const taken: Box[] = [];
    const stars = lights.flatMap((light) => {
      const at = isFlying(light) ? null : placeOf(light, sky);
      return at === null ? [] : [{ light, at, box: boxAround(at, SIZE.own * sky.scale) }];
    });
    // The newest first: it is the one somebody is looking for, so it gets to choose its side.
    for (const { light, at } of [...stars].reverse()) {
      light.box = null;
      if (light.told === 0 && !speaking.has(light)) continue;
      const boxOf = ({ side, cut }: Reading): Box => boxOn(side, at, context.measureText(wordsOf({ text: light.text, cut }, sky)).width, px, sky);
      const isClear = (reading: Reading): boolean => {
        const box = boxOf(reading);
        return sky.isClear(box) && !taken.some((other) => touch(box, other)) && !stars.some((other) => other.light !== light && touch(box, other.box));
      };
      // It only changes sides, or says more or less, while nobody is reading it.
      const readings = light.told > 0 ? [light.reading] : cutsOf(light).flatMap((cut) => SIDES.map((side) => ({ side, cut })));
      const reading = readings.find(isClear);
      const wanted = reading !== undefined && speaking.has(light) ? 1 : 0;
      light.told = options.still ? wanted : within(light.told + Math.sign(wanted - light.told) * Math.min(Math.abs(wanted - light.told), dt * WORDS.fade));
      if (reading !== undefined) light.reading = reading;
      if (light.told === 0) continue;
      light.box = boxOf(light.reading);
      taken.push(light.box);
    }
    boxes = taken;
  };

  const paintStar = ({ x, y }: Point, reach: number, turn: number, alpha: number, on = context): void => {
    if (reach < 0.2) return;
    on.save();
    on.globalAlpha = alpha;
    on.fillStyle = options.star;
    on.translate(x, y);
    on.rotate(turn);
    on.scale(reach / STAR.reach, reach / STAR.reach);
    on.fill(star);
    on.restore();
  };

  /** The dotted line that ties two lights, as far as it has got from the first one. */
  const tie = (from: Point, to: Point, share: number, scale: number): void => {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const gap = TIE.gap * scale;
    const step = TIE.step * scale;
    const radius = TIE.dot * scale;
    const dots = Math.floor((length - gap * 2) / step);
    // What is left over goes to both ends, so the line is centred between the two.
    const start = (length - dots * step) / 2;
    context.beginPath();
    for (let dot = 0; dot <= dots * share; dot += 1) {
      const along = (start + dot * step) / length;
      const x = from.x + (to.x - from.x) * along;
      const y = from.y + (to.y - from.y) * along;
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, Math.PI * 2);
    }
    context.fill();
  };

  /** Each dot of its trail goes over him or behind him by itself, or the trail would jump from one side to the other whole. */
  const fly = (light: Light, route: Route, sky: Around): void => {
    if (light.orbit === null) return;
    const home = sky.place(light.orbit);
    const sideOf = ({ isInFront }: Pass): CanvasRenderingContext2D => (isInFront ? (options.over ?? context) : context);
    for (let dot = TRAIL.dots; dot > 0; dot -= 1) {
      const then = light.age - dot * TRAIL.apart;
      if (then <= 0) continue;
      const at = alongTheWay(route, home, then, sky);
      const on = sideOf(at);
      on.globalAlpha = shown;
      on.fillStyle = options.star;
      on.beginPath();
      on.arc(at.x, at.y, TRAIL.size * sky.scale * (1 - dot / (TRAIL.dots + 1)), 0, Math.PI * 2);
      on.fill();
    }
    const t = light.age / FLIGHT_SECONDS;
    const at = alongTheWay(route, home, light.age, sky);
    const size = SIZE.leaving + (SIZE.own - SIZE.leaving) * within(t * 1.6);
    paintStar(at, size * sky.scale, (t - 1) * Math.PI * 1.5, shown, sideOf(at));
  };

  const ping = (at: Point, share: number, scale: number): void => {
    context.globalAlpha = shown * (1 - share);
    context.lineWidth = 2 * scale;
    context.beginPath();
    context.arc(at.x, at.y, (SIZE.own + PING.reach * (1 - (1 - share) ** 3)) * scale, 0, Math.PI * 2);
    context.stroke();
  };

  const write = (light: Light, sky: Around): void => {
    if (light.box === null) return;
    const letters = Array.from(wordsOf({ text: light.text, cut: light.reading.cut }, sky));
    // What has just been left writes itself. The rest was already written.
    const so = light.route === null ? letters.length : Math.floor((atHome(light) - WORDS.after) / LETTER_SECONDS);
    context.globalAlpha = shown * light.here * light.told * (light.isOwn ? WORDS.own : WORDS.common);
    context.fillText(letters.slice(0, so).join(''), light.box.left, light.box.top + light.box.height / 2);
  };

  return {
    say(common, own) {
      const said = [...common.map((text) => ({ text, isOwn: false })), ...own.map((text) => ({ text, isOwn: true }))];
      const kept = lights.filter(({ isLeaving }) => !isLeaving);
      const next = said.map(({ text, isOwn }, index): Light => {
        const had = kept[index];
        if (had !== undefined && had.isOwn === isOwn) {
          had.text = text;
          return had;
        }
        const age = options.still ? Infinity : -(ARRIVAL.first + index * ARRIVAL.every);
        return { text, isOwn, orbit: null, age, route: null, start: null, landed: null, told: 0, reading: AT_FIRST, box: null, here: 1, isLeaving: false };
      });
      const gone = lights.filter((light) => !next.includes(light));
      for (const light of gone) light.isLeaving = true;
      lights = options.still ? next : [...next, ...gone];
    },
    settle(sky, places, pick, afresh) {
      const taken = new Set<Orbit>();
      const staying = lights.filter(({ isLeaving }) => !isLeaving);
      const common = staying.filter(({ isOwn }) => !isOwn).slice(0, Math.max(0, places.length - OWN_PLACES));
      // Where there is not a place for each, the newest ones get it: the last thing they left is what they look for.
      const own = staying.filter(({ isOwn }) => isOwn).slice(-Math.max(0, places.length - common.length));
      const seated = [...common, ...own];
      for (const light of staying) {
        // One on its way keeps its place however many come after it, or it would vanish in mid-air.
        if (!afresh && (seated.includes(light) || isFlying(light))) continue;
        light.orbit = null;
        // What it says starts again from the new place. Left as it was, it would stay written in the old one.
        light.told = 0;
        light.box = null;
      }
      for (const { orbit } of staying) if (orbit !== null) taken.add(orbit);
      // The ones already there have moved on with the galaxy, so whoever comes next goes that much further. The first of them
      // is the one to ask: it never changes its number.
      const lead = seated.findIndex(({ orbit }) => orbit !== null);
      const leading = seated[lead]?.orbit ?? null;
      const drift = leading === null ? 0 : polarOf(sky.place(leading), sky.room).angle - (places[lead]?.angle ?? 0);
      seated.forEach((light, index) => {
        const goes = places[index];
        if (light.orbit !== null || goes === undefined) return;
        const next = pointOf({ angle: goes.angle + drift, reach: goes.reach }, sky.room);
        // Behind him or under the form nobody would see it arrive. Then any place in sight will do, better if it can be read there.
        const inSight = [next, ...places.map((place) => pointOf(place, sky.room))].filter((at) => isInSight(at, taken, sky));
        const found = cutsOf(light)
          .flatMap((cut) => inSight.map((at) => ({ cut, at })))
          .find(({ cut, at }) => canBeRead(light.text, cut, at, taken, sky));
        light.orbit = pick(found?.at ?? inSight[0] ?? next, taken);
        if (light.orbit !== null) taken.add(light.orbit);
      });
    },
    open(next) {
      if (next && !isOpen) {
        since = 0;
        lights = lights.filter(({ isLeaving }) => !isLeaving);
        lights.forEach((light, index) => {
          light.age = options.still ? Infinity : -(ARRIVAL.first + index * ARRIVAL.every);
          light.route = null;
          light.told = 0;
          light.orbit = null;
        });
      }
      // Whoever leaves with a star in the air is not there to see it land, and he stops following it.
      if (!next) for (const light of lights) light.landed = null;
      isOpen = next;
      if (options.still) shown = next ? 1 : 0;
    },
    receive(text, start, landed) {
      const route = routeOf(start());
      const light: Light = { text, isOwn: true, orbit: null, age: options.still ? Infinity : 0, route, start, landed: options.still ? null : landed, told: 0, reading: AT_FIRST, box: null, here: 1, isLeaving: false };
      lights = [...lights.filter(({ isLeaving }) => !isLeaving), light, ...lights.filter(({ isLeaving }) => isLeaving)];
      if (options.still) landed(route.from);
    },
    isUp: () => shown > 0,
    traveller: () => travelling,
    isRoundHim: () => shown > 0 && lights.some(({ route, age, isLeaving }) => route !== null && !isLeaving && age < GOES_UP.at + GOES_UP.blends + TRAIL.dots * TRAIL.apart),
    pointAt(point) {
      pointer = point;
    },
    step(dt, sky) {
      shown = options.still ? shown : within(shown + (isOpen ? dt : -dt * 2) * 2);
      if (isOpen) {
        since += dt;
        for (const light of lights) {
          light.age += dt;
          if (light.start !== null && isFlying(light)) light.route = routeOf(light.start());
        }
      }
      for (const light of lights) if (light.isLeaving) light.here -= dt / LEAVING_SECONDS;
      lights = lights.filter(({ here }) => here > 0);
      travelling = null;
      for (const light of lights) {
        if (light.landed === null) continue;
        if (isFlying(light)) {
          travelling = placeOf(light, sky);
          continue;
        }
        const { landed, route } = light;
        light.landed = null;
        landed(placeOf(light, sky) ?? route?.from ?? sky.room);
      }
      if (shown > 0) tell(dt, sky);
      else boxes = [];
    },
    draw(sky) {
      if (shown <= 0) return;
      const { scale } = sky;
      context.fillStyle = options.star;
      context.strokeStyle = options.star;
      const staying = lights.filter((light) => light.orbit !== null && !light.isLeaving);
      staying.forEach((light, index) => {
        const before = staying[index - 1];
        const share = within((atHome(light) - TIE.after) / TIE.seconds);
        const from = before === undefined ? null : placeOf(before, sky);
        const to = placeOf(light, sky);
        if (before === undefined || from === null || to === null || share === 0 || isFlying(before) || crosses(from, to, sky.question)) return;
        context.globalAlpha = shown * TIE.ink;
        tie(from, to, share, scale);
      });
      lights.forEach((light, index) => {
        const at = placeOf(light, sky);
        if (at === null) return;
        if (light.route !== null && isFlying(light)) {
          fly(light, light.route, sky);
          return;
        }
        const home = atHome(light);
        const grown = light.route === null ? pop(home / ARRIVAL.grows) : 1;
        const breath = options.still ? 1 : 1 + Math.sin(since * 1.7 + index) * 0.09;
        paintStar(at, (light.isOwn ? SIZE.own : SIZE.common) * scale * grown * breath * light.here, 0, shown);
        if (light.route !== null && home < PING.seconds) ping(at, home / PING.seconds, scale);
      });
      context.font = `500 ${pxOf(sky).toFixed(1)}px ${options.font}`;
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      for (const light of lights) {
        context.fillStyle = light.isOwn ? options.star : options.words;
        write(light, sky);
      }
      context.globalAlpha = 1;
    },
    written: () => boxes
  };
}
