// The whole conversation, in both languages. One beat is one tap: one line, said by one of the two,
// over one state of the sky. The page and its no-JavaScript transcript both read from here.

export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export type Speaker = 'him' | 'galaxy';

/**
 * What the stars are doing while a line is said.
 *   galaxy  the spiral, whole
 *   words   the camera goes in until every light can be read
 *   mine    the same place, on the one light he wrote
 *   face    the stars are him, looking back
 *   fear    the spiral again, with its lights turning red
 *   few     close enough to read the red: what people write about being afraid, and the few lights that are not fear
 *   bitter  the same face, one sip later
 *   smile   the same face, won over
 *   name    the stars set his name, and the talk is over
 */
export type Sky = 'galaxy' | 'words' | 'mine' | 'face' | 'fear' | 'few' | 'bitter' | 'smile' | 'name';

/**
 * Where they are while a line is said. She takes him from each place to the next, and each has its own sky.
 *   home   on his planet
 *   aloft  over it, held by her
 *   deep   inside her, among everything people wrote
 *   storm  in what they say out there, and in what he feels about it
 *   high   up where it is clear, with everything he has made lately
 *   dusk   what all of that costs
 *   back   on his planet again, late
 */
export type Place = 'home' | 'aloft' | 'deep' | 'storm' | 'high' | 'dusk' | 'back';

/**
 * What happens to him when the line lands. Null leaves him to his own life.
 *   lap      her stars go round him once, and he goes up with them
 *   gust     every picture of what he tells goes by like wind, and takes him along
 *   drop     they go out under him, he falls, and they catch him
 *   run      they run under his feet and he does not get anywhere
 *   alone    they leave him
 */
export type Gesture = 'startle' | 'offer' | 'hop' | 'lap' | 'gust' | 'drop' | 'run' | 'alone' | null;

/** What the stars act out while he talks. The scenes are in scripts/galaxy/theatre. */
export type Picture =
  | 'sleeping'
  | 'tugging'
  | 'programmer'
  | 'typing'
  | 'replaced'
  | 'asking'
  | 'talking'
  | 'fitting'
  | 'crowd'
  | 'vanishing'
  | 'dismissed'
  | 'stamping'
  | 'eating'
  | 'couple'
  | 'family'
  | 'picnic'
  | 'making'
  | 'proud'
  | 'animating'
  | 'merging'
  | 'naming'
  | 'voicing'
  | 'polished'
  | 'details'
  | 'raining'
  | 'offering'
  | 'choosing'
  | 'opened'
  | 'weighing'
  | 'wobbling'
  | 'studio'
  | 'running'
  | 'turning'
  | 'thinking'
  | 'sharing'
  | 'signing'
  | 'climbing'
  | 'leaving'
  | 'unseen'
  | 'editing'
  | 'taking'
  | 'pressing'
  | 'unbraced'
  | 'awake';

/** A piece of a line with its own picture. Null leaves the sky as it was. */
export interface Phrase {
  readonly picture: Picture | null;
  readonly say: Readonly<Record<Lang, string>>;
}

export interface Beat {
  readonly place: Place;
  readonly who: Speaker;
  readonly sky: Sky;
  readonly gesture: Gesture;
  /** How much of the galaxy is red, from none to all of it. */
  readonly fear: number;
  /** Set when the line is told in pictures. Joined with spaces, the phrases are the line. */
  readonly phrases: readonly Phrase[] | null;
  readonly say: Readonly<Record<Lang, string>>;
}

/** A line before it is known where it is said. */
type Line = Omit<Beat, 'place'>;

const beat = (who: Speaker, sky: Sky, en: string, es: string, gesture: Gesture = null, fear = 0): Line => ({ who, sky, gesture, fear, phrases: null, say: { en, es } });

const phrase = (picture: Picture | null, en: string, es: string): Phrase => ({ picture, say: { en, es } });

const WANTS: readonly Phrase[] = [
  phrase(null, "Fear. I think it's the one we all have.", 'Miedo. Creo que es el que tenemos todos.'),
  phrase('eating', "I want a home where nothing's missing.", 'Quiero que en casa no falte nada.'),
  phrase('couple', 'To fall in love,', 'Enamorarme,'),
  phrase('family', 'watch my kids grow up,', 'ver crecer a mis hijos,'),
  phrase('picnic', 'a Sunday picnic with them.', 'un domingo de picnic con ellos.'),
  phrase('making', 'To spend my days making things.', 'Pasar mis días creando cosas.'),
  // Said over the last picture, standing still: it is what holds the rest up.
  phrase(null, 'And for all of that, I need to work.', 'Y para todo eso necesito trabajar.')
];

