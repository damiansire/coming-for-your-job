// Touch is physics, not choreography: a poke adds velocity, so pokes stack and nothing is ever left
// halfway. Everything here is pure except the loop's use of whatever ticker it is handed.

export interface Spring {
  x: number;
  v: number;
  t: number;
  readonly k: number;
  readonly d: number;
}

export const spring = (k = 180, d = 16, x = 0): Spring => ({ x, v: 0, t: x, k, d });

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

// A long frame must not launch him: past this the step is shortened, the motion just slows for a moment.
export const MAX_STEP_SECONDS = 0.034;
const SUBSTEPS = 2;

/** Advances springs by dt seconds with semi-implicit Euler, which stays stable at these stiffnesses. */
export function advance(springs: readonly Spring[], dt: number): void {
  const h = Math.min(dt, MAX_STEP_SECONDS) / SUBSTEPS;
  for (let n = 0; n < SUBSTEPS; n++) {
    for (const s of springs) {
      s.v += (-(s.x - s.t) * s.k - s.v * s.d) * h;
      s.x += s.v * h;
    }
  }
}

const REST_POSITION = 0.002;
const REST_VELOCITY = 0.02;

export function isSettled(springs: readonly Spring[]): boolean {
  return springs.every((s) => Math.abs(s.x - s.t) < REST_POSITION && Math.abs(s.v) < REST_VELOCITY);
}

/** Puts a spring exactly on its target, so a rig that went to sleep holds no leftover deformation. */
export function landOnTarget(springs: readonly Spring[]): void {
  for (const s of springs) {
    s.x = s.t;
    s.v = 0;
  }
}

// ---------- One ticker, asleep when nothing moves ----------

export interface Ticker {
  add(callback: (time: number, deltaMs: number) => void): unknown;
  remove(callback: (time: number, deltaMs: number) => void): unknown;
}

export interface Rig {
  /** Moves this rig one frame. Returns false once it has nothing left to do. */
  tick(dt: number, nowMs: number): boolean;
}

export interface SpringLoop {
  wake(rig: Rig): void;
  sleep(rig: Rig): void;
  isRunning(): boolean;
  awakeCount(): number;
}

export function createSpringLoop(ticker: Ticker, now: () => number): SpringLoop {
  const awake = new Set<Rig>();
  let running = false;

  const stop = (): void => {
    if (!running) return;
    running = false;
    ticker.remove(frame);
  };
  const frame = (_time: number, deltaMs: number): void => {
    const dt = deltaMs / 1000;
    const stamp = now();
    for (const rig of awake) {
      if (!rig.tick(dt, stamp)) awake.delete(rig);
    }
    if (awake.size === 0) stop();
  };

  return {
    wake(rig) {
      awake.add(rig);
      if (running) return;
      running = true;
      ticker.add(frame);
    },
    sleep(rig) {
      awake.delete(rig);
      if (awake.size === 0) stop();
    },
    isRunning: () => running,
    awakeCount: () => awake.size
  };
}
