
const $ = id => document.getElementById(id);
const storageKey = 'kapi-english-v1';
const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const empty = () => ({
    profile: null,
    xp: 0,
    days: {},
    words: [],
    lessons: 0,
    games: 0,
    voice: 0,
    review: {}
});

function readLocal() {
    try {
        return {...empty(), ...JSON.parse(localStorage.getItem(storageKey) || '{}')};
    } catch {
        return empty();
    }
}

let state = readLocal();

function save() {
    if (window.kapiAccounts?.active) {
        window.kapiAccounts.save(state);
        return;
    }

    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
        $('goal-text').textContent = 'No se ha podido guardar el progreso local.';
    }
}

function dayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

function dateAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
}

function dayNumber() {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

function level() {
    return levels.includes(state.profile?.level) ? state.profile.level : 'A1';
}

function shuffle(items) {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function element(tag, text, cls) {
    const el = document.createElement(tag);

    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;

    return el;
}

function button(text, fn, cls = 'btn btn-primary') {
    const b = element('button', text, cls);
    b.type = 'button';
    b.onclick = fn;
    return b;
}

const data = {
    A1: {
        words: [
            ['door', 'puerta'],
            ['apple', 'manzana'],
            ['house', 'casa'],
            ['water', 'agua'],
            ['book', 'libro'],
            ['chair', 'silla'],
            ['bread', 'pan'],
            ['school', 'escuela'],
            ['friend', 'amigo'],
            ['coffee', 'café'],
            ['window', 'ventana'],
            ['table', 'mesa']
        ],
        phrases: [
            ['Hello, my name is Kapi.', 'Hola, me llamo Kapi.'],
            ['I am a student.', 'Soy estudiante.'],
            ['I would like some water.', 'Me gustaría un poco de agua.'],
            ['Where is the station?', '¿Dónde está la estación?']
        ],
        grammar: [
            ['I ___ a student.', ['am','is','are'], 'am', 'Con I se usa am.'],
            ['She ___ happy.', ['am','is','are'], 'is', 'Con she se usa is.'],
            ['He ___ two dogs.', ['have','has','having'], 'has', 'Con he usamos has.']
        ]
    },

    A2: {
        words: [
            ['journey','viaje'],
            ['ticket','billete'],
            ['meeting','reunión'],
            ['weather','tiempo atmosférico'],
            ['receipt','recibo'],
            ['neighbour','vecino'],
            ['breakfast','desayuno'],
            ['airport','aeropuerto'],
            ['borrow','pedir prestado'],
            ['usually','normalmente'],
            ['arrive','llegar'],
            ['cheap','barato']
        ],
        phrases: [
            ['I usually go to work by bus.', 'Normalmente voy al trabajo en autobús.'],
            ['Could you help me, please?', '¿Podrías ayudarme, por favor?'],
            ['I visited my friend yesterday.', 'Visité a mi amigo ayer.'],
            ['How much does this ticket cost?', '¿Cuánto cuesta este billete?']
        ],
        grammar: [
            ['Yesterday I ___ to school.', ['go','went','going'], 'went', 'Went es el pasado de go.'],
            ['There ___ two apples.', ['is','are','am'], 'are', 'Con plural utilizamos are.'],
            ['This bag is ___ than mine.', ['cheap','cheaper','cheapest'], 'cheaper', 'Usamos el comparativo con than.']
        ]
    },

    B1: {
        words: [
            ['although','aunque'],
            ['deadline','fecha límite'],
            ['improve','mejorar'],
            ['advice','consejo'],
            ['reliable','fiable'],
            ['experience','experiencia'],
            ['achievement','logro'],
            ['avoid','evitar'],
            ['instead','en lugar de'],
            ['opportunity','oportunidad'],
            ['effort','esfuerzo'],
            ['habit','hábito']
        ],
        phrases: [
            ['I have been learning English for two years.', 'Llevo dos años aprendiendo inglés.'],
            ['If I had more time, I would travel.', 'Si tuviera más tiempo, viajaría.'],
            ['Could you explain what you mean?', '¿Podrías explicar qué quieres decir?']
        ],
        grammar: [
            ['I have lived here ___ 2020.', ['since','for','during'], 'since', 'Since introduce el momento de inicio.'],
            ['If I had time, I ___ travel.', ['will','would','can'], 'would', 'En el segundo condicional usamos would.'],
            ['The book ___ written in 1990.', ['was','has','were'], 'was', 'La pasiva en pasado usa was o were más participio.']
        ]
    },

    B2: {
        words: [
            ['outcome','resultado'],
            ['drawback','inconveniente'],
            ['approach','enfoque'],
            ['awareness','conciencia'],
            ['overcome','superar'],
            ['efficient','eficiente'],
            ['assume','suponer'],
            ['demand','demanda'],
            ['evidence','pruebas'],
            ['maintain','mantener'],
            ['benefit','beneficio'],
            ['accurate','preciso']
        ],
        phrases: [
            ['I wish I had studied harder.', 'Ojalá hubiera estudiado más.'],
            ['We need to take several factors into account.', 'Tenemos que tener en cuenta varios factores.'],
            ['Despite the difficulties, we succeeded.', 'A pesar de las dificultades, lo conseguimos.']
        ],
        grammar: [
            ['If I had known, I ___ helped.', ['would have','will have','would'], 'would have', 'El tercer condicional usa would have + participio.'],
            ['I wish I ___ more time.', ['have','had','will have'], 'had', 'Wish + pasado expresa un deseo sobre el presente.'],
            ['She suggested ___ earlier.', ['leave','leaving','to leave'], 'leaving', 'Suggest admite un verbo en -ing.']
        ]
    },

    C1: {
        words: [
            ['subtle','sutil'],
            ['feasible','viable'],
            ['compelling','convincente'],
            ['undermine','debilitar'],
            ['thorough','exhaustivo'],
            ['ambiguous','ambiguo'],
            ['acknowledge','reconocer'],
            ['convey','transmitir'],
            ['constraint','restricción'],
            ['enhance','potenciar'],
            ['insight','comprensión profunda'],
            ['reluctant','reacio']
        ],
        phrases: [
            ['The proposal is feasible, provided that we have sufficient resources.', 'La propuesta es viable siempre que tengamos recursos suficientes.'],
            ['Rarely have I encountered such a compelling argument.', 'Rara vez he encontrado un argumento tan convincente.'],
            ['We must acknowledge the limitations of our approach.', 'Debemos reconocer las limitaciones de nuestro enfoque.']
        ],
        grammar: [
            ['Rarely ___ such a result.', ['we see','do we see','we do see'], 'do we see', 'Con rarely al principio se usa inversión.'],
            ['I would rather you ___ tomorrow.', ['come','came','will come'], 'came', 'Would rather con otro sujeto usa pasado para preferencias presentes o futuras.'],
            ['Not until then ___ the problem.', ['I understood','did I understand','I did understood'], 'did I understand', 'Not until al inicio exige inversión.']
        ]
    },

    C2: {
        words: [
            ['ubiquitous','omnipresente'],
            ['inadvertently','sin querer'],
            ['quintessential','por excelencia'],
            ['nuanced','matizado'],
            ['discrepancy','discrepancia'],
            ['meticulous','meticuloso'],
            ['unprecedented','sin precedentes'],
            ['conundrum','dilema difícil'],
            ['tenuous','poco sólido'],
            ['exacerbate','agravar'],
            ['cogent','contundente'],
            ['mitigate','mitigar']
        ],
        phrases: [
            ['The apparent discrepancy stems from a tenuous assumption.', 'La aparente discrepancia surge de una suposición poco sólida.'],
            ['Were it not for her meticulous research, we would have overlooked the issue.', 'De no ser por su investigación meticulosa, habríamos pasado por alto el problema.'],
            ['The argument is cogent, albeit somewhat overstated.', 'El argumento es contundente, aunque algo exagerado.']
        ],
        grammar: [
            ['Be that as it ___, we must proceed.', ['is','may','will'], 'may', 'Be that as it may significa sea como sea.'],
            ['So compelling ___ the argument that everyone agreed.', ['was','it was','were'], 'was', 'So + adjetivo al inicio puede introducir inversión.'],
            ['Had they acted sooner, the problem might ___.', ['have been avoided','be avoid','have avoid'], 'have been avoided', 'En este condicional usamos might have + participio; en pasiva, been avoided.']
        ]
    }
};

const themes = {
    Viajes: [
        ['train:tren','hotel:hotel','street:calle'],
        ['luggage:equipaje','departure:salida','reservation:reserva'],
        ['destination:destino','delay:retraso','accommodation:alojamiento'],
        ['itinerary:itinerario','connecting flight:vuelo de conexión','customs:aduana'],
        ['layover:escala','travel advisory:aviso de viaje','reimbursement:reembolso'],
        ['repatriation:repatriación','contingency:imprevisto','disembark:desembarcar']
    ],

    Trabajo: [
        ['job:trabajo','desk:escritorio','computer:ordenador'],
        ['interview:entrevista','colleague:compañero','salary:salario'],
        ['employment:empleo','qualification:cualificación','responsibility:responsabilidad'],
        ['workload:carga de trabajo','negotiation:negociación','stakeholder:parte interesada'],
        ['accountability:rendición de cuentas','turnover:rotación de personal','incentive:incentivo'],
        ['due diligence:diligencia debida','redundancy:supresión de puesto','grievance:reclamación']
    ],

    Conversación: [
        ['hello:hola','thanks:gracias','please:por favor'],
        ['invite:invitar','agree:estar de acuerdo','promise:prometer'],
        ['opinion:opinión','suggest:sugerir','explain:explicar'],
        ['persuade:persuadir','interrupt:interrumpir','clarify:aclarar'],
        ['rapport:buena sintonía','articulate:expresar con claridad','tactful:diplomático'],
        ['banter:bromas amistosas','rebuttal:refutación','euphemism:eufemismo']
    ]
};

function words() {
    const themed = themes[state.profile?.goal]?.[levels.indexOf(level())] || [];
    return [...themed.map(x => x.split(':')), ...data[level()].words];
}

function dueWords() {
    return Object.values(state.review || {}).filter(w =>
        w.due <= dayKey() &&
        (!w.level || levels.indexOf(w.level) <= levels.indexOf(level()))
    );
}

function trackWord(pair, correct) {
    state.review ||= {};

    const old = state.review[pair[0]] || {box: 0};

    const box = correct
        ? (old.last === dayKey() && old.box > 0 ? old.box : Math.min(5, old.box + 1))
        : 0;

    const intervals = [0, 1, 3, 7, 14, 30];

    state.review[pair[0]] = {
        en: pair[0],
        es: pair[1],
        box,
        last: dayKey(),
        due: dayKey(dateAgo(-intervals[box])),
        level: old.level || level()
    };
}

function practicePool() {
    const pool = new Map(words().map(w => [w[0], w]));

    dueWords().forEach(w => pool.set(w.en, [w.en, w.es]));

    return [...pool.values()];
}

function addProgress(key, xp, practiced = []) {
    if (!state.profile) return;

    const today = dayKey();
    const d = state.days[today] ||= {xp: 0, activities: 0, done: []};

    if (!d.done.includes(key)) {
        const firstVoice = key.startsWith('voice:') &&
            !d.done.some(k => k.startsWith('voice:'));

        d.done.push(key);
        d.xp += xp;
        state.xp += xp;
        d.activities++;

        if (key === 'lesson') state.lessons++;
        if (key === 'match' || key === 'quick') state.games++;
        if (firstVoice) state.voice++;
    }

    for (const pair of practiced) {
        if (!state.words.some(w => w[0] === pair[0])) {
            state.words.push(pair);
        }
    }

    save();
    renderHome();
}

function streak() {
    let n = 0;
    let offset = state.days[dayKey()]?.activities ? 0 : 1;

    while (state.days[dayKey(dateAgo(offset+n))]?.activities) {
        n++;
    }

    return n;
}

function renderHome() {
    const p = state.profile;
    const d = state.days[dayKey()];
    const goal = Math.ceil((p?.minutes || 5) / 5);
    const completed = d?.activities || 0;

    $('welcome').textContent = p ? `¡Hola, ${p.name}!` : '¡Hola! Soy Kapi.';

    $('hero-level').textContent = p
        ? `NIVEL ${level()} · ${p.goal.toUpperCase()}`
        : 'TU PRIMER PASO';

    $('hero-message').textContent = p
        ? `Hoy practicaremos ${p.goal.toLowerCase()}. Tienes ${dueWords().length} palabras pendientes de repaso.`
        : 'Vamos a preparar tus primeras clases.';

    $('hero-action').textContent = p
        ? (d?.done.includes('lesson') ? 'Repasar clase de hoy' : 'Empezar clase diaria')
        : 'Crear mi perfil';

    $('top-xp').textContent = `${state.xp} XP`;
    $('top-streak').textContent = `${streak()} días de racha`;

    $('today-label').textContent = new Date().toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    $('goal-title').textContent = p
        ? `Objetivo diario: ${p.minutes} min aprox.`
        : 'Tu objetivo diario';

    $('goal-text').textContent = p
        ? `${Math.min(completed,goal)} de ${goal} actividades objetivo (aprox. 5 min cada una).`
        : 'Crea tu perfil para empezar.';

    $('goal-progress').value = Math.min(100, completed / goal * 100);
}

let lesson = [];
let li = 0;
let ls = 0;
let lessonWords = [];
let answered = false;
let lessonDay = '';

let game = [];
let selected = null;
let matched = new Set();

let currentPhrase = null;
let phraseIndex = -1;
let recognition = null;

let quick = [];
let qi = 0;
let qs = 0;
let quickWords = [];

function resetExercises() {
    lesson = [];
    game = [];
    quick = [];
    currentPhrase = null;
    phraseIndex = -1;
    quickPanel.hidden = true;
}

function show(page) {
    if (['leccion','voz','juegos','progreso'].includes(page) && !state.profile) {
        page = 'perfil';
        $('profile-status').textContent = 'Crea tu perfil primero.';
    }

    if (page !== 'voz' && recognition) recognition.abort();

    document.querySelectorAll('.page').forEach(el => {
        el.hidden = el.id !== page;
    });

    document.querySelectorAll('.nav-link').forEach(el => {
        el.classList.toggle('active', el.dataset.page === page);

        if (el.dataset.page === page) {
            el.setAttribute('aria-current', 'page');
        } else {
            el.removeAttribute('aria-current');
        }
    });

    if (page === 'inicio') renderHome();

    if (page === 'leccion' && (!lesson.length || lessonDay !== dayKey())) {
        startLesson();
    }

    if (page === 'voz' && !currentPhrase) setPhrase();
    if (page === 'juegos' && !game.length) startGame();
    if (page === 'progreso') renderProgress();

    $('contenido').focus({preventScroll: true});
    window.scrollTo(0,0);
}

document.querySelectorAll('[data-page]').forEach(b => {
    b.onclick = () => show(b.dataset.page);
});

document.querySelectorAll('[data-go]').forEach(b => {
    b.onclick = () => show(b.dataset.go);
});

document.querySelector('.brand').onclick = e => {
    e.preventDefault();
    show('inicio');
};

$('hero-action').onclick = () => {
    show(state.profile ? 'leccion' : 'perfil');
};

for (const lv of levels.slice(3)) {
    const o = element('option',
        `${lv} · ${lv === 'B2' ? 'Intermedio alto' : lv === 'C1' ? 'Avanzado' : 'Dominio muy avanzado'}`
    );

    o.value = lv;
    $('nivel').append(o);
}

$('placement').querySelector('.muted').textContent =
    'Hasta 18 preguntas adaptativas. Resultado orientativo, no certificado oficial.';

function populate() {
    const p = state.profile;

    if (!p) {
        $('profile-form').reset();
        return;
    }

    $('nombre').value = p.name;
    $('nivel').value = level();
    $('objetivo').value = p.goal;
    $('minutos').value = p.minutes;
    $('acento').value = p.accent;
}

function setProfile() {
    const old = state.profile;

    state.profile = {
        ...old,
        name: $('nombre').value.trim(),
        level: $('nivel').value,
        goal: $('objetivo').value,
        minutes: Number($('minutos').value),
        accent: $('acento').value
    };

    if (!old || old.level !== state.profile.level || old.goal !== state.profile.goal) {
        resetExercises();
    }

    save();
    renderHome();
    $('profile-status').textContent = 'Perfil guardado.';
}

$('save-only').onclick = () => {
    if (!$('profile-form').reportValidity() || !$('nombre').value.trim()) return;

    setProfile();
    $('placement').hidden = true;
    show('inicio');
};

$('profile-form').onsubmit = e => {
    e.preventDefault();

    if (!$('nombre').value.trim()) return;

    setProfile();
    startTest();
};

function questionUI(target, q, callback) {
    target.replaceChildren(element('h3', q[0], 'question'));

    const options = element('div', undefined, 'options');

    q[1].forEach(value => {
        const b = button(value, () => callback(value, b, options), 'option');
        options.append(b);
    });

    target.append(options);
}

const test = {
    A1: [
        ['¿Qué significa door?', ['puerta','mesa','perro'], 'puerta'],
        ['I ___ happy.', ['is','am','are'], 'am'],
        ['¿Qué significa apple?', ['naranja','manzana','pan'], 'manzana']
    ],

    A2: [
        ['¿Qué significa yesterday?', ['mañana','ayer','ahora'], 'ayer'],
        ['Last week she ___ home.', ['go','went','goes'], 'went'],
        ['This car is ___ than mine.', ['fast','faster','fastest'], 'faster']
    ],

    B1: [
        ['I have known him ___ 2019.', ['for','during','since'], 'since'],
        ['If I had time, I ___ study.', ['would','will','am'], 'would'],
        ['¿Qué significa although?', ['porque','aunque','además'], 'aunque']
    ],

    B2: [
        ['I wish I ___ more time.', ['had','have','will have'], 'had'],
        ['If you had called, I ___ answered.', ['would have','will have','would'], 'would have'],
        ['¿Qué significa drawback?', ['ventaja','inconveniente','resultado'], 'inconveniente']
    ],

    C1: [
        ['Rarely ___ such a result.', ['we see','do we see','we do see'], 'do we see'],
        ['Not until then ___ the issue.', ['I understood','did I understand','I did understood'], 'did I understand'],
        ['¿Qué significa undermine?', ['reforzar','debilitar','explicar'], 'debilitar']
    ],

    C2: [
        ['Be that as it ___, we must continue.', ['is','may','will'], 'may'],
        ['Had I known, I ___ differently.', ['would have acted','will act','would act yesterday'], 'would have acted'],
        ['¿Qué significa tenuous en a tenuous argument?', ['poco sólido','detallado','irrefutable'], 'poco sólido']
    ]
};

let ti = 0;
let tq = 0;
let ts = 0;
let total = 0;
let totalCorrect = 0;

function startTest() {
    ti = 0;
    tq = 0;
    ts = 0;
    total = 0;
    totalCorrect = 0;

    $('placement').hidden = false;
    renderTest();
    $('placement').scrollIntoView({block: 'start'});
}

function finishTest(result) {
    state.profile.level = result;

    state.profile.placement = {
        date: dayKey(),
        correct: totalCorrect,
        questions: total
    };

    $('nivel').value = result;

    resetExercises();
    save();
    renderHome();

    $('test-content').replaceChildren(
        element('h3', `Nivel sugerido: ${result}`),
        element('p', `${totalCorrect} de ${total} aciertos. Kapi adaptará tus ejercicios. Puedes cambiar el nivel en tu perfil.`),
        button('Ir a mi plan', () => show('inicio'))
    );
}

function renderTest() {
    const lv = levels[ti];
    const q = test[lv][tq];

    questionUI($('test-content'), [q[0], shuffle(q[1]), q[2]], v => {
        total++;
        tq++;

        if (v === q[2]) {
            ts++;
            totalCorrect++;
        }

        if (tq === 3) {
            if (ts < 2) {
                finishTest(levels[Math.max(0, ti - 1)]);
                return;
            }

            if (ti === 5) {
                finishTest('C2');
                return;
            }

            ti++;
            tq = 0;
            ts = 0;
        }

        renderTest();
    });

    $('test-content').prepend(
        element('p', `Bloque ${lv} · Pregunta ${tq+1}/3`, 'muted')
    );
}

function wordQuestion(pair, pool, reverse = false) {
    const side = reverse ? 0 : 1;
    const answer = pair[side];

    const wrong = shuffle(
        [...new Set(pool.map(w => w[side]).filter(w => w !== answer))]
    ).slice(0,2);

    return [
        reverse
            ? `¿Cómo se dice “${pair[1]}” en inglés?`
            : `¿Qué significa “${pair[0]}”?`,
        shuffle([answer, ...wrong]),
        answer,
        `${pair[0]} significa ${pair[1]}.`,
        pair
    ];
}

function startLesson() {
    const pool = practicePool();
    const base = words();

    const offset = (dayNumber() * 3) % base.length;
    const due = dueWords().map(w => [w.en, w.es]);

    const daily = Array.from({
        length: base.length
    }, (_, i) => base[(offset+i) % base.length]);

    const chosen = [...new Map(
        [...due, ...daily].map(w => [w[0], w])
    ).values()].slice(0,3);

    const grammar = data[level()].grammar;
    const g = dayNumber() % grammar.length;

    lesson = chosen.map((w, i) => wordQuestion(w, pool, i === 2));

    lesson.push(grammar[g], grammar[(g+1) % grammar.length]);

    lessonDay = dayKey();
    li = 0;
    ls = 0;
    lessonWords = [];

    renderLesson();
}

function renderLesson() {
    answered = false;

    $('lesson-subtitle').textContent =
        `Nivel ${level()} · ${state.profile.goal} · ${lesson.length} ejercicios`;

    $('lesson-counter').textContent =
        `Ejercicio ${Math.min(li+1,lesson.length)} de ${lesson.length}`;

    $('lesson-score').textContent = `${ls} aciertos`;
    $('lesson-progress').value = li / lesson.length * 100;
    $('lesson-feedback').textContent = '';
    $('lesson-feedback').className = 'feedback';
    $('lesson-next').hidden = true;

    if (li === lesson.length) {
        addProgress('lesson', ls * 10, lessonWords);

        $('lesson-content').replaceChildren(
            element('h2', '¡Clase terminada!'),
            element('p', `${ls} de ${lesson.length} aciertos. Repasaremos las palabras que te han costado.`),
            button('Repasar otra vez', startLesson, 'btn btn-outline')
        );

        return;
    }

    const q = lesson[li];

    questionUI($('lesson-content'), q, (v, b, options) => {
        if (answered) return;

        answered = true;
        const correct = v === q[2];

        if (correct) {
            ls++;

            if (q[4]) lessonWords.push(q[4]);
        }

        if (q[4]) {
            trackWord(q[4], correct);
            save();
        }

        for (const opt of options.children) {
            opt.disabled = true;

            if (opt.textContent === q[2]) {
                opt.classList.add('correct');
            }
        }

        if (!correct) b.classList.add('wrong');

        $('lesson-score').textContent = `${ls} aciertos`;

        $('lesson-feedback').className =
            'feedback ' + (correct ? 'good' : 'bad');

        $('lesson-feedback').textContent =
            (correct ? '¡Muy bien! ' : 'Casi. ') + q[3];

        $('lesson-next').hidden = false;
        $('lesson-next').focus();
    });
}

$('lesson-next').onclick = () => {
    if (answered) {
        li++;
        renderLesson();
    }
};

function startGame() {
    game = shuffle(practicePool()).slice(0,5);
    matched = new Set();
    selected = null;

    $('match-feedback').textContent = '';
    $('match-feedback').className = 'feedback';
    $('match-score').textContent = `0/${game.length} parejas`;

    for (const [id, index] of [['english-cards',0],['spanish-cards',1]]) {
        $(id).replaceChildren();

        shuffle(game).forEach(pair => {
            const b = button(pair[index], () => match(b), 'match-card');

            b.dataset.word = pair[0];
            b.dataset.side = String(index);
            b.setAttribute('aria-pressed','false');

            $(id).append(b);
        });
    }
}

function match(b) {
    if (b.disabled) return;

    if (!selected || selected.dataset.side === b.dataset.side) {
        if (selected) {
            selected.classList.remove('selected');
            selected.setAttribute('aria-pressed','false');
        }

        if (selected === b) {
            selected = null;
            return;
        }

        selected = b;
        b.classList.add('selected');
        b.setAttribute('aria-pressed','true');

        return;
    }

    const correct = selected.dataset.word === b.dataset.word;

    const en = selected.dataset.side === '0'
        ? selected.dataset.word
        : b.dataset.word;

    trackWord(game.find(w => w[0] === en), correct);
    save();

    selected.classList.remove('selected');
    selected.setAttribute('aria-pressed','false');

    $('match-feedback').className =
        'feedback ' + (correct ? 'good' : 'bad');

    if (correct) {
        for (const x of [selected,b]) {
            x.classList.add('done');
            x.disabled = true;
        }

        matched.add(b.dataset.word);

        $('match-score').textContent =
            `${matched.size}/${game.length} parejas`;

        $('match-feedback').textContent = '¡Pareja correcta!';

        if (matched.size === game.length) {
            $('match-feedback').textContent = '¡Has encontrado todas las parejas!';
            addProgress('match',30,game);
        }
    } else {
        $('match-feedback').textContent = 'No son pareja. Inténtalo otra vez.';
    }

    selected = null;
}

$('restart-game').onclick = startGame;

const quickPanel = element('div', undefined, 'card');
quickPanel.hidden = true;

const quickContent = element('div');
const quickIntro = element('div', undefined, 'card');

quickIntro.append(
    element('h2', 'Traducción rápida'),
    element('p', 'Traduce cinco palabras de tu nivel.'),
    button('Empezar reto', startQuick)
);

$('juegos').append(quickIntro, quickPanel);
quickPanel.append(quickContent);

function startQuick() {
    quick = shuffle(practicePool()).slice(0,5);
    qi = 0;
    qs = 0;
    quickWords = [];

    quickPanel.hidden = false;

    renderQuick();

    quickPanel.scrollIntoView({block:'start'});
}

function renderQuick() {
    if (qi === quick.length) {
        addProgress('quick', qs * 10, quickWords);

        quickContent.replaceChildren(
            element('h3', `Reto terminado: ${qs}/${quick.length}`),
            button('Otra partida', startQuick)
        );

        return;
    }

    const q = wordQuestion(quick[qi], practicePool(), qi % 2 === 1);

    questionUI(quickContent, q, (v, b, options) => {
        const correct = v === q[2];

        if (correct) {
            qs++;
            quickWords.push(q[4]);
        }

        trackWord(q[4], correct);
        save();

        for (const opt of options.children) {
            opt.disabled = true;

            if (opt.textContent === q[2]) {
                opt.classList.add('correct');
            }
        }

        if (!correct) b.classList.add('wrong');

        quickContent.append(
            element('p', q[3], 'feedback ' + (correct ? 'good' : 'bad')),
            button('Siguiente', () => {
                qi++;
                renderQuick();
            })
        );
    });

    quickContent.prepend(
        element('p', `Palabra ${qi+1} de ${quick.length}`, 'muted')
    );
}

function setPhrase() {
    const p = data[level()].phrases;

    phraseIndex = (phraseIndex+1) % p.length;
    currentPhrase = p[phraseIndex];

    $('voice-level').textContent = level();
    $('voice-phrase').textContent = currentPhrase[0];
    $('voice-translation').textContent = currentPhrase[1];

    $('spoken').value = '';
    $('voice-feedback').textContent = '';
    $('voice-status').textContent = '';
}

$('next-voice').onclick = () => {
    if (recognition) recognition.abort();

    setPhrase();
};

$('listen').onclick = () => {
    if (!('speechSynthesis' in window)) {
        $('voice-status').textContent = 'La voz no está disponible en este navegador.';
        return;
    }

    speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(currentPhrase[0]);

    u.lang = state.profile?.accent || 'en-GB';
    u.rate = .8;

    const mascot = document.querySelector('.voice-mascot');

    u.onstart = () => mascot.classList.add('talking');
    u.onend = () => mascot.classList.remove('talking');
    u.onerror = () => mascot.classList.remove('talking');

    speechSynthesis.speak(u);
};

$('record').onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SR) {
        $('voice-status').textContent = 'Micrófono no disponible. Escribe la frase debajo.';
        return;
    }

    if (recognition) {
        recognition.stop();
        return;
    }

    try {
        recognition = new SR();
        recognition.lang = state.profile?.accent || 'en-GB';
        recognition.interimResults = false;

        recognition.onstart = () => {
            $('record').textContent = 'Detener micrófono';
            $('voice-status').textContent = 'Escuchando…';
        };

        recognition.onresult = e => {
            $('spoken').value = e.results[0][0].transcript;
            $('voice-status').textContent = 'Frase reconocida. Pulsa Comprobar frase.';
        };

        recognition.onerror = e => {
            $('voice-status').textContent = `No se pudo reconocer la voz (${e.error}).`;
        };

        recognition.onend = () => {
            recognition = null;
            $('record').textContent = 'Activar micrófono';
        };

        recognition.start();

    } catch {
        recognition = null;
        $('voice-status').textContent = 'No se pudo iniciar el micrófono.';
    }
};