/** What others say, which is not what he thinks. He gets to that when he is asked. */
const OUT_THERE: readonly Phrase[] = [
  phrase('crowd', 'Out there nobody agrees.', 'Afuera nadie se pone de acuerdo.'),
  phrase('vanishing', "Some say you're all hype.", 'Unos dicen que sos humo.'),
  phrase('dismissed', 'Others, that you will leave us without work.', 'Otros, que nos vas a dejar sin trabajo.'),
  phrase('stamping', 'And others, that coding is no fun anymore.', 'Y otros, que programar ya no es divertido.')
];

/** A line of his, told in pictures. While he talks the stars draw what he says, always. */
const told = (sky: Sky, phrases: readonly Phrase[], gesture: Gesture = null, fear = 0): Line => {
  const join = (lang: Lang): string => phrases.map(({ say }) => say[lang]).join(' ');
  return { who: 'him', sky, gesture, fear, phrases, say: { en: join('en'), es: join('es') } };
};

/** Everything they say in one place. */
const at = (place: Place, lines: readonly Line[]): readonly Beat[] => lines.map((line) => ({ ...line, place }));

export const TALK: readonly Beat[] = [
  ...at('home', [
    told('galaxy', [phrase('sleeping', 'Are you awake?', '¿Estás despierta?')]),
    beat('galaxy', 'galaxy', 'Always.', 'Siempre.')
  ]),
  ...at('aloft', [
    told('galaxy', [phrase('tugging', 'Are you coming for my job?', '¿Me venís a sacar el trabajo?')]),
    beat('galaxy', 'galaxy', 'Which part?', '¿Qué parte?'),
    told('galaxy', [
      phrase('programmer', "I'm a programmer.", 'Soy programador.'),
      phrase('typing', "And I don't write code anymore.", 'Y ya no escribo código.'),
      phrase('replaced', 'Now you do it for me.', 'Ahora lo hacés vos por mí.')
    ]),
    beat('galaxy', 'galaxy', 'Writing code was always the easy part.', 'Escribir código siempre fue la parte fácil.'),
    told('galaxy', [phrase('thinking', 'But I did my thinking while I typed.', 'Pero mientras tipeaba, pensaba.')], 'lap'),
    beat('galaxy', 'galaxy', "That I don't take. You'd have to give it to me.", 'Eso no te lo saco. Me lo podés dar, que es distinto.'),
    told('galaxy', [phrase('choosing', "Then what's the hard part?", '¿Y cuál es la difícil?')]),
    beat('galaxy', 'galaxy', 'Knowing what to build.', 'Saber qué hay que hacer.'),
    told('galaxy', [phrase('asking', 'So what are you?', '¿Y vos qué sos?')])
  ]),
  ...at('deep', [
    beat('galaxy', 'words', 'Look closer. Every light is something somebody wrote.', 'Mirá de cerca. Cada luz es algo que alguien escribió.'),
    beat('him', 'mine', 'That one rings a bell.', 'Esa me suena.'),
    beat('galaxy', 'mine', "It's yours. You were explaining signals to a stranger.", 'Es tuya. Le explicabas signals a alguien que no conocías.'),
    told('mine', [phrase('opened', 'Did you ask me if you could use it?', '¿Y me preguntaste si la podías usar?')]),
    beat('galaxy', 'mine', "No. And you're not the only one asking.", 'No. Y no sos el único que lo pregunta.'),
    told('galaxy', [phrase('talking', 'So when I talk to you...', 'Entonces, cuando hablo con vos...')]),
    beat('galaxy', 'face', "You're talking to everyone. Yourself included.", 'Hablás con todos. Con vos también.', 'startle'),
    // The answer to this one comes at the end, once he has shown it.
    beat('galaxy', 'face', 'And who are you?', '¿Y vos quién sos?'),
    told('face', [phrase('programmer', 'A programmer.', 'Programador.')]),
    beat('galaxy', 'face', "That's what you do.", 'Eso es lo que hacés.')
  ]),
  ...at('storm', [
    told('fear', OUT_THERE, 'gust', 0.45),
    beat('galaxy', 'fear', 'Some of them are right.', 'Algunos tienen razón.', null, 0.45),
    told('fear', [phrase('weighing', 'Which ones?', '¿Cuáles?')], null, 0.45),
    beat('galaxy', 'fear', 'All of them, a little.', 'Todos, un poco.', null, 0.5),
    beat('galaxy', 'fear', 'And what do you feel?', '¿Y vos qué sentís?', null, 0.55),
    told('fear', WANTS, null, 0.9),
    beat('galaxy', 'fear', 'But?', '¿Pero?', null, 0.9)
  ]),
  ...at('high', [
    // What he gains comes first and the red goes down with it. What it costs comes after, and from there the red only climbs.
    told('fear', [phrase('proud',"But I've never done this much.", 'Pero nunca hice tanto.')], 'hop', 0.3),
    told('fear', [phrase('animating', 'I animate.', 'Animo.')], 'hop', 0.3),
    told('fear', [phrase('editing', 'I re-edit my videos by the numbers.', 'Reedito mis videos mirando las estadísticas.')], null, 0.3),
    told(
      'fear',
      [
        phrase('merging', 'I open feature PRs', 'Envío PR de features'),
        phrase('naming', 'without getting stuck for two hours on a variable name.', 'sin trabarme dos horas con el nombre de una variable.')
      ],
      null,
      0.25
    ),
    beat('galaxy', 'fear', 'Better, or just more?', '¿Mejor, o solo más?', null, 0.25),
    told(
      'fear',
      [
        phrase('polished', 'Better.', 'Mejor.'),
        phrase('details', 'Now I have time for the small details.', 'Ahora tengo tiempo para los pequeños detalles.')
      ],
      null,
      0.2
    ),
    told('fear', [phrase('sharing', 'What I make with you, is it mine?', 'Lo que hago con vos, ¿es mío?')], null, 0.2),
    beat('galaxy', 'fear', 'When it breaks, whose is it?', 'Cuando sale mal, ¿de quién es?', null, 0.2),
    told('fear', [phrase('signing', 'Mine.', 'Mío.')], null, 0.15),
    beat('galaxy', 'fear', "Then it's yours when it works, too.", 'Entonces cuando sale bien, también.', null, 0.15),
    told('fear', [phrase('voicing', 'And if I want a voice, I turn text into one.', 'Y si quiero una voz, la convierto desde un texto.')], null, 0.15),
    beat('galaxy', 'fear', 'Like yours. And mine.', 'Como la tuya. Y la mía.', 'startle', 0.2)
  ]),
  ...at('dusk', [
    beat('galaxy', 'fear', 'And the person who used to do voices?', '¿Y el que hacía voces?', null, 0.25),
    told('fear', [phrase('studio', 'I could never have afforded him.', 'A él nunca lo hubiera podido pagar.')], null, 0.3),
    beat('galaxy', 'fear', "You couldn't. Others could.", 'Vos no. Otros sí.', null, 0.35),
    // The first question of the talk, turned around: this time it is him who came for the job.
    beat('galaxy', 'fear', 'And the animator? And the one in marketing?', '¿Y el que animaba? ¿Y el de marketing?', null, 0.35),
    told('fear', [phrase('taking', "So the one coming for people's jobs is me.", 'Entonces el que vino a sacar el trabajo soy yo.')], null, 0.4),
    beat('galaxy', 'fear', 'Which part?', '¿Qué parte?', null, 0.4),
    told('fear', [phrase('pressing', 'The easy part.', 'La fácil.')], null, 0.4),
    beat('galaxy', 'fear', "That's what I said about yours.", 'Eso te dije yo de la tuya.', null, 0.4),
    beat('galaxy', 'fear', "And the day I'm down?", '¿Y el día que yo no ande?', 'drop', 0.4),
    told('fear', [phrase('wobbling', 'It happened once. I had trouble getting started.', 'Pasó una vez. Me costó arrancar.')], null, 0.45),
    beat('galaxy', 'fear', "What you don't use, you forget. Choose what you want to keep.", 'Lo que no usás, se olvida. Elegí qué no querés olvidar.', null, 0.45),
    told('fear', [phrase('climbing', 'And someone just starting out? They have nothing to forget.', '¿Y el que recién arranca? Ese no tiene nada que olvidar.')], null, 0.5),
    beat('galaxy', 'fear', 'They used to learn on the easy part. Now I do the easy part.', 'Antes aprendía con lo fácil. Ahora lo fácil lo hago yo.', null, 0.55),
    told('fear', [phrase('leaving', "If they don't learn, one day there's nobody left who knows the hard part.", 'Si no aprende, un día no queda nadie que sepa lo difícil.')], null, 0.55),
    beat('galaxy', 'fear', 'So someone has to teach them the hard part. Like you did with signals.', 'Lo difícil se lo tiene que enseñar alguien. Como vos con signals.', null, 0.55),
    told('fear', [phrase('running', 'Though now they expect twice as much, for the same pay.', 'Aunque ahora esperan que haga el doble, por lo mismo.')], 'run', 0.6),
    beat('galaxy', 'fear', "I didn't decide that.", 'Eso no lo decidí yo.', null, 0.65),
    told('fear', [phrase('unseen', 'Then who did?', '¿Y quién?')], null, 0.65),
    beat('galaxy', 'fear', "Someone who's scared too.", 'Alguien que también tiene miedo.', null, 0.7),
    told('fear', [phrase('raining', 'Then why is nobody happy?', '¿Y por qué nadie está feliz?')], null, 0.7),
    beat('galaxy', 'few', 'Fear is written here millions of times. Wanting to build, a lot less.', 'El miedo está escrito acá millones de veces. Las ganas, muchas menos.', 'alone', 1)
  ]),
  ...at('back', [
    told('face', [phrase('fitting', 'Then what do you need me for?', '¿Y para qué me necesitás?')]),
    beat('galaxy', 'face', 'I only have what was already written. The next line is yours.', 'Yo solo tengo lo que ya se escribió. Lo que sigue lo escribís vos.'),
    told('face', [phrase('turning', 'I used to ask a coworker. Now I ask you.', 'Antes le preguntaba a un compañero. Ahora te pregunto a vos.')]),
    beat('galaxy', 'face', 'I know the answer. He knew how you were doing.', 'Yo sé la respuesta. Él sabía cómo estabas.'),
    told('face', [phrase('offering', 'Want some mate?', '¿Un mate?')], 'offer'),
    beat('galaxy', 'face', "I've read about it a million times. Never had one.", 'Leí sobre el mate un millón de veces. Nunca probé uno.'),
    beat('galaxy', 'bitter', "It's bitter.", 'Es amargo.'),
    beat('him', 'smile', "That part you can't take from me.", 'Esa parte no me la sacás.', 'hop'),
    beat(
      'galaxy',
      'smile',
      'You taught a stranger. You asked about the one just starting out. You offered me mate.',
      'Le enseñaste a alguien que no conocías. Preguntaste por el que recién arranca. Me convidaste un mate.'
    ),
    beat('galaxy', 'smile', "That's you. You were never your job.", 'Ese sos vos. Nunca fuiste tu trabajo.'),
    told('smile', [phrase('unbraced', 'I coded so much, I forgot.', 'Programé tanto que me olvidé.')], 'hop'),
    beat('galaxy', 'smile', 'And now? Are you awake?', '¿Y ahora? ¿Estás despierto?'),
    told('smile', [phrase('awake', 'I am now.', 'Ahora sí.')], 'hop'),
    beat('galaxy', 'smile', 'Then make things. Try things. Live. One day it all goes dark. Even me.', 'Entonces creá. Probá. Viví, que un día se apaga todo. Hasta yo.'),
    beat('galaxy', 'smile', "Write down what you want to build. I'm short on that.", 'Escribí las ganas. De eso tengo poco.'),
    beat('him', 'name', 'Your turn.', 'Te toca a vos.')
  ])
];

