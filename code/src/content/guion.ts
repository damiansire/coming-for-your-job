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

/** What the stars act out while he says a phrase. The scenes themselves are in scripts/galaxy/theatre. */
const PICTURES: Readonly<Record<Picture, Words>> = {
  sleeping: { en: 'Him in bed, awake: a light goes from his phone up to the sky', es: 'Él en la cama, despierto: del teléfono sale una luz hacia el cielo' },
  tugging: { en: 'A hand of stars pulls at his laptop, and he does not let go', es: 'Una mano de estrellas le tira de la laptop, y él no la suelta' },
  programmer: { en: 'Him, between two braces', es: 'Él, entre dos llaves de código' },
  replaced: { en: 'The hand of stars types on his laptop, while he looks on', es: 'La mano de estrellas tipea en su laptop, mientras él mira' },
  typing: { en: 'He types and the code goes up, until his hands stop', es: 'Él tipea y el código sube, hasta que se le quedan quietas las manos' },
  asking: { en: 'His hand and the hand of stars, almost touching', es: 'Su mano y la mano de estrellas, a punto de tocarse' },
  talking: { en: 'He puts his hand on a glass, and whoever is on the other side has his shape', es: 'Él apoya la mano en un vidrio, y el que está del otro lado tiene su forma' },
  fitting: { en: 'A figure in the sky with one star missing: he has it', es: 'Una figura en el cielo a la que le falta una estrella: la tiene él' },
  crowd: { en: 'Four people shouting over him, and he covers his ears', es: 'Cuatro que se gritan por arriba de él, y él se tapa los oídos' },
  vanishing: { en: 'The hand of stars goes with the wind while he holds it', es: 'La mano de estrellas se va con el viento mientras él la agarra' },
  dismissed: { en: 'He leaves with his things in a box, and the lamp on his desk goes out', es: 'Él se va con sus cosas en una caja, y se apaga la lámpara de su escritorio' },
  stamping: { en: 'A pile to stamp that only grows, and a clock that runs', es: 'Una pila para sellar que no para de crecer, y un reloj que corre' },
  eating: { en: 'Everybody around the table, and he serves from the pot', es: 'Todos alrededor de la mesa, y él sirve de la olla' },
  couple: { en: 'Two foreheads together', es: 'Dos que juntan la frente' },
  family: { en: 'He walks with his kids: they grow with every step, and his hair goes white', es: 'Él camina con sus hijos: crecen a cada paso, y a él se le pone blanco el pelo' },
  picnic: { en: 'Under a tree, he makes his son fly', es: 'Bajo un árbol, hace volar a su hijo' },
  making: { en: 'He draws a boat in the air, and it sails', es: 'Él dibuja un barco en el aire, y el barco navega' },
  proud: { en: 'What he makes piles up under his feet, and he jumps on top', es: 'Lo que hace se apila bajo sus pies, y él salta arriba' },
  animating: { en: 'The ball he drew jumps out of the paper', es: 'La pelota que dibujó salta de la hoja' },
  merging: { en: 'He pushes a light along a branch, and it rolls down into the main line', es: 'Él empuja una luz por una rama, y la luz baja rodando hasta la línea principal' },
  naming: { en: 'Two hours over the name of a variable', es: 'Dos horas pensando el nombre de una variable' },
  voicing: { en: 'The lines of a text go on as strings, and he plays them', es: 'Los renglones de un texto siguen como cuerdas, y él las toca' },
  polished: { en: 'He breathes on a grey stone and wipes it until it shines', es: 'Él le echa el aliento a una piedra gris y la frota hasta que brilla' },
  details: { en: 'A tiny lighthouse, and he puts in the light it was missing with tweezers', es: 'Un faro chiquito, y él le pone con una pinza la luz que le faltaba' },
  raining: { en: 'One cloud raining on everybody', es: 'Una nube que llueve sobre todos' },
  offering: { en: 'He offers a mate, and the hand of stars almost takes it', es: 'Él ofrece un mate, y la mano de estrellas casi lo agarra' },
  choosing: { en: 'Him from behind, looking at four roads that light up one by one', es: 'Él de espaldas, mirando cuatro caminos que se encienden de a uno' },
  opened: { en: 'What he wrote goes off the paper, letter by letter, to the hand of stars', es: 'Lo que escribió se le va de la hoja, letra por letra, a la mano de estrellas' },
  weighing: { en: 'He is the balance, and both sides weigh the same', es: 'Él es la balanza, y los dos lados pesan lo mismo' },
  wobbling: { en: 'He gets going on a bike that wobbles, until it does not', es: 'Él arranca en una bici que se tambalea, hasta que deja de tambalearse' },
  studio: { en: 'A voice actor: the red light goes out, and he hangs up his headphones', es: 'Un actor de voz: se apaga la luz roja, y él cuelga los auriculares' },
  running: { en: 'Him in a wheel that goes twice as fast, after the same coin', es: 'Él en una rueda que va el doble de rápido, atrás de la misma moneda' },
  turning: { en: 'A friend with a hand on his shoulder, and then only the screen', es: 'Un compañero con la mano en su hombro, y después sólo la pantalla' },
  thinking: { en: 'He types, and a light for every key ends up being a constellation', es: 'Él tipea, y una luz por cada tecla termina siendo una constelación' },
  sharing: { en: 'He holds the lighthouse, and the hand of stars holds the threads that come out of it', es: 'Él sostiene el faro, y la mano de estrellas sostiene los hilos que salen de él' },
  signing: { en: 'His hand signs the paper', es: 'Su mano firma la hoja' },
  climbing: { en: 'Somebody young jumps, and does not reach a ladder that has lost its first rungs', es: 'Alguien joven salta, y no llega a una escalera que perdió los primeros escalones' },
  leaving: { en: 'Somebody old offers a flame, and there is nobody left to take it', es: 'Alguien viejo ofrece una llama, y no queda nadie que la agarre' },
  unseen: { en: 'A huge armchair turns around, and whoever sits in it is tiny', es: 'Un sillón enorme se da vuelta, y el que está sentado es chiquito' },
  editing: { en: 'He gets his shoulder under the curve of his numbers and lifts it', es: 'Él se mete abajo de la curva de sus números y la levanta' },
  taking: { en: 'Two pulling on a drawing, and now the one who takes it is him', es: 'Dos tirando de un dibujo, y ahora el que se lo queda es él' },
  pressing: { en: 'He presses a button, and a star comes out all made', es: 'Él aprieta un botón, y sale una estrella ya hecha' },
  unbraced: { en: 'He pushes the two braces until they fall and turn into stars, and stretches', es: 'Él empuja las dos llaves hasta que se caen y se vuelven estrellas, y se estira' },
  awake: { en: 'He opens the curtains, and it is dawn', es: 'Él abre las cortinas, y amanece' }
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
