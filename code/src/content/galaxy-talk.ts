// The whole conversation, in both languages. One beat is one tap: one line, said by one of the two,
// over one state of the sky. The page and its no-JavaScript transcript both read from here.

export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];
/** The actor does voices for a living, and has none here: what he says is only written. */
export type Speaker = 'him' | 'galaxy' | 'actor';

/**
 * What the stars are doing while a line is said.
 *   galaxy  the spiral, whole
 *   words   the camera goes in until every light can be read
 *   mine    the same place, on the one light he wrote
 *   face    the stars are him, looking back
 *   fear    the spiral again, with its lights turning red
 *   bitter  the same face, one sip later
 *   smile   the same face, won over
 *   question  the stars ask "And you?", and the talk is over
 */
export type Sky = 'galaxy' | 'words' | 'mine' | 'face' | 'fear' | 'bitter' | 'smile' | 'question';

/**
 * Where they are while a line is said. She takes him from each place to the next, and each has its own sky.
 *   home   on his planet, at night
 *   aloft  over it, held by her
 *   deep   inside her, among everything people wrote
 *   storm  in what they say out there, and in what he feels about it
 *   high   up where it is clear, with everything he has made lately
 *   dusk   what all of that costs
 *   office in the armchair of whoever used to ask him how much longer. Nobody takes him there: he finds out that he is in it
 *   back   on his planet again, late
 *   late   there too, once it is as dark as it was at the start
 */
export type Place = 'home' | 'aloft' | 'deep' | 'storm' | 'high' | 'dusk' | 'office' | 'back' | 'late';

/**
 * What happens to him when the line lands. Null leaves him to his own life.
 *   lap      her stars go round him once, and he goes up with them
 *   gust     every picture of what he tells goes by like wind, and takes him along
 *   run      they run under his feet and he does not get anywhere
 *   undrawn  for a moment he is only the dots he is drawn with
 *   dark     he shuts the computer down, and every star that is not telling the end goes out with it
 */
export type Gesture = 'startle' | 'offer' | 'hop' | 'lap' | 'gust' | 'run' | 'undrawn' | 'dark' | null;

/** What the stars act out while they talk. The scenes are in scripts/galaxy/theatre. */
export type Picture =
  | 'unsent'
  | 'sleeping'
  | 'tugging'
  | 'programmer'
  | 'launching'
  | 'unrung'
  | 'shushing'
  | 'typing'
  | 'replaced'
  | 'asking'
  | 'talking'
  | 'crowd'
  | 'vanishing'
  | 'dismissed'
  | 'stamping'
  | 'riding'
  | 'eating'
  | 'couple'
  | 'family'
  | 'picnic'
  | 'making'
  | 'proud'
  | 'naming'
  | 'hurrying'
  | 'juggling'
  | 'voicing'
  | 'polished'
  | 'details'
  | 'opened'
  | 'weighing'
  | 'studio'
  | 'running'
  | 'turning'
  | 'thinking'
  | 'sharing'
  | 'signing'
  | 'unread'
  | 'climbing'
  | 'unseen'
  | 'mouthing'
  | 'taking'
  | 'pressing'
  | 'yawning'
  | 'keeping'
  | 'laughing'
  | 'mending'
  | 'insisting'
  | 'patting'
  | 'rationing'
  | 'waiting'
  | 'throned'
  | 'dangling'
  | 'speechless'
  | 'teaching'
  | 'halfway'
  | 'noticed'
  | 'blaming'
  | 'leaning'
  | 'offering'
  | 'reaching'
  | 'returning'
  | 'correcting'
  | 'refilling'
  | 'texting'
  | 'shielding'
  | 'bouncing'
  | 'closing';

/** What the stars show before the talk: his phone, with the first line written on it. */
export const COVER: Picture = 'unsent';

/** A piece of a line with its own picture. Null leaves the sky as it was. */
export interface Phrase {
  readonly picture: Picture | null;
  readonly say: Readonly<Record<Lang, string>>;
  /** Milliseconds of nothing between it and the next one, when the picture alone would not take as long. */
  readonly air: number;
}

