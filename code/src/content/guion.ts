// The talk as a script anyone can read and propose changes to without touching code: guion.es.md and guion.en.md at
// the root of the repository. Built from TALK, so the script and the page can never say different things.
// guion.test.ts fails when the files are out of date; `npm run guion` writes them again.

import { COVER, TALK, type Lang, type Picture, type Sky, type Speaker } from './galaxy-talk';

type Words = Readonly<Record<Lang, string>>;

const SPEAKERS: Readonly<Record<Speaker, Words>> = {
  him: { en: 'Him', es: 'Él' },
  galaxy: { en: 'The galaxy', es: 'La galaxia' },
  actor: { en: 'The voice actor (written, with no sound)', es: 'El actor de voz (escrito, sin sonido)' }
};

/** What the sky is doing when no drawing is on it. */
const SKIES: Readonly<Record<Sky, Words>> = {
  galaxy: { en: 'The whole spiral', es: 'La espiral entera' },
  words: { en: 'The camera goes in until every light can be read', es: 'La cámara entra hasta que se puede leer cada luz' },
  mine: { en: 'The light he wrote', es: 'La luz que escribió él' },
  face: { en: 'The stars become his face, looking back', es: 'Las estrellas forman la cara de él, mirándolo' },
  fear: { en: 'The spiral, its lights turning red', es: 'La espiral, con sus luces poniéndose rojas' },
  bitter: { en: 'The same face, one sip later', es: 'La misma cara, un sorbo después' },
  smile: { en: 'The face, won over', es: 'La cara, conquistada' },
  question: { en: 'The stars ask "And you?", and it ends', es: 'Las estrellas preguntan «¿Y vos?», y termina' }
};

