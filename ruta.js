
(() => {
    const units = {
        A1: [
            ['Conversación','Presentarte','name:nombre|age:edad|city:ciudad','I am from Spain.','Soy de España.'],
            ['Viajes','En la estación','bus:autobús|map:mapa|station:estación','Where is the bus station?','¿Dónde está la estación de autobuses?'],
            ['Trabajo','En clase y en el trabajo','teacher:profesor|office:oficina|lesson:lección','I work in an office.','Trabajo en una oficina.']
        ],
        A2: [
            ['Conversación','Rutinas diarias','wake up:despertarse|early:temprano|weekend:fin de semana','I wake up early every day.','Me despierto temprano todos los días.'],
            ['Viajes','En el hotel','room:habitación|key:llave|reception:recepción','I have booked a room for two nights.','He reservado una habitación para dos noches.'],
            ['Trabajo','Organizar el día','schedule:horario|task:tarea|break:descanso','I finished my work before lunch.','Terminé mi trabajo antes de comer.']
        ],
        B1: [
            ['Conversación','Dar tu opinión','agree:estar de acuerdo|reason:motivo|point of view:punto de vista','I agree with you to some extent.','Estoy de acuerdo contigo hasta cierto punto.'],
            ['Viajes','Resolver problemas','refund:reembolso|cancel:cancelar|available:disponible','Could you tell me why the flight was cancelled?','¿Podrías decirme por qué se canceló el vuelo?'],
            ['Trabajo','Entrevista laboral','strength:fortaleza|skill:habilidad|candidate:candidato','I am looking for an opportunity to improve my skills.','Busco una oportunidad para mejorar mis habilidades.']
        ],
        B2: [
            ['Conversación','Argumentar','claim:afirmación|counterargument:contraargumento|assumption:suposición','Although I understand your point, I disagree.','Aunque entiendo tu punto de vista, no estoy de acuerdo.'],
            ['Viajes','Imprevistos','disruption:interrupción|compensation:compensación|alternative:alternativa','Had we left earlier, we would have caught the train.','Si hubiéramos salido antes, habríamos cogido el tren.'],
            ['Trabajo','Negociar','proposal:propuesta|agreement:acuerdo|trade-off:contrapartida','We should consider the long-term implications.','Deberíamos considerar las implicaciones a largo plazo.']
        ],
        C1: [
            ['Conversación','Matices y debate','implication:implicación|concession:concesión|stance:postura','It would be misleading to draw such a conclusion.','Sería engañoso sacar semejante conclusión.'],
            ['Viajes','Reclamaciones formales','entitlement:derecho|inconvenience:molestia|liability:responsabilidad legal','I would appreciate it if you could look into this matter.','Agradecería que pudiera investigar este asunto.'],
            ['Trabajo','Comunicación profesional','briefing:sesión informativa|scope:alcance|leverage:aprovechar','The outcome hinges on our ability to collaborate.','El resultado depende de nuestra capacidad de colaborar.']
        ],
        C2: [
            ['Conversación','Precisión expresiva','equivocal:equívoco|inference:inferencia|connotation:connotación','The distinction is subtle, yet by no means insignificant.','La distinción es sutil, pero en absoluto insignificante.'],
            ['Viajes','Situaciones complejas','redress:reparación|jurisdiction:jurisdicción|exemption:exención','Notwithstanding the inconvenience, we appreciate your assistance.','A pesar de las molestias, agradecemos su ayuda.'],
            ['Trabajo','Persuasión avanzada','scrutiny:escrutinio|precedent:precedente|discretion:discreción','The proposal warrants closer scrutiny before any decision is made.','La propuesta merece un examen más detenido antes de tomar una decisión.']
        ]
    };

    const page = element('section', undefined, 'page');
    page.id = 'ruta';
    page.hidden = true;

    $('contenido').append(page);

    const nav = button('▤  Mi ruta', openRoute, 'nav-link');

    nav.dataset.page = 'ruta';

    document.querySelector('.sidebar').insertBefore(
        nav,
        document.querySelector('.side-note')
    );

    const home = element('div', undefined, 'card');

    home.append(
        element('h2','Tu ruta de aprendizaje'),
        element('p','Aprende por unidades, escucha a Kapi y construye frases.'),
        button('Ver mi ruta', openRoute)
    );

    $('inicio').append(home);

    function openRoute() {
        if (!state.profile) {
            show('perfil');
            return;
        }

        show('ruta');
        renderRoute();
    }

    function getUnits() {
        const list = units[level()].map((u,i) => ({
            id: level() + '-' + i,
            topic: u[0],
            title: u[1],
            words: u[2].split('|').map(w => w.split(':')),
            en: u[3],
            es: u[4]
        }));

        return list.sort((a,b) =>
            Number(b.topic === state.profile.goal) -
            Number(a.topic === state.profile.goal)
        );
    }

    function renderRoute() {
        const list = getUnits();
        const done = state.units || {};

        const progress = element('progress');

        progress.max = list.length;

        progress.value = list.filter(
            u => done[u.id]?.passed
        ).length;

        progress.setAttribute('aria-label','Unidades superadas');

        page.replaceChildren(
            element('p','TU CAMINO CON KAPI','eyebrow'),
            element('h1','Mi ruta de aprendizaje'),
            element('p',`Nivel ${level()} · ${progress.value}/${progress.max} unidades superadas`,'muted'),
            progress
        );

        list.forEach((unit,i) => {
            const previous = list.slice(0,i).every(
                u => done[u.id]?.passed
            );

            const passed = Boolean(done[unit.id]?.passed);

            const card = element('article',undefined,'card');

            const start = button(
                passed ? 'Repasar unidad' : previous ? 'Empezar unidad' : 'Bloqueada',
                () => startUnit(unit),
                passed ? 'btn btn-outline' : 'btn btn-primary'
            );

            start.disabled = !passed && !previous;

            card.append(
                element('span',`Unidad ${i+1} · ${unit.topic}`,'tag'),
                element('h2',unit.title),
                element('p',passed
                    ? `Superada · Mejor resultado: ${done[unit.id].best}/5`
                    : '3 palabras, 1 escucha y 1 frase para ordenar.'),
                start
            );

            page.append(card);
        });
    }

    function speak(text, status) {
        if (!('speechSynthesis' in window)) {
            status.textContent = 'Audio no disponible. Texto: ' + text;
            return;
        }

        speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);

        speech.lang = state.profile?.accent || 'en-GB';
        speech.rate = .8;

        speech.onerror = () => {
            status.textContent = 'Audio no disponible. Texto: ' + text;
        };

        speechSynthesis.speak(speech);
    }

    function startUnit(unit) {
        const owner = state;
        const lv = level();

        let step = -1;
        let score = 0;

        const learned = [];
        const pool = getUnits().flatMap(u => u.words);

        const card = element('div',undefined,'card');
        const content = element('div',undefined,'card');
        const feedback = element('p',undefined,'feedback');

        feedback.setAttribute('role','status');

        const next = button('Siguiente', advance);
        const progress = element('progress');

        progress.max = 5;

        progress.setAttribute('aria-label','Progreso de la unidad');

        page.replaceChildren(
            button('Volver a mi ruta',openRoute,'btn btn-outline'),
            element('h1',unit.title),
            progress,
            card
        );

        card.append(content,feedback,next);

        function valid() {
            return state === owner &&
                level() === lv &&
                !!state.profile;
        }

        function advance() {
            if (!valid()) {
                openRoute();
                return;
            }

            step++;
            render();
        }

        function result(correct, explanation) {
            if (!valid()) return;

            if (correct) score++;

            feedback.className =
                'feedback ' + (correct ? 'good' : 'bad');

            feedback.textContent =
                (correct ? '¡Correcto! ' : 'Casi. ') + explanation;

            next.hidden = false;
            next.focus();
        }

        function choose(question, explanation, pair) {
            const [prompt, choices, answer] = question;

            questionUI(content,[prompt,choices,answer],(value,b,options) => {
                if (!valid()) return;

                const correct = value === answer;

                for (const opt of options.children) {
                    opt.disabled = true;

                    if (opt.textContent === answer) {
                        opt.classList.add('correct');
                    }
                }

                if (!correct) b.classList.add('wrong');

                if (pair) {
                    trackWord(pair,correct);

                    if (correct) learned.push(pair);

                    save();
                }

                result(correct,explanation);
            });
        }

        function render() {
            progress.value = Math.max(0,step);

            feedback.textContent = '';
            next.hidden = true;

            content.replaceChildren();

            if (step === -1) {
                content.append(
                    element('h2','Aprende estas palabras')
                );

                unit.words.forEach(pair => {
                    const row = element('div',undefined,'actions');

                    row.append(
                        element('span',`${pair[0]} — ${pair[1]}`),
                        button('Escuchar',() => speak(pair[0],feedback),'btn btn-outline')
                    );

                    content.append(row);
                });

                next.textContent = 'Empezar ejercicios';
                next.hidden = false;

                return;
            }

            next.textContent = 'Siguiente';

            if (step < 3) {
                const pair = unit.words[step];

                choose(
                    wordQuestion(pair,pool,step === 2),
                    `${pair[0]} significa ${pair[1]}.`,
                    pair
                );

            } else if (step === 3) {

                const options = shuffle(
                    getUnits()
                        .filter(u => u.id !== unit.id)
                        .map(u => u.es)
                        .concat(unit.es)
                );

                choose(
                    ['Escucha y elige su traducción.',options,unit.es],
                    `${unit.en} — ${unit.es}`
                );

                content.prepend(
                    button('Escuchar a Kapi',() => speak(unit.en,feedback),'btn btn-outline')
                );

                content.prepend(
                    element('span','Ejercicio de comprensión auditiva','tag')
                );

            } else if (step === 4) {

                const expected = unit.en.replace(/[.,?!]/g,'').split(' ');

                const tokens = shuffle(
                    expected.map((word,id) => ({word,id}))
                );

                const picked = [];

                const sentence = element(
                    'p','Tu frase aparecerá aquí.','question'
                );

                const bank = element('div',undefined,'actions');

                const check = button('Comprobar',() => {
                    check.disabled = true;
                    undo.disabled = true;

                    bank.querySelectorAll('button').forEach(
                        b => b.disabled = true
                    );

                    result(
                        picked.map(t => t.word).join(' ').toLowerCase() ===
                        expected.join(' ').toLowerCase(),
                        unit.en
                    );
                });

                check.disabled = true;

                const refresh = () => {
                    sentence.textContent =
                        picked.map(t => t.word).join(' ') ||
                        'Tu frase aparecerá aquí.';

                    check.disabled = picked.length !== tokens.length;
                    undo.disabled = !picked.length;
                };

                const undo = button('Quitar última palabra',() => {
                    const t = picked.pop();

                    t.btn.disabled = false;

                    refresh();
                },'btn btn-outline');

                undo.disabled = true;

                tokens.forEach(t => {
                    t.btn = button(t.word,() => {
                        picked.push(t);

                        t.btn.disabled = true;

                        refresh();
                    },'btn btn-outline');

                    bank.append(t.btn);
                });

                content.append(
                    element('h2','Ordena la frase'),
                    element('p',unit.es,'muted'),
                    sentence,
                    bank,
                    undo,
                    check
                );

            } else {

                const passed = score >= 4;

                state.units ||= {};

                const old = state.units[unit.id] || {
                    best:0,
                    passed:false
                };

                state.units[unit.id] = {
                    best:Math.max(old.best,score),
                    passed:old.passed || passed
                };

                if (passed && !old.passed) {
                    addProgress('unit:' + unit.id,score*10,learned);
                } else {
                    save();
                }

                content.append(
                    element('h2',passed
                        ? '¡Unidad superada!'
                        : '¡Sigue practicando!'),

                    element('p',`${score}/5 aciertos. Necesitas 4 para superar la unidad.`),

                    element('p',passed && !old.passed
                        ? `Has ganado ${score*10} XP.`
                        : 'Puedes volver a practicar sin sumar XP de nuevo.'),

                    button('Volver a mi ruta',openRoute)
                );
            }
        }

        render();
    }

    document.querySelector('footer').textContent =
        'Kapi English · Versión 0.4 · Hecho por Daniel González Roca';
})();