/** While she takes her time: what the key that goes on asks for him, and what she answers whoever touches it. */
export interface Waiting {
  readonly ask: Readonly<Record<Lang, string>>;
  readonly answer: Readonly<Record<Lang, string>>;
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
  /** The picture of the line before, when this one is said over it: it stays, and so does whoever is in it. */
  readonly over: Picture | null;
  readonly say: Readonly<Record<Lang, string>>;
  /** Milliseconds of nothing after it. The key that goes on does not skip these: they are part of what is told. */
  readonly rest: number;
  /** Milliseconds it stays in the air, on top of the silence there is after every line. The key that goes on skips these. */
  readonly air: number;
  readonly waiting: Waiting | null;
  /** Only the stars say it, in their own words: no voice and no balloon. Whoever has the talk read to them hears this instead. */
  readonly isUnspoken: boolean;
}

/** A line before it is known where it is said. */
type Line = Omit<Beat, 'place'>;

const beat = (who: Speaker, sky: Sky, en: string, es: string, gesture: Gesture = null, fear = 0): Line => ({ who, sky, gesture, fear, phrases: null, over: null, say: { en, es }, rest: 0, air: 0, waiting: null, isUnspoken: false });

const phrase = (picture: Picture | null, en: string, es: string, air = 0): Phrase => ({ picture, say: { en, es }, air });

const WANTS: readonly Phrase[] = [
  phrase('sleeping', 'Fear.', 'Miedo.', 4000),
  phrase('eating', 'I want there to always be food on the table.', 'Quiero que en casa no falte nada.'),
  phrase('couple', 'To fall in love,', 'Enamorarme,'),
  phrase('family', 'watch my kids grow up,', 'ver crecer a mis hijos,'),
  phrase('picnic', 'a Sunday picnic with them.', 'un domingo de picnic con ellos.'),
  phrase('making', 'And to spend my days making incredible things!', '¡Y pasar mis días creando cosas increíbles!'),
  // Said over the last picture, standing still: it is what holds the rest up.
  phrase(null, 'And for all of that, I need to work.', 'Y para todo eso necesito trabajar.')
];

/** What others say, which is not what he thinks. He gets to that when he is asked. */
const OUT_THERE: readonly Phrase[] = [
  phrase('crowd', 'Out there nobody agrees.', 'Afuera nadie se pone de acuerdo.'),
  phrase('vanishing', "Some say you're all hype.", 'Unos dicen que sos humo.'),
  phrase('dismissed', 'Others, that you put them out of work.', 'Otros, que los dejaste sin trabajo.'),
  phrase('stamping', 'Others, that you took the fun part.', 'Otros, que les sacaste la parte divertida.'),
  phrase('riding', "And others, that they've never had this much fun.", 'Y otros, que nunca la pasaron tan bien.'),
  phrase('weighing', "Who's right?", '¿Quién tiene razón?')
];

/** What he used to do with two hours, and what he does with them now. */
const LATELY: readonly Phrase[] = [
  phrase('proud', "But I've never done this much.", 'Pero nunca hice tanto.'),
  phrase('naming', 'I used to get stuck for two hours on a variable name,', 'Antes me trababa dos horas con el nombre de una variable,'),
  phrase('hurrying', 'with my PM asking how much longer.', 'y mi PM preguntando cuánto falta.'),
  phrase('juggling', 'Now, in that time, I animate, I edit and I do marketing.', 'Ahora, en ese rato, animo, edito y hago marketing.')
];

/** A line told in pictures. While he talks the stars draw what he says, always. */
const told = (sky: Sky, phrases: readonly Phrase[], gesture: Gesture = null, fear = 0): Line => {
  const join = (lang: Lang): string => phrases.map(({ say }) => say[lang]).join(' ');
  return { who: 'him', sky, gesture, fear, phrases, over: null, say: { en: join('en'), es: join('es') }, rest: 0, air: 0, waiting: null, isUnspoken: false };
};

