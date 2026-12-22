// The talk as a script anyone can read and propose changes to without touching code: guion.es.md and guion.en.md at
// the root of the repository. Built from TALK, so the script and the page can never say different things.
// guion.test.ts fails when the files are out of date; `npm run guion` writes them again.

import { TALK, type Lang, type Picture, type Sky, type Speaker } from './galaxy-talk';

type Words = Readonly<Record<Lang, string>>;

const SPEAKERS: Readonly<Record<Speaker, Words>> = {
  him: { en: 'Him', es: 'Él' },
  galaxy: { en: 'The galaxy', es: 'La galaxia' }
};

/** What the sky is doing when no drawing is on it. */
const SKIES: Readonly<Record<Sky, Words>> = {
  galaxy: { en: 'The whole spiral', es: 'La espiral entera' },
  words: { en: 'The camera goes in until every light can be read', es: 'La cámara entra hasta que se puede leer cada luz' },
  mine: { en: 'The light he wrote', es: 'La luz que escribió él' },
  face: { en: 'The stars become his face, looking back', es: 'Las estrellas forman la cara de él, mirándolo' },
  fear: { en: 'The spiral, its lights turning red', es: 'La espiral, con sus luces poniéndose rojas' },
  few: {
    en: 'Up close you can read what people write in fear, and the few lights that are not fear',
    es: 'De cerca se lee lo que la gente escribe con miedo, y las pocas luces que no son miedo'
  },
  bitter: { en: 'The same face, one sip later', es: 'La misma cara, un sorbo después' },
  smile: { en: 'The face, won over', es: 'La cara, conquistada' },
  name: { en: 'The stars spell his name, and it ends', es: 'Las estrellas forman su nombre, y termina' }
};

/** What the stars draw while he says a phrase. The drawings themselves are in scripts/galaxy/scenes.ts. */
const PICTURES: Readonly<Record<Picture, Words>> = {
  sleeping: { en: 'The moon in a nightcap', es: 'La luna con gorro de dormir' },
  tugging: { en: 'Two pulling on a laptop: whoever pulls harder keeps it', es: 'Dos tirando de una laptop: se la queda el que tira más fuerte' },
  programmer: { en: 'Him, between two braces', es: 'Él, entre dos llaves de código' },
  replaced: { en: 'The robot typing at his desk, while he looks on', es: 'El robot tipeando en su escritorio, mientras él mira' },
  typing: { en: 'A laptop with its keys flying off', es: 'Una laptop con las teclas saliendo volando' },
  asking: { en: 'A question mark', es: 'Un signo de pregunta' },
  talking: { en: 'Two talking, and no telling yet to whom', es: 'Dos personas hablando, sin que se sepa todavía con quién' },
  fitting: { en: 'One has the piece, the other has the gap', es: 'Uno tiene la pieza y el otro el hueco' },
  crowd: { en: 'A crowd', es: 'Una multitud' },
  vanishing: { en: 'A robot going up in smoke from the feet', es: 'Un robot que se va en humo desde los pies' },
  dismissed: { en: 'The box with the plant, and who stays at the desk', es: 'La caja con la planta, y el que se queda en el escritorio' },
  stamping: { en: 'A pile to approve and a clock, where the fun was', es: 'Una pila para aprobar y un reloj, donde antes estaba lo divertido' },
  eating: { en: 'A chivito on its way to a mouth', es: 'Un chivito camino a una boca' },
  couple: { en: 'A couple with a heart', es: 'Una pareja con un corazón' },
  family: { en: 'The family with the kids', es: 'La familia con los hijos' },
  picnic: { en: 'A picnic under a tree', es: 'Un picnic bajo un árbol' },
  making: { en: 'A city still being built', es: 'Una ciudad que se sigue construyendo' },
  proud: { en: 'Things piling up on both sides', es: 'Cosas que se apilan a los dos lados' },
  animating: { en: 'A ball bouncing over the frames that make it bounce', es: 'Una pelota que rebota sobre los cuadros que la hacen rebotar' },
  merging: { en: 'A branch leaving the main line and coming back approved', es: 'Una rama que sale de la principal y vuelve aprobada' },
  naming: { en: 'Two hours over the name of a variable', es: 'Dos horas pensando el nombre de una variable' },
  voicing: { en: 'Written on the left, heard on the right', es: 'Escrito a la izquierda, sonido a la derecha' },
  polished: { en: 'A cut stone', es: 'Una piedra tallada' },
  details: { en: 'Up close, the one dot that was off', es: 'De cerca, el único punto que estaba mal' },
  raining: { en: 'One cloud raining on everybody', es: 'Una nube que llueve sobre todos' },
  offering: { en: 'He offers a mate', es: 'Él ofrece un mate' },
  choosing: { en: 'Two roads, and he points at one', es: 'Dos caminos, y él señala uno' },
  opened: { en: 'His letter, opened by somebody else', es: 'Su carta, abierta por otro' },
  weighing: { en: 'A balance', es: 'Una balanza' },
  wobbling: { en: 'A bike with no training wheels, wobbling', es: 'Una bici sin rueditas que se tambalea' },
  studio: { en: 'A microphone alone in an empty studio', es: 'Un micrófono solo en un estudio vacío' },
  running: { en: 'A treadmill that keeps speeding up', es: 'Una cinta de correr que acelera' },
  turning: { en: 'Two at their desks: one turns around to ask the other', es: 'Dos en sus escritorios: uno se da vuelta para preguntarle al otro' },
  thinking: { en: 'Fingers on the keyboard and, above them, an idea coming together letter by letter', es: 'Dedos en el teclado y, arriba, una idea que se arma letra por letra' },
  sharing: { en: 'Two hands on the same pencil', es: 'Dos manos sobre el mismo lápiz' },
  signing: { en: 'He signs under the drawing', es: 'Él firma abajo del dibujo' },
  climbing: { en: 'A ladder missing its first rungs', es: 'Una escalera a la que le faltan los primeros escalones' },
  leaving: { en: 'The same ladder: the one at the top is leaving, and nobody is coming up', es: 'La misma escalera: el de arriba se va y nadie sube' },
  unseen: { en: 'A long table and, with its back to us, the chair of whoever decides', es: 'Una mesa larga y, de espaldas, la silla del que decide' }
};