/** What the stars act out while somebody talks. The scenes themselves are in scripts/galaxy/theatre. */
const PICTURES: Readonly<Record<Picture, Words>> = {
  unsent: { en: 'His phone, with a message written and not sent', es: 'Su teléfono, con un mensaje escrito y sin mandar' },
  sleeping: { en: 'Him in bed, awake: a light goes from his phone up to the sky', es: 'Él en la cama, despierto: del teléfono sale una luz hacia el cielo' },
  tugging: { en: 'A hand of stars pulls at his laptop, and he does not let go', es: 'Una mano de estrellas le tira de la laptop, y él no la suelta' },
  programmer: { en: 'Him, between two braces', es: 'Él, entre dos llaves de código' },
  launching: { en: 'His mom at the kitchen table: she types, and the whole neighbourhood comes up out of her screen, with the orders going from house to house by themselves. She throws her arms up', es: 'Su mamá en la mesa de la cocina: escribe, y de la pantalla le sale el barrio entero, con los pedidos yendo solos de casa en casa. Ella levanta los brazos' },
  unrung: { en: 'He looks at his phone, and there is nothing on it. He turns it over, in case it was on the other side', es: 'Él mira su teléfono, y no hay nada. Lo da vuelta, por si estaba del otro lado' },
  shushing: { en: 'Another day: she calls him to show him, and he keeps typing with the phone on his shoulder and a finger up, not now. She goes out', es: 'Otro día: ella lo llama para mostrárselo, y él sigue tipeando con el teléfono en el hombro y un dedo en alto, ahora no. Ella se apaga' },
  replaced: { en: 'The hand of stars types on his laptop, while he looks on', es: 'La mano de estrellas tipea en su laptop, mientras él mira' },
  typing: { en: 'He types and the code goes up, until his hands stop', es: 'Él tipea y el código sube, hasta que se le quedan quietas las manos' },
  asking: { en: 'His hand and the hand of stars, almost touching', es: 'Su mano y la mano de estrellas, a punto de tocarse' },
  talking: { en: 'He puts his hand on a glass, and whoever is on the other side has his shape', es: 'Él apoya la mano en un vidrio, y el que está del otro lado tiene su forma' },
  crowd: { en: 'Four people shouting over him, and he covers his ears', es: 'Cuatro que se gritan por arriba de él, y él se tapa los oídos' },
  vanishing: { en: 'The hand of stars goes with the wind while he holds it', es: 'La mano de estrellas se va con el viento mientras él la agarra' },
  dismissed: { en: 'He leaves with his things in a box, and the lamp on his desk goes out', es: 'Él se va con sus cosas en una caja, y se apaga la lámpara de su escritorio' },
  stamping: { en: 'A pile to stamp that only grows, and a clock that runs', es: 'Una pila para sellar que no para de crecer, y un reloj que corre' },
  riding: { en: 'His mom goes over the waves on a board, shouting with joy', es: 'Su mamá va sobre las olas en una tabla, gritando de alegría' },
  eating: { en: 'Everybody around the table, his mom too, and he serves from the pot', es: 'Todos alrededor de la mesa, su mamá también, y él sirve de la olla' },
  couple: { en: 'Two foreheads together', es: 'Dos que juntan la frente' },
  family: { en: 'He walks with his kids: they grow with every step, and his hair goes white', es: 'Él camina con sus hijos: crecen a cada paso, y a él se le pone blanco el pelo' },
  picnic: { en: 'Under a tree, he makes his son fly', es: 'Bajo un árbol, hace volar a su hijo' },
  making: { en: 'He draws a boat in the air, and it sails', es: 'Dibuja un barco en el aire, y el barco navega' },
  proud: { en: 'What he makes piles up under his feet, and he jumps on top', es: 'Lo que hace se apila bajo sus pies, y él salta arriba' },
  naming: { en: 'Two hours over the name of a variable', es: 'Dos horas pensando el nombre de una variable' },
  hurrying: { en: 'His PM over his shoulder, phone at the ear, asking', es: 'Su PM por encima del hombro de él, con el teléfono en la oreja, preguntando' },
  juggling: { en: 'He juggles the ball he drew, a piece of film and a megaphone', es: 'Él hace malabares con la pelota que dibujó, un pedazo de película y un megáfono' },
  voicing: { en: 'The lines of a text go on as strings, and he plays them', es: 'Los renglones de un texto siguen como cuerdas, y él las toca' },
  polished: { en: 'He breathes on a grey stone and wipes it until it shines', es: 'Él le echa el aliento a una piedra gris y la frota hasta que brilla' },
  details: { en: 'He puts the light in a tiny lighthouse with tweezers, next to the ones he never finished', es: 'Él le pone con una pinza la luz a un faro chiquito, al lado de los que nunca terminó' },
  opened: { en: 'What he wrote goes off the paper, letter by letter, to the hand of stars', es: 'Lo que escribió se le va de la hoja, letra por letra, a la mano de estrellas' },
  weighing: { en: 'He is the balance, and both sides weigh the same', es: 'Él es la balanza, y los dos lados pesan lo mismo' },
  studio: { en: 'A voice actor: the red light goes out, and he hangs up his headphones', es: 'Un actor de voz: se apaga la luz roja, y él cuelga los auriculares' },
  mouthing: { en: 'The voice actor at the microphone: he moves his mouth and nothing sounds', es: 'El actor de voz frente al micrófono: mueve la boca y no suena nada' },
  running: { en: 'Him in a wheel that goes twice as fast, after the same coin', es: 'Él en una rueda que va el doble de rápido, atrás de la misma moneda' },
  turning: { en: 'A friend with a hand on his shoulder, and then only the screen', es: 'Un compañero con la mano en su hombro, y después sólo la pantalla' },
  thinking: { en: 'He types, and a light for every key ends up being a constellation', es: 'Él tipea, y una luz por cada tecla termina siendo una constelación' },
  sharing: { en: 'He holds the lighthouse, and the hand of stars holds the threads that come out of it', es: 'Él sostiene el faro, y la mano de estrellas sostiene los hilos que salen de él' },
  signing: { en: 'His hand signs the paper', es: 'Su mano firma la hoja' },
  unread: { en: 'What he signed unrolls down to the floor and rolls away, and he laughs and looks somewhere else. One of its lines is blinking red', es: 'Lo que firmó se desenrolla hasta el piso y se va rodando, y él se ríe y mira para otro lado. Un renglón titila en rojo' },
  taking: { en: 'A hand of stars takes her drawing from the animator, and it comes out of his own sleeve', es: 'Una mano de estrellas le saca el dibujo a la que anima, y sale de la manga de él' },
  pressing: { en: 'He presses a button, and a star comes out all made', es: 'Él aprieta un botón, y sale una estrella ya hecha' },
  yawning: { en: 'Frame after frame goes by, and he yawns', es: 'Pasa un cuadro tras otro, y él bosteza' },
  keeping: { en: 'All the sheets fall, and he only looks at the finished one', es: 'Se caen todas las hojas, y él sólo mira la terminada' },
  laughing: { en: 'Him and a coworker laughing at a line of code, and then the animator and a friend laughing the same way at a ball', es: 'Él y un compañero se ríen de una línea de código, y después la que anima y una amiga se ríen igual de una pelota' },
  mending: { en: 'The friend is gone. The hand of stars leaves her one sheet after another with the ball floating over the floor, and she rubs it out and puts it down. The rubber of her pencil is worn down to the tin', es: 'La amiga ya no está. La mano de estrellas le deja una hoja tras otra con la pelota flotando sobre el piso, y ella la borra y la apoya. La goma del lápiz está gastada hasta la lata' },
  insisting: { en: 'He says it to the sky, his hands on his hips. Behind him she hears it and looks up at him, and by the time he starts to turn around she is back at it', es: 'Él se lo dice al cielo, con las manos en la cintura. Atrás, ella lo oye y levanta la vista, y cuando él empieza a girar ella ya volvió a lo suyo' },
  patting: { en: 'He pats the animator on the back of her chair, points at the sheet and looks at his watch', es: 'Él le da unas palmadas en la silla a la que anima, le señala la hoja y mira su reloj' },
  rationing: { en: 'He gives the hand of stars one star, and takes back the second one', es: 'Él le da una estrella a la mano de estrellas, y se guarda la segunda' },
  waiting: { en: 'The hand of stars draws frame by frame, he drums his fingers, and his chair keeps growing', es: 'La mano de estrellas dibuja cuadro por cuadro, él tamborilea los dedos, y su silla no para de crecer' },
  throned: { en: 'A huge armchair from behind. It turns around, it is him, and the whole sky changes colour', es: 'Un sillón enorme, de espaldas. Se da vuelta, es él, y todo el cielo cambia de color' },
  dangling: { en: 'In the armchair, his feet swing and do not reach the floor', es: 'En el sillón, sus pies se balancean y no llegan al piso' },
  speechless: { en: 'In the armchair he puffs his chest out like the first time she asked, opens his mouth, and nothing comes out', es: 'En el sillón infla el pecho como la primera vez que ella le preguntó, abre la boca, y no le sale nada' },
  climbing: { en: 'From his armchair he looks down: somebody young jumps, and does not reach a ladder that has lost its first rungs', es: 'Desde el sillón mira para abajo: alguien joven salta, y no llega a una escalera que perdió los primeros escalones' },
  teaching: { en: 'Somebody old offers a flame to somebody young, and turns into stars. The flame ends up over his hand', es: 'Alguien viejo le ofrece una llama a alguien joven, y se hace estrellas. La llama queda sobre la mano de él' },
  halfway: { en: 'The tiny lighthouse again: its light is still in the tweezers, and a spider has made its web there', es: 'El faro chiquito otra vez: la luz sigue en la pinza, y una araña ya hizo ahí su tela' },
  noticed: { en: 'One unfinished lighthouse after another falls on his table, until they cover him', es: 'Le caen en la mesa más y más faros sin terminar, hasta que lo tapan' },
  unseen: { en: 'He looks up at an even bigger armchair with its back to him, and it never turns around', es: 'Él mira para arriba un sillón todavía más grande, de espaldas, que nunca se da vuelta' },
  blaming: { en: 'A row of people, each pointing at the next one, and the last one points back', es: 'Una fila de gente, cada uno señalando al de al lado, y el último señala para atrás' },
  leaning: { en: 'The hand on his shoulder comes back for a second, and he leans his head on it. Then he is leaning on nothing', es: 'La mano en el hombro vuelve un segundo, y él apoya la cabeza. Después la apoya en nada' },
  offering: { en: 'He turns to the empty chair and offers a mate, and the hand of stars comes up, open', es: 'Él se da vuelta hacia la silla vacía y ofrece un mate, y la mano de estrellas sube, abierta' },
  reaching: { en: 'The mate goes through her stars and falls, and he catches it and holds it for her', es: 'El mate le atraviesa las estrellas y se cae, y él lo agarra y se lo sostiene' },
  returning: { en: 'The hand of stars gives the mate back', es: 'La mano de estrellas le devuelve el mate' },
  correcting: { en: 'He says no with his finger, the thermos ready', es: 'Él dice que no con el dedo, con el termo listo' },
  refilling: { en: 'The hand of stars brings the mate nearer, and he pours again', es: 'La mano de estrellas le acerca el mate, y él vuelve a cebar' },
  texting: { en: 'The bed from the first line. This time the light goes to another window, and she is the one who answers', es: 'La cama de la primera línea. Esta vez la luz va hacia otra ventana, y la que contesta es ella' },
  shielding: { en: 'He covers his phone with his hand', es: 'Él tapa el teléfono con la mano' },
  bouncing: { en: 'The ball he asked for bounces out of his laptop, and he does not look', es: 'La pelota que pidió sale picando de su laptop, y él no la mira' },
  closing: { en: 'He shuts the laptop and every star goes out. Only a window is left, with somebody writing in it', es: 'Él cierra la laptop y se apagan todas las estrellas. Queda una sola ventana, con alguien escribiendo' }
};