/** The same line, said by somebody else: the stars go on drawing while she talks, or while somebody only moves his mouth. */
const by = (who: Speaker, line: Line): Line => ({ ...line, who });

/** A line that is left there for a while before anybody says anything else. */
const then = (rest: number, line: Line, waiting: Waiting | null = null): Line => ({ ...line, rest, waiting });

/** How long: until somebody can answer it to themselves, and until it has sunk in. */
const AIR_MS = { question: 2000, thought: 1000 } as const;
/** It is asked to whoever is listening too, so nobody answers it before they have had the time to. */
const asked = (line: Line): Line => ({ ...line, air: AIR_MS.question });
/** It has to sink in before anybody says anything else. */
const sinks = (line: Line): Line => ({ ...line, air: AIR_MS.thought });
/** The ones that ask for a silence of their own. It is heard one second longer: that one there is after every line. */
const quiet = (air: number, line: Line): Line => ({ ...line, air });
/** Said over what was being told, which goes on being there: nothing new to look at, only something to think about. */
const over = (picture: Picture, line: Line): Line => ({ ...line, over: picture });

/** Everything they say in one place. */
const at = (place: Place, lines: readonly Line[]): readonly Beat[] => lines.map((line) => ({ ...line, place }));

export const TALK: readonly Beat[] = [
  ...at('home', [
    told('galaxy', [phrase('sleeping', 'Are you awake?', '¿Estás despierta?')]),
    beat('galaxy', 'galaxy', 'Always.', 'Siempre.')
  ]),
  ...at('aloft', [
    sinks(told('galaxy', [phrase('tugging', 'Are you coming for my job?', '¿Me venís a sacar el trabajo?')])),
    over('tugging', asked(beat('galaxy', 'galaxy', 'Which part?', '¿Qué parte?'))),
    told('galaxy', [
      phrase('programmer', "I'm a programmer.", 'Soy programador.'),
      phrase('typing', "And I don't write code anymore.", 'Y ya no escribo código.'),
      phrase('replaced', 'Now you do it for me.', 'Ahora lo hacés vos por mí.')
    ]),
    sinks(beat('galaxy', 'galaxy', 'Writing code was always the easy part.', 'Escribir código siempre fue la parte fácil.')),
    sinks(told('galaxy', [phrase('thinking', 'But I did my thinking while I typed.', 'Pero mientras tipeaba, pensaba.')], 'lap')),
    asked(beat('galaxy', 'galaxy', "That I don't take. You'd have to give it to me.", 'Eso no te lo saco. Me lo podés dar, que es distinto.')),
    told('galaxy', [phrase('asking', 'So what are you?', '¿Y vos qué sos?')])
  ]),
  ...at('deep', [
    beat('galaxy', 'words', 'Look closer. Every light is something somebody wrote.', 'Mirá de cerca. Cada luz es algo que alguien escribió.'),
    beat('him', 'mine', 'That one rings a bell.', 'Esa me suena.'),
    sinks(beat('galaxy', 'mine', "It's yours. You were explaining it to someone you'd never met.", 'Es tuya. Se lo explicabas a alguien que no conocías.')),
    asked(told('mine', [phrase('opened', 'Did you ask me if you could use it?', '¿Y me preguntaste si la podías usar?')])),
    over('opened', quiet(3000, beat('galaxy', 'mine', 'No.', 'No.'))),
    told('galaxy', [phrase('talking', 'And who do you think you are?', '¿Y quién te creés que sos?')]),
    asked(beat('galaxy', 'face', 'You. And everyone else.', 'Vos. Y todos los demás.', 'startle')),
    // He knows at once. The next time she asks him he does not.
    beat('galaxy', 'face', 'And who are you?', '¿Y vos quién sos?'),
    told('face', [phrase('programmer', 'A programmer.', 'Programador.')]),
    // Somebody he knows made one too, and he is the last to hear about it.
    by('galaxy', told('face', [phrase('launching', 'Your mom made an app on Sunday.', 'Tu mamá hizo una app el domingo.')])),
    told('face', [phrase('unrung', "And she didn't call me?", '¿Y no me llamó?')]),
    quiet(1500, then(2000, by('galaxy', told('face', [phrase('shushing', "She didn't want to bother you.", 'No te quiso molestar.')]))))
  ]),
  ...at('storm', [
    asked(told('fear', OUT_THERE, 'gust', 0.45)),
    beat('galaxy', 'fear', 'Great question.', 'Excelente pregunta.', null, 0.45),
    beat('him', 'fear', "You don't know.", 'No sabés.', null, 0.45),
    asked(beat('galaxy', 'fear', "No. And why aren't you asleep?", 'No. ¿Y vos por qué no dormís?', null, 0.55)),
    quiet(2000, told('fear', WANTS, null, 0.9))
  ]),
  ...at('high', [
    // What he gains comes first and the red goes down with it. What it costs comes after, and from there the red only climbs.
    told('fear', LATELY, 'hop', 0.25),
    over('juggling', asked(beat('galaxy', 'fear', 'Better, or just more?', '¿Mejor, o solo más?', null, 0.25))),
    sinks(
      told(
        'fear',
        [
          phrase('polished', 'Better.', 'Mejor.'),
          phrase('details', 'Now I have time for the small details.', 'Ahora tengo tiempo para los pequeños detalles.')
        ],
        null,
        0.2
      )
    ),
    asked(told('fear', [phrase('sharing', 'What I make with you, is it mine?', 'Lo que hago con vos, ¿es mío?')], null, 0.2)),
    over('sharing', quiet(500, beat('galaxy', 'fear', 'When it breaks, whose is it?', 'Cuando sale mal, ¿de quién es?', null, 0.2))),
    told('fear', [phrase('signing', 'Mine.', 'Mío.')], null, 0.15),
    over('signing', sinks(beat('galaxy', 'fear', "Then it's yours when it works, too.", 'Entonces cuando sale bien, también.', null, 0.15))),
    over('signing', beat('galaxy', 'fear', 'And did you read it?', '¿Y lo leíste?', null, 0.15)),
    quiet(2000, told('fear', [phrase('unread', "Like I'm going to read it!", '¡Qué lo voy a leer!')], null, 0.15)),
    told('fear', [phrase('voicing', 'And if I want a voice, I type one.', 'Y si quiero una voz, la escribo.')], null, 0.15),
    over('voicing', sinks(beat('galaxy', 'fear', 'Like yours. And mine.', 'Como la tuya. Y la mía.', 'startle', 0.2)))
  ]),
  ...at('dusk', [
    quiet(500, beat('galaxy', 'fear', 'What about the one who does voices?', '¿Y el que hace voces?', null, 0.25)),
    told('fear', [phrase('studio', 'I could never have afforded him.', 'A él nunca lo hubiera podido pagar.')], null, 0.3),
    over('studio', then(2000, beat('galaxy', 'fear', "You couldn't. Others could.", 'Vos no. Otros sí.', null, 0.35))),
    // The same thing he asked her about his own line. There is no voice to hear it with.
    sinks(by('actor', told('fear', [phrase('mouthing', 'Did you ask me what it cost?', '¿Y me preguntaste cuánto salía?')], null, 0.35))),
    over('mouthing', quiet(3000, beat('him', 'fear', 'No.', 'No.', null, 0.35))),
    asked(beat('galaxy', 'fear', "And the animator? I'm the one drawing you.", '¿Y la que anima? A vos te estoy dibujando yo.', 'undrawn', 0.35)),
    // The first question of the talk, turned around: this time it is him who came for the job.
    asked(told('fear', [phrase('taking', "So the one who came for people's jobs...", 'Entonces el que vino a sacar el trabajo...'), phrase(null, 'is me.', 'soy yo.')], null, 0.4)),
    over('taking', beat('galaxy', 'fear', 'Which part?', '¿Qué parte?', null, 0.4)),
    told('fear', [phrase('pressing', 'The easy part.', 'La fácil.')], null, 0.4),
    over('pressing', quiet(3000, then(2000, beat('galaxy', 'fear', "That's what I said about yours.", 'Eso te dije yo de la tuya.', null, 0.4)))),
    // From here he asks for things the way he used to be asked, and does not hear himself.
    sinks(told('fear', [phrase('yawning', "Thing is, animating does nothing for me.", 'Es que a mí animar no me emociona.'), phrase('keeping', 'I only care about the result.', 'Solo me importa el resultado.')], null, 0.35)),
    over('keeping', asked(beat('galaxy', 'fear', 'And who got excited about your code?', '¿Y a quién le emocionaba tu código?', null, 0.35))),
    quiet(4000, told('fear', [phrase('laughing', 'I did. And the other programmers...', 'A mí. Y a los otros programadores...')], null, 0.35)),
    // She used to laugh at what she drew, too.
    quiet(3000, by('galaxy', told('fear', [phrase('mending', "She doesn't draw anymore. She fixes what I draw. For half the pay.", 'Ella ya no dibuja. Corrige lo que dibujo yo. Por la mitad de la plata.')], null, 0.35))),
    // He says it to the sky, and she is right behind him. It takes him that long to turn around.
    then(2000, told('fear', [phrase('insisting', "She's still an animator.", 'Sigue siendo animadora.')], null, 0.35)),
    told(
      'fear',
      [
        phrase('patting', 'I hear you. I still need the ball today.', 'Te entiendo. Igual necesito la pelota para hoy.'),
        phrase('rationing', "And don't overspend, resources are limited.", 'Y no gastes de más, que los recursos son escasos.')
      ],
      null,
      0.35
    ),
    then(5000, told('fear', [phrase('waiting', 'How much longer? I want to go, and I still have to shut the computer down.', '¿Cuánto falta? Me quiero ir y tengo que apagar la compu.')], null, 0.35), {
      ask: { en: 'How about now?', es: '¿Y ahora?' },
      answer: { en: 'Almost.', es: 'Ya va.' }
    }),
    // The same picture goes on: his chair has not finished growing.
    told('fear', [phrase('waiting', 'How about now?', '¿Y ahora?')], null, 0.35),
    over('waiting', asked(beat('galaxy', 'fear', 'And who used to talk to you like that?', '¿Y quién te hablaba así a vos?', null, 0.4))),
    then(3000, told('fear', [phrase('hurrying', 'My PM.', 'Mi PM.'), phrase('throned', "Didn't understand code, but wanted everything now.", 'No entendía de código, pero quería todo ya.')], null, 0.4))
  ]),
  ...at('office', [
    sinks(by('galaxy', told('fear', [phrase('throned', 'Comfy?', '¿Cómodo?')], null, 0.4))),
    told('fear', [phrase('dangling', "My feet don't reach the floor.", 'No llego al piso.')], null, 0.4),
    sinks(then(1000, by('galaxy', told('fear', [phrase('dangling', 'Neither did his.', 'Él tampoco.')], null, 0.4)))),
    // The first time she asked him, he knew.
    quiet(6000, by('galaxy', told('fear', [phrase('speechless', 'And who are you?', '¿Y vos quién sos?')], null, 0.4))),
    // What can be seen from up there.
    asked(told('fear', [phrase('climbing', 'What about someone just starting out?', '¿Y el que recién arranca?')], null, 0.5)),
    over('climbing', asked(beat('galaxy', 'fear', 'They used to learn on the easy part. Now I do the easy part.', 'Antes aprendía con lo fácil. Ahora lo fácil lo hago yo.', null, 0.55))),
    asked(told('fear', [phrase('teaching', 'So who teaches them?', '¿Y quién le enseña?')], null, 0.55)),
    sinks(by('galaxy', told('fear', [phrase('teaching', 'You?', '¿Vos?')], null, 0.55))),
    sinks(told('fear', [phrase('running', "I don't have time. They want twice as much, for the same pay.", 'No tengo tiempo. Me piden el doble, por lo mismo.')], 'run', 0.6)),
    // She has not forgotten what he said when he was up in the clear.
    asked(by('galaxy', told('fear', [phrase('halfway', "Didn't you have time for the small details?", '¿No tenías tiempo para los pequeños detalles?')], null, 0.65))),
    sinks(told('fear', [phrase('noticed', 'Until they noticed.', 'Hasta que se dieron cuenta.')], null, 0.7)),
    sinks(beat('galaxy', 'fear', "I didn't decide that.", 'Eso no lo decidí yo.', null, 0.75)),
    asked(told('fear', [phrase('unseen', 'Then who did?', '¿Y quién?')], null, 0.8)),
    asked(by('galaxy', told('fear', [phrase('blaming', 'Everyone tells me it was the one next to them.', 'Todos me dicen que fue el de al lado.')], null, 0.9)))
  ]),
  ...at('back', [
    asked(told('face', [phrase('turning', "A coworker used to sit next to me. I'd ask him. Now I ask you.", 'Al lado mío se sentaba un compañero. Le preguntaba a él. Ahora te pregunto a vos.')])),
    // Nothing melts from here to the mate: it is one look at an empty chair.
    quiet(2000, then(3000, by('galaxy', told('face', [phrase('turning', 'I know the answer.', 'Yo sé la respuesta.'), phrase('leaning', 'He knew how you were doing.', 'Él sabía cómo estabas.')])))),
    told('face', [phrase('offering', 'Want some mate?', '¿Un mate?')], 'offer'),
    sinks(by('galaxy', told('face', [phrase('reaching', "I've read about it a million times. Never had one.", 'Leí sobre el mate un millón de veces. Nunca probé uno.')]))),
    beat('galaxy', 'bitter', "It's bitter.", 'Es amargo.'),
    sinks(beat('him', 'smile', "That part you can't take from me.", 'Esa parte no me la sacás.', 'hop')),
    by('galaxy', told('smile', [phrase('returning', 'Thank you.', 'Gracias.')])),
    told('smile', [phrase('correcting', 'No. With mate, "thank you" means you don\'t want any more.', 'No. «Gracias» es cuando no querés más.')]),
    sinks(by('galaxy', told('smile', [phrase('refilling', "Then I'll have another.", 'Entonces, otro.')]))),
    quiet(4000, beat('galaxy', 'face', 'And your coworker? How is he?', '¿Y tu compañero? ¿Cómo está?')),
    beat('him', 'face', "I don't know.", 'No sé.'),
    asked(beat('galaxy', 'galaxy', 'Me neither. Nobody ever wrote that down.', 'Yo tampoco. Eso no lo escribió nadie.'))
  ]),
  ...at('late', [
    // The bed of the first line, and the same words. This time they are not for her.
    then(200, told('galaxy', [phrase('texting', 'Are you awake?', '¿Estás despierto?')])),
    by('galaxy', told('galaxy', [phrase('texting', 'Always.', 'Siempre.')])),
    sinks(told('galaxy', [phrase('shielding', "That wasn't for you.", 'No era para vos.')])),
    by('galaxy', told('galaxy', [phrase('bouncing', "The ball's done. Anything else I can help you with?", 'Ya está la pelota. ¿Te ayudo con algo más?')])),
    then(2500, told('galaxy', [phrase('closing', 'Thank you.', 'Gracias.')], 'dark')),
    // His last word is "Thank you". The question comes up by itself.
    { ...beat('him', 'question', 'Your turn.', 'Te toca a vos.'), isUnspoken: true }
  ])
];

