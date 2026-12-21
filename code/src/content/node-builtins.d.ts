// Only the tests in this folder touch Node, and only for these. Installing @types/node instead would retype
// setTimeout for every browser module, whose timers are numbers.
declare module 'node:fs' {
  export function readFileSync(path: URL): Uint8Array;
  export function readFileSync(path: URL, encoding: 'utf8'): string;
  export function existsSync(path: URL): boolean;
  export function readdirSync(path: URL): string[];
}

declare module 'node:zlib' {
  export function brotliDecompressSync(data: Uint8Array): Uint8Array;
}