const normalize = s => s.toLowerCase()
    .replace(/[^a-z0-9 ]/g,'')
    .trim()
    .replace(/\s+/g,' ');

$('check-voice').onclick = () => {
    const typed = $('spoken').value.trim();
    const fb = $('voice-feedback');

    if (!typed) {
        fb.textContent = 'Habla o escribe primero.';
        return;
    }

    const correct = normalize(typed) === normalize(currentPhrase[0]);

    fb.className = 'feedback ' + (correct ? 'good' : 'bad');

    fb.textContent = correct
        ? '¡Bien! El texto coincide con la frase de ejemplo.'
        : `Revisa la frase: ${currentPhrase[0]}`;

    if (correct) {
        addProgress('voice:' + currentPhrase[0],15);
    }
};

function renderProgress() {
    const target = $('progress-stats');

    target.replaceChildren();

    for (const [label,value] of [
        ['Nivel', level()],
        ['Experiencia', `${state.xp} XP`],
        ['Racha', `${streak()} días`],
        ['Palabras practicadas', state.words.length],
        ['Clases registradas', state.lessons],
        ['Juegos registrados', state.games],
        ['Días de práctica oral', state.voice],
        ['Repasos pendientes', dueWords().length]
    ]) {
        const card = element('div', undefined, 'card');

        card.append(
            element('span', label, 'muted'),
            element('strong', value, 'stat-value')
        );

        target.append(card);
    }

    $('known-words').replaceChildren();

    if (!state.words.length) {
        $('known-words').append(
            element('p', 'Todavía no has practicado vocabulario.', 'muted')
        );
    }

    state.words.forEach(w => {
        $('known-words').append(
            element('span', `${w[0]} · ${w[1]}`, 'tag')
        );
    });

    $('week-history').replaceChildren();

    for (let i = 6; i >= 0; i--) {
        const date = dateAgo(i);
        const d = element('div', undefined, 'day');

        d.append(
            element('span', date.toLocaleDateString('es-ES', {
                weekday:'short'
            })),
            element('strong', `${state.days[dayKey(date)]?.xp || 0} XP`)
        );

        $('week-history').append(d);
    }
}

function replaceLearningState(next) {
    if (recognition) recognition.abort();

    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
    }

    state = {...empty(), ...next};

    resetExercises();

    $('placement').hidden = true;
    $('test-content').replaceChildren();
    $('profile-status').textContent = '';

    populate();
    renderHome();

    show(state.profile ? 'inicio' : 'perfil');
}

window.kapiLearning = {
    empty,
    replace: replaceLearningState,
    get: () => state,
    readLocal
};

document.querySelector('footer').textContent =
    'Kapi English · Versión 0.3 · Hecho por Daniel González Roca';

populate();
renderHome();
show('inicio');