/** Everything somebody has to say out loud, each with whose voice it is. The actor's line is not here: he has lost his. Nor what only the stars say. */
export const SPOKEN: readonly { readonly who: Exclude<Speaker, 'actor'>; readonly say: Readonly<Record<Lang, string>> }[] = TALK.flatMap(({ who, say, waiting, isUnspoken }) => {
  const answer = waiting ? [{ who: 'galaxy', say: waiting.answer } as const] : [];
  return who === 'actor' || isUnspoken ? answer : [{ who, say }, ...answer];
});

/** A stretch of the talk, for whoever wants to go straight to it. The talk itself goes on from each one to the next. */
export interface Chapter {
  /** Something that is said in it. */
  readonly title: Readonly<Record<Lang, string>>;
  /** The line it begins with. */
  readonly from: number;
}

export const CHAPTERS: readonly Chapter[] = [
  { title: { en: 'Which part?', es: '¿Qué parte?' }, from: 0 },
  { title: { en: "And why aren't you asleep?", es: '¿Y vos por qué no dormís?' }, from: 21 },
  { title: { en: 'The easy part', es: 'La fácil' }, from: 26 },
  { title: { en: 'How much longer?', es: '¿Cuánto falta?' }, from: 47 },
  { title: { en: 'Want some mate?', es: '¿Un mate?' }, from: 71 }
];

