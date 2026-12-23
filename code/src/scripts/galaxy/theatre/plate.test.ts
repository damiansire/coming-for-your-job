import { expect, it } from 'vitest';
import { createPlate } from './plate';

const ROOM = { left: -20, top: -10, width: 200, height: 120, scale: 1 } as const;

it('says what is under what came later, and nothing else', () => {
  const plate = createPlate(ROOM);
  plate.quad(2, 40, 20, 80, 20, 80, 60, 40, 60);
  expect(plate.over(1, 60, 40)).toBeCloseTo(1);
  // It is not under itself, nor under what it is in front of.
  expect(plate.over(2, 60, 40)).toBe(0);
  expect(plate.over(3, 60, 40)).toBe(0);
  expect(plate.over(1, 100, 40)).toBe(0);
  // Half of what is around the edge is covered, so nothing goes out all at once.
  expect(plate.over(1, 40.5, 40)).toBeGreaterThan(0.5);
  expect(plate.over(1, 39.5, 40)).toBeLessThan(0.5);
});

it('covers a shape that leans, whichever way its corners go around', () => {
  const oneWay = [[60, 10], [90, 40], [60, 70], [30, 40]] as const;
  for (const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] of [oneWay, [oneWay[3], oneWay[2], oneWay[1], oneWay[0]]] as const) {
    const plate = createPlate(ROOM);
    plate.quad(1, ax, ay, bx, by, cx, cy, dx, dy);
    expect(plate.over(0, 60, 40)).toBeCloseTo(1);
    expect(plate.over(0, 34, 16)).toBe(0);
    expect(plate.over(0, 86, 64)).toBe(0);
  }
});

it('puts down a shape that was read once, moved, turned and with some air around it', () => {
  // A square of 10 by 10 in the middle of 20 by 20 cells.
  const across = 20;
  const inside = (cell: number): boolean => cell % across >= 5 && cell % across < 15 && Math.floor(cell / across) >= 5 && Math.floor(cell / across) < 15;
  const top = Uint8Array.from({ length: across * across }, (_, cell) => (inside(cell) ? 1 : 0));
  const deep = Float32Array.from(top, (is, cell) => (is === 1 ? 1 : Math.max(5 - (cell % across), (cell % across) - 14, 5 - Math.floor(cell / across), Math.floor(cell / across) - 14)));
  const shape = { across, down: across, top, deep };
  const plate = createPlate(ROOM);
  plate.stamp(1, shape, { a: 2, b: 0, c: 0, d: 2, e: 60, f: 30 }, 0);
  expect(plate.over(0, 80, 50)).toBeCloseTo(1);
  expect(plate.over(0, 65, 50)).toBe(0);
  plate.clear();
  plate.stamp(1, shape, { a: 0, b: 2, c: -2, d: 0, e: 100, f: 30 }, 2);
  expect(plate.over(0, 80, 50)).toBeCloseTo(1);
  expect(plate.over(0, 67.5, 50)).toBeGreaterThan(0.5);
  expect(plate.over(0, 62, 50)).toBe(0);
});

it('does not mind what is out of it', () => {
  const plate = createPlate(ROOM);
  plate.quad(1, -500, -500, 900, -500, 900, 900, -500, 900);
  expect(plate.over(0, 60, 40)).toBeCloseTo(1);
  expect(plate.over(0, 5000, 40)).toBe(0);
});
