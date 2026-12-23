// Who is in front of whom. On every frame each part is laid on a coarse grid nobody sees, from the back to the front, and
// then every star asks it whether there is something in front of it.

export interface Room {
  /** What it covers, in scene units, and how many cells each of them takes. */
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly scale: number;
}

/** Where a shape that was read once has something, and how far from it the rest of its places are. */
export interface Stencil {
  readonly across: number;
  readonly down: number;
  /** 0 where there is nothing. */
  readonly top: Uint8Array;
  /** In its own units. */
  readonly deep: Float32Array;
}

/** From the cells of a stencil to the scene, as the six numbers of a matrix. */
export interface Placing {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly e: number;
  readonly f: number;
}

export interface Plate {
  /** Nothing is in front of anything. */
  clear(): void;
  /** Four corners in scene units, one after another around it. Whatever comes later goes over it. */
  quad(mark: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): void;
  /** A shape, and what is up to this far around it, in its own units. */
  stamp(mark: number, shape: Stencil, placing: Placing, around: number): void;
  /** How much of a place is under something that came after this mark, 0 to 1. */
  over(mark: number, x: number, y: number): number;
}

/** What is under the cell itself, and under each of the four around it. */
const HERE = 2 / 6;
const BESIDE = 1 / 6;

export function createPlate({ left, top, width, height, scale }: Room): Plate {
  const columns = Math.ceil(width * scale);
  const rows = Math.ceil(height * scale);
  const cells = new Uint8Array(columns * rows);
  const xs = new Float64Array(4);
  const ys = new Float64Array(4);

  /** Every cell whose middle is between two places of a row. */
  const fill = (mark: number, row: number, from: number, to: number): void => {
    const first = row * columns;
    const last = first + Math.min(columns - 1, Math.floor(to - 0.5));
    for (let cell = first + Math.max(0, Math.ceil(from - 0.5)); cell <= last; cell += 1) cells[cell] = mark;
  };

  return {
    clear: () => {
      cells.fill(0);
    },
    quad(mark, ax, ay, bx, by, cx, cy, dx, dy) {
      xs[0] = (ax - left) * scale;
      xs[1] = (bx - left) * scale;
      xs[2] = (cx - left) * scale;
      xs[3] = (dx - left) * scale;
      ys[0] = (ay - top) * scale;
      ys[1] = (by - top) * scale;
      ys[2] = (cy - top) * scale;
      ys[3] = (dy - top) * scale;
      const last = Math.min(rows - 1, Math.floor(Math.max(ys[0], ys[1], ys[2], ys[3]) - 0.5));
      for (let row = Math.max(0, Math.ceil(Math.min(ys[0], ys[1], ys[2], ys[3]) - 0.5)); row <= last; row += 1) {
        const y = row + 0.5;
        let from = Infinity;
        let to = -Infinity;
        for (let corner = 0; corner < 4; corner += 1) {
          const next = (corner + 1) & 3;
          const here = ys[corner] ?? 0;
          const there = ys[next] ?? 0;
          if (here <= y === there <= y) continue;
          const start = xs[corner] ?? 0;
          const x = start + ((y - here) / (there - here)) * ((xs[next] ?? 0) - start);
          if (x < from) from = x;
          if (x > to) to = x;
        }
        if (to >= from) fill(mark, row, from, to);
      }
    },
    stamp(mark, { across, down, top: shape, deep }, { a, b, c, d, e, f }, around) {
      const whole = a * d - b * c;
      if (Math.abs(whole) < 1e-9) return;
      // Where its corners are says which cells to ask. Then every cell goes back to its place in the shape.
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (let corner = 0; corner < 4; corner += 1) {
        const u = corner % 2 === 0 ? 0 : across;
        const v = corner < 2 ? 0 : down;
        const x = (a * u + c * v + e - left) * scale;
        const y = (b * u + d * v + f - top) * scale;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      const stepU = d / whole / scale;
      const stepV = -b / whole / scale;
      const first = Math.max(0, Math.floor(x0));
      const last = Math.min(columns - 1, Math.ceil(x1));
      for (let row = Math.max(0, Math.floor(y0)); row <= Math.min(rows - 1, Math.ceil(y1)); row += 1) {
        const x = (first + 0.5) / scale + left - e;
        const y = (row + 0.5) / scale + top - f;
        let u = (d * x - c * y) / whole;
        let v = (a * y - b * x) / whole;
        for (let cell = row * columns + first; cell <= row * columns + last; cell += 1, u += stepU, v += stepV) {
          if (u < 0 || v < 0 || u >= across || v >= down) continue;
          const at = Math.floor(v) * across + Math.floor(u);
          if (shape[at] !== 0 || (deep[at] ?? Infinity) <= around) cells[cell] = mark;
        }
      }
    },
    over(mark, x, y) {
      const column = Math.floor((x - left) * scale);
      const row = Math.floor((y - top) * scale);
      if (column < 1 || row < 1 || column >= columns - 1 || row >= rows - 1) return 0;
      const at = row * columns + column;
      return (
        ((cells[at] ?? 0) > mark ? HERE : 0) +
        ((cells[at - 1] ?? 0) > mark ? BESIDE : 0) +
        ((cells[at + 1] ?? 0) > mark ? BESIDE : 0) +
        ((cells[at - columns] ?? 0) > mark ? BESIDE : 0) +
        ((cells[at + columns] ?? 0) > mark ? BESIDE : 0)
      );
    }
  };
}