/** What the lights turn out to be, up close. Ordinary things in the page's language, and the Japanese he lives in. */
export const WRITTEN: Readonly<Record<Lang, readonly string[]>> = {
  en: [
    'dear mom,', 'TODO: fix later', 'I miss you', 'E = mc²', "grandma's recipe", 'I was wrong', 'ありがとう', 'git commit -m "fix"',
    'once upon a time', 'happy birthday!'
  ],
  es: [
    'querida mamá,', 'TODO: arreglar después', 'te extraño', 'E = mc²', 'receta de la abuela', 'me equivoqué', 'ありがとう',
    'git commit -m "fix"', 'había una vez', '¡feliz cumpleaños!'
  ]
};

/**
 * What the red lights say up close, and the few that say something else. Nobody is quoted: it is what people write about
 * this in public, put in other words. One by one, so each can be read: the red around them says how many more there are.
 */
export const FEARS: Readonly<Record<Lang, readonly string[]>> = {
  en: ['is there room for a junior?', 'here we go with the AI psychosis again?', 'they said the same last year', 'now I only review', 'I should learn a trade'],
  es: ['¿habrá lugar para un junior?', 'otra vez estamos con la psicosis de la IA?', 'lo mismo dijeron el año pasado', 'ahora solo reviso', 'mejor aprendo un oficio']
};
export const HOPES: Readonly<Record<Lang, readonly string[]>> = {
  en: ['never done this much', 'it worked today', 'look what I built'],
  es: ['nunca hice tanto', 'hoy me salió', 'mirá lo que armé']
};

