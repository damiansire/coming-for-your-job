// Reads what a WOFF2 file really carries, so the font manifest states facts about the file and not what was asked
// of Google. Zero dependencies: only cmap, fvar and name are needed, and WOFF2 never transforms those, so one brotli
// pass over the table data gives them as they are in a plain OpenType file. The inflate is passed in to keep this
// free of Node types.

export interface FontAxis {
  readonly tag: string;
  readonly min: number;
  readonly max: number;
}

export interface FontFacts {
  /** Every character the cmap maps to a real glyph. */
  readonly chars: string;
  readonly axes: readonly FontAxis[];
  /** The name table's entries for copyright, license and license URL (ids 0, 13 and 14), where present. */
  readonly copyright: string | null;
  readonly license: string | null;
  readonly licenseUrl: string | null;
}

type Inflate = (compressed: Uint8Array) => Uint8Array;

const SIGNATURE = 0x774f4632; // 'wOF2'
const HEADER_BYTES = 48;
const ARBITRARY_TAG = 63;
// Positions in the fixed tag list of the WOFF2 spec, section 4.1.
const KNOWN_TAG = { cmap: 0, name: 5, glyf: 10, loca: 11, fvar: 47 } as const;
const NAME_COPYRIGHT = 0;
const NAME_LICENSE = 13;
const NAME_LICENSE_URL = 14;

interface TableSpan {
  readonly offset: number;
  readonly length: number;
}

function readBase128(view: DataView, start: number): { readonly value: number; readonly next: number } {
  let value = 0;
  let at = start;
  // The format caps these at five bytes. A longer run is a damaged file, not a big number.
  for (let read = 0; read < 5; read++) {
    const byte = view.getUint8(at++);
    value = value * 128 + (byte & 0x7f);
    if ((byte & 0x80) === 0) return { value, next: at };
  }
  throw new Error('WOFF2: a base-128 length runs past five bytes');
}

function locateTables(view: DataView): {
  readonly spans: ReadonlyMap<number, TableSpan>;
  readonly dataStart: number;
  readonly compressedLength: number;
} {
  const tableCount = view.getUint16(12);
  const compressedLength = view.getUint32(20);
  const spans = new Map<number, TableSpan>();
  let at = HEADER_BYTES;
  let offset = 0;
  for (let i = 0; i < tableCount; i++) {
    const flags = view.getUint8(at++);
    const tag = flags & 0x3f;
    const transform = flags >> 6;
    if (tag === ARBITRARY_TAG) at += 4;
    const original = readBase128(view, at);
    at = original.next;
    let length = original.value;
    // For glyf and loca version 0 is the transformed one, and for everything else it is the plain one.
    const isGlyphData = tag === KNOWN_TAG.glyf || tag === KNOWN_TAG.loca;
    if (isGlyphData ? transform !== 3 : transform !== 0) {
      const transformed = readBase128(view, at);
      at = transformed.next;
      length = transformed.value;
    }
    if (tag !== ARBITRARY_TAG) spans.set(tag, { offset, length });
    offset += length;
  }
  return { spans, dataStart: at, compressedLength };
}

function readCmapFormat4(table: DataView, at: number, into: Set<number>): void {
  const segments = table.getUint16(at + 6) / 2;
  const ends = at + 14;
  const starts = ends + segments * 2 + 2;
  const deltas = starts + segments * 2;
  const rangeOffsets = deltas + segments * 2;
  for (let s = 0; s < segments; s++) {
    const end = table.getUint16(ends + s * 2);
    const start = table.getUint16(starts + s * 2);
    const delta = table.getUint16(deltas + s * 2);
    const rangeOffset = table.getUint16(rangeOffsets + s * 2);
    for (let code = start; code <= end && code !== 0xffff; code++) {
      const glyph =
        rangeOffset === 0
          ? (code + delta) & 0xffff
          : table.getUint16(rangeOffsets + s * 2 + rangeOffset + (code - start) * 2);
      if (glyph !== 0) into.add(code);
    }
  }
}

function readCmapFormat12(table: DataView, at: number, into: Set<number>): void {
  const groups = table.getUint32(at + 12);
  for (let g = 0; g < groups; g++) {
    const group = at + 16 + g * 12;
    const start = table.getUint32(group);
    const end = table.getUint32(group + 4);
    const firstGlyph = table.getUint32(group + 8);
    for (let code = start; code <= end; code++) {
      if (firstGlyph + (code - start) !== 0) into.add(code);
    }
  }
}

function readCmap(table: DataView): string {
  const codes = new Set<number>();
  const records = table.getUint16(2);
  for (let r = 0; r < records; r++) {
    const subtable = table.getUint32(4 + r * 8 + 4);
    const format = table.getUint16(subtable);
    // Format 14 carries variation selectors, and the others do not appear in web fonts.
    if (format === 4) readCmapFormat4(table, subtable, codes);
    if (format === 12) readCmapFormat12(table, subtable, codes);
  }
  return Array.from(codes)
    .sort((a, b) => a - b)
    .map((code) => String.fromCodePoint(code))
    .join('');
}

function readAxes(table: DataView): readonly FontAxis[] {
  const axesStart = table.getUint16(4);
  const axisCount = table.getUint16(8);
  const axisSize = table.getUint16(10);
  const fixed = (at: number): number => table.getInt32(at) / 65536;
  const axes: FontAxis[] = [];
  for (let a = 0; a < axisCount; a++) {
    const at = axesStart + a * axisSize;
    const tag = String.fromCharCode(table.getUint8(at), table.getUint8(at + 1), table.getUint8(at + 2), table.getUint8(at + 3));
    axes.push({ tag, min: fixed(at + 4), max: fixed(at + 12) });
  }
  return axes;
}

function readName(table: DataView, wanted: number): string | null {
  const count = table.getUint16(2);
  const strings = table.getUint16(4);
  for (let n = 0; n < count; n++) {
    const record = 6 + n * 12;
    // Windows, Unicode BMP, en-US: the one every Google font has when it has names at all.
    if (table.getUint16(record) !== 3 || table.getUint16(record + 2) !== 1 || table.getUint16(record + 4) !== 0x409) continue;
    if (table.getUint16(record + 6) !== wanted) continue;
    const length = table.getUint16(record + 8);
    const start = strings + table.getUint16(record + 10);
    let text = '';
    for (let at = start; at < start + length; at += 2) text += String.fromCharCode(table.getUint16(at));
    return text;
  }
  return null;
}

export function readFontFacts(file: Uint8Array, inflate: Inflate): FontFacts {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  if (file.byteLength < HEADER_BYTES || view.getUint32(0) !== SIGNATURE) throw new Error('Not a WOFF2 file');
  const { spans, dataStart, compressedLength } = locateTables(view);
  const data = inflate(file.subarray(dataStart, dataStart + compressedLength));
  const tableView = (tag: number): DataView | null => {
    const span = spans.get(tag);
    return span === undefined ? null : new DataView(data.buffer, data.byteOffset + span.offset, span.length);
  };
  const cmap = tableView(KNOWN_TAG.cmap);
  if (cmap === null) throw new Error('WOFF2: the file has no cmap, so nothing can be said about its characters');
  const fvar = tableView(KNOWN_TAG.fvar);
  const name = tableView(KNOWN_TAG.name);
  return {
    chars: readCmap(cmap),
    axes: fvar === null ? [] : readAxes(fvar),
    copyright: name === null ? null : readName(name, NAME_COPYRIGHT),
    license: name === null ? null : readName(name, NAME_LICENSE),
    licenseUrl: name === null ? null : readName(name, NAME_LICENSE_URL)
  };
}