/** The one a line is in. */
export const chapterOf = (line: number): number => CHAPTERS.reduce((latest, { from }, chapter) => (line >= from ? chapter : latest), 0);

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

/** What he would keep doing even if she did it faster: the first lights around the question, over the line that asks for more. */
export const KEEPS: Readonly<Record<Lang, readonly string[]>> = {
  en: ['pouring mate', 'coding by hand, sometimes', 'teaching someone'],
  es: ['cebar mate', 'programar a mano, a veces', 'enseñarle a alguien']
};

/** The one light that is his. */
export const HIS_LINE = 'computed(() => ...)';

/** The line on the last screen where whoever is reading writes what they would keep doing, and what the page answers. */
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
  readonly role: string;
  /** The link to /talks/. */
  readonly talks: string;
  /** Under the star that starts the talk: it sends the first line, which waits on his phone. */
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
  /** The list of what there is in it, to go straight to any of them. */
  readonly chapters: string;
  /** The talk waits once this line is over, for whoever wants to think about it, and then it goes on. */
  readonly pause: string;
  readonly resume: string;
  /** Goes on to the next line without waiting for this one to end. */
  readonly forward: string;
  readonly otherLang: string;
  /** Whose story it is, on the last screen. The one telling it has no name. */
  readonly closing: string;
  readonly poke: string;
}