const COPY: Readonly<Record<Lang, { readonly title: string; readonly intro: string; readonly head: readonly string[]; readonly red: (percent: number) => string;
  /** What a line has that is said over the picture before it. */
  readonly stays: string;
  /** Who says a line that nobody says. */
  readonly unspoken: string; readonly rest: (seconds: number) => string; readonly key: (ask: string, answer: string) => string }>> = {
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
    red: (percent) => `${percent}% red`,
    stays: 'The drawing from the line before stays',
    unspoken: 'Nobody (only for screen readers)',
    rest: (seconds) => `Then, ${seconds.toLocaleString('en')} ${seconds === 1 ? 'second' : 'seconds'} of silence`,
    key: (ask, answer) => `Meanwhile the "Next" key says "${ask}", and it answers "${answer}" to whoever touches it`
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
    red: (percent) => `Roja al ${percent}%`,
    stays: 'Sigue el dibujo de la línea anterior',
    unspoken: 'Nadie (solo para lectores de pantalla)',
    rest: (seconds) => `Después, ${seconds.toLocaleString('es')} ${seconds === 1 ? 'segundo' : 'segundos'} de silencio`,
    key: (ask, answer) => `Mientras tanto la tecla «Siguiente» dice «${ask}», y le contesta «${answer}» a quien la toque`
  }
};