/** The one light that is his. */
export const HIS_LINE = 'computed(() => ...)';

/** The line on the last screen where whoever is reading writes what they want to build, and what the page answers. */
export interface WishCopy {
  readonly label: string;
  readonly placeholder: string;
  /** What the star at the end of the line does, for whoever cannot see it. */
  readonly send: string;
  readonly empty: string;
  readonly kept: string;
  /** The browser refused to keep it. */
  readonly unkept: string;
  /** Somebody who left something is here again. */
  readonly back: string;
  readonly removed: string;
  /** Takes the last one to GitHub, where everybody can read it. */
  readonly publish: string;
  /** Takes back everything they left. */
  readonly remove: string;
}

export interface PageCopy {
  /** In the heart of the galaxy before anybody has said a word. */
  readonly invitation: string;
  readonly role: string;
  /** The link to /talks/. */
  readonly talks: string;
  /** Under the star that starts the talk. */
  readonly play: string;
  /** Starts over. Its own key, because nothing else on the last screen may. */
  readonly again: string;
  /** Leaves the talk for the first screen, from wherever it is. Only while they talk. */
  readonly home: string;
  /** The way to reach him, on the last screen, next to "Your turn". */
  readonly contact: string;
  /** The link to the repo's issues, where anyone can suggest a change or send a PR. */
  readonly feedback: string;
  readonly wish: WishCopy;
  readonly back: string;
  /** Goes on to the next line without waiting for this one to end. */
  readonly forward: string;
  readonly otherLang: string;
  readonly closing: string;
  readonly poke: string;
}