export const COPY: Readonly<Record<Lang, PageCopy>> = {
  en: {
    role: 'Developer. I solve problems and make things.',
    talks: 'Talks',
    play: 'Send',
    again: 'Play Again',
    home: 'Back to the start',
    contact: 'Write to me on LinkedIn',
    feedback: 'Open a PR or leave a suggestion',
    wish: {
      label: 'What would you keep doing, even if AI did it faster?',
      placeholder: "[ I'd still... ]",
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
    chapters: 'Chapters',
    pause: 'Pause',
    resume: 'Go on',
    forward: 'Next',
    otherLang: 'Español',
    closing: 'A story by Damián Sire',
    poke: 'Poke him'
  },
  es: {
    role: 'Developer. Resuelvo problemas y creo cosas.',
    talks: 'Charlas',
    play: 'Enviar',
    again: 'Volver a jugar',
    home: 'Volver al principio',
    contact: 'Escribime por LinkedIn',
    feedback: 'Abrí un PR o dejá una sugerencia',
    wish: {
      label: '¿Qué seguirías haciendo aunque la IA lo haga más rápido?',
      placeholder: '[ Seguiría... ]',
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
    chapters: 'Capítulos',
    pause: 'Pausa',
    resume: 'Seguir',
    forward: 'Siguiente',
    otherLang: 'English',
    closing: 'Una historia de Damián Sire',
    poke: 'Tocarlo'
  }
};