/** Less than this is a breath, not a silence. */
const LEAST_REST_MS = 500;

const row = (cells: readonly string[]): string => `| ${cells.join(' | ')} |`;

/** The script in one language, as the file at the root holds it. */
export function guion(lang: Lang): string {
  const copy = COPY[lang];
  const lines = TALK.map((beat, index) => {
    const pictures = (beat.phrases ?? []).flatMap(({ picture }) => (picture === null ? [] : [PICTURES[picture][lang]]));
    const drawn = beat.over !== null ? copy.stays : pictures.length > 0 ? pictures.join(' · ') : SKIES[beat.sky][lang];
    const red = beat.fear > 0 ? `${copy.red(Math.round(beat.fear * 100))}. ` : '';
    // Only the silences that are part of what happens. The time there is to think after a question is not told line by line.
    const seconds = (beat.rest + beat.air) / 1000;
    const rest = beat.rest >= LEAST_REST_MS ? `. ${copy.rest(seconds)}` : '';
    const key = beat.waiting === null ? '' : `. ${copy.key(beat.waiting.ask[lang], beat.waiting.answer[lang])}`;
    return row([String(index + 1), beat.isUnspoken ? copy.unspoken : SPEAKERS[beat.who][lang], red + drawn + rest + key, beat.say[lang]]);
  });
  // What there is before anybody says anything.
  const cover = row(['0', '', PICTURES[COVER][lang], '']);
  return [copy.title, '', copy.intro, '', row(copy.head), row(copy.head.map(() => '---')), cover, ...lines, ''].join('\n');
}