const COPY: Readonly<Record<Lang, { readonly title: string; readonly intro: string; readonly head: readonly string[]; readonly red: (percent: number) => string }>> = {
  en: {
    title: '# AI is coming for your job. Which part? The script',
    intro: [
      'The whole talk, line by line, in English. "Red" is how much of the galaxy has turned red.',
      '',
      'If you think a line is worth changing, open an issue, or edit it here and open a pull request. Damián says yes or',
      'no to the exact text and moves it into the code himself. This file is generated from',
      '`code/src/content/galaxy-talk.ts`, so a check fails on a pull request that edits it: that is expected.'
    ].join('\n'),
    head: ['#', 'Who speaks', 'What the galaxy draws', 'Line'],
    red: (percent) => `${percent}% red`
  },
  es: {
    title: '# AI is coming for your job. Which part? El guion',
    intro: [
      'La charla entera, línea por línea, en español. «Roja» es cuánto de la galaxia se puso roja.',
      '',
      'Si creés que vale la pena cambiar una línea, abrí un issue, o editala acá y abrí un pull request. Damián dice sí o',
      'no al texto exacto y lo pasa él al código. Este archivo se genera desde `code/src/content/galaxy-talk.ts`, así que',
      'un control falla en el pull request que lo edita: es lo esperado.'
    ].join('\n'),
    head: ['#', 'Quién habla', 'Qué se dibuja en la galaxia', 'Texto'],
    red: (percent) => `Roja al ${percent}%`
  }
};

const row = (cells: readonly string[]): string => `| ${cells.join(' | ')} |`;

/** The script in one language, as the file at the root holds it. */
export function guion(lang: Lang): string {
  const copy = COPY[lang];
  const lines = TALK.map((beat, index) => {
    const pictures = (beat.phrases ?? []).flatMap(({ picture }) => (picture === null ? [] : [PICTURES[picture][lang]]));
    const drawn = pictures.length > 0 ? pictures.join(' · ') : SKIES[beat.sky][lang];
    const red = beat.fear > 0 ? `${copy.red(Math.round(beat.fear * 100))}. ` : '';
    return row([String(index + 1), SPEAKERS[beat.who][lang], red + drawn, beat.say[lang]]);
  });
  return [copy.title, '', copy.intro, '', row(copy.head), row(copy.head.map(() => '---')), ...lines, ''].join('\n');
}