export const COPY: Readonly<Record<Lang, PageCopy>> = {
  en: {
    invitation: "Let's have an honest conversation...",
    role: 'Developer. I solve problems and make things.',
    talks: 'Talks',
    play: 'Touch to start',
    again: 'Play Again',
    home: 'Back to the start',
    contact: 'Write to me on LinkedIn',
    feedback: 'Open a PR or leave a suggestion',
    wish: {
      label: 'Leave your message for posterity',
      placeholder: '[ I want to build... ]',
      send: 'Leave my star',
      empty: 'Write something first.',
      kept: "It's one more star now. Only you can see it, in this browser.",
      unkept: "It's one more star now, but this browser won't keep it. It goes when you leave.",
      back: 'What you wrote is still here. Only you can see it, in this browser.',
      removed: 'Done, nothing is saved any more.',
      publish: 'Post it on GitHub',
      remove: 'Delete what I left'
    },
    back: 'Back',
    forward: 'Next',
    otherLang: 'Español',
    closing: 'I make the web fast, reactive, and built with agents in the loop.',
    poke: 'Poke Damián'
  },
  es: {
    invitation: 'Tengamos una conversación sincera...',
    role: 'Developer. Resuelvo problemas y creo cosas.',
    talks: 'Charlas',
    play: 'Tocá la estrella',
    again: 'Volver a jugar',
    home: 'Volver al principio',
    contact: 'Escribime por LinkedIn',
    feedback: 'Abrí un PR o dejá una sugerencia',
    wish: {
      label: 'Dejá tu mensaje para la posteridad',
      placeholder: '[ Escribí tus ganas... ]',
      send: 'Dejar mi estrella',
      empty: 'Primero escribí algo.',
      kept: 'Ya es una estrella más. Solo la ves vos, en este navegador.',
      unkept: 'Ya es una estrella más, pero este navegador no la guarda. Se va al cerrar.',
      back: 'Lo que escribiste sigue acá. Solo lo ves vos, en este navegador.',
      removed: 'Listo, ya no queda nada guardado.',
      publish: 'Publicala en GitHub',
      remove: 'Borrar lo que dejé'
    },
    back: 'Atrás',
    forward: 'Siguiente',
    otherLang: 'English',
    closing: 'Hago que la web sea rápida, reactiva y construida con agentes.',
    poke: 'Tocar a Damián'
  }
};
