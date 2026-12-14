
(() => {
    const api = window.kapiAccounts;
    const originalChat = api.chat;

    const intervals = [0, 1, 3, 7, 14, 30];

    function notebook() {
        state.kapiMistakes ||= [];
        return state.kapiMistakes;
    }

    function today() {
        return dayKey();
    }

    function nextDate(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return dayKey(date);
    }

    function clean(text) {
        return text.toLowerCase()
            .trim()
            .replace(/[.!?]+$/, '')
            .replace(/\s+/g, ' ');
    }

    function saveMistake(original, corrected, explanation) {
        if (!corrected || !original) return;

        if (clean(original) === clean(corrected)) return;

        const errors = notebook();

        const existing = errors.find(e =>
            clean(e.original) === clean(original) &&
            clean(e.corrected) === clean(corrected)
        );

        if (existing) {
            existing.count++;
            existing.box = 0;
            existing.due = today();
            existing.updated = Date.now();
            existing.explanation = explanation;
        } else {
            errors.push({
                original,
                corrected,
                explanation,
                count: 1,
                box: 0,
                due: today(),
                updated: Date.now()
            });
        }

        errors.sort((a, b) => b.updated - a.updated);

        state.kapiMistakes = errors.slice(0, 100);

        save();
    }

    api.chat = async function(body) {
        const owner = state;

        const remember =
            state.mistakeNotebookEnabled === true;

        const result = await originalChat.call(api, body);

        if (
            remember &&
            state === owner &&
            api.active &&
            state.profile &&
            state.mistakeNotebookEnabled &&
            typeof result?.corrected === 'string'
        ) {
            try {
                saveMistake(
                    String(body.message).slice(0, 500),
                    result.corrected.trim().slice(0, 500),
                    String(result.explanation || '').slice(0, 1000)
                );
            } catch (error) {
                console.warn('Error guardando la corrección:', error);
            }
        }

        return result;
    };

    const preference = element('label');

    const rememberCheck = element('input');

    rememberCheck.type = 'checkbox';
    rememberCheck.id = 'remember-errors';

    preference.append(
        rememberCheck,
        document.createTextNode(
            ' Guardar mis correcciones para repasarlas'
        )
    );

    const autoVoice = $('chat-autovoice');

    autoVoice.closest('label').after(preference);

    function syncPreference() {
        rememberCheck.checked =
            state.mistakeNotebookEnabled === true;
    }

    rememberCheck.onchange = () => {
        if (!state.profile) return;

        state.mistakeNotebookEnabled =
            rememberCheck.checked;

        save();
    };

    const chatObserver = new MutationObserver(
        syncPreference
    );

    chatObserver.observe($('conversacion'), {
        attributes: true,
        attributeFilter: ['hidden']
    });

    chatObserver.observe($('app-layout'), {
        attributes: true,
        attributeFilter: ['hidden']
    });

    syncPreference();

    const page = element('section', undefined, 'page');

    page.id = 'errores';
    page.hidden = true;

    $('contenido').append(page);

    const nav = button(
        '▤ Mis errores',
        openNotebook,
        'nav-link'
    );

    nav.dataset.page = 'errores';

    document.querySelector('.sidebar').insertBefore(
        nav,
        document.querySelector('.side-note')
    );

    const home = element('article', undefined, 'card');

    home.append(
        element('h2', 'Aprende de tus errores'),
        element(
            'p',
            'Repasa las correcciones de tus conversaciones con Kapi.'
        ),
        button('Ver mis errores', openNotebook)
    );

    $('inicio').append(home);

    function pendingErrors() {
        return notebook()
            .filter(e => e.due <= today())
            .sort((a, b) => b.count - a.count);
    }

    function openNotebook() {
        if (!state.profile) {
            show('perfil');
            return;
        }

        show('errores');
        renderNotebook();
    }

    function stat(label, value) {
        const card = element('div', undefined, 'card');

        card.append(
            element('span', label, 'muted'),
            element('strong', String(value), 'stat-value')
        );

        return card;
    }

    function speak(text) {
        if (!('speechSynthesis' in window)) return;

        speechSynthesis.cancel();

        const voice = new SpeechSynthesisUtterance(text);

        voice.lang = state.profile?.accent || 'en-GB';
        voice.rate = 0.8;

        speechSynthesis.speak(voice);
    }

    function renderNotebook() {
        const owner = state;
        const errors = notebook();
        const pending = pendingErrors();

        const stats = element('div');

        stats.style.display = 'grid';
        stats.style.gridTemplateColumns =
            'repeat(auto-fit, minmax(120px, 1fr))';
        stats.style.gap = '12px';

        stats.append(
            stat('Errores guardados', errors.length),
            stat('Para repasar', pending.length),
            stat(
                'Dominados',
                errors.filter(e => e.box >= 5).length
            )
        );

        page.replaceChildren(
            element('p', 'MEJORA CADA DÍA', 'eyebrow'),
            element('h1', 'Mis errores'),
            element(
                'p',
                'Aprende de las correcciones de Kapi.',
                'muted'
            ),
            stats
        );

        const review = element('div', undefined, 'card');

        review.append(
            element('h2', 'Tu repaso de hoy'),
            element(
                'p',
                pending.length
                    ? `Tienes ${pending.length} frases pendientes.`
                    : 'No tienes repasos pendientes.'
            )
        );

        if (pending.length) {
            review.append(
                button('Empezar repaso', () => {
                    if (state !== owner) return;
                    practice(pending[0]);
                })
            );
        }

        page.append(review);

        if (!errors.length) {
            const emptyCard = element(
                'div',
                undefined,
                'card'
            );

            emptyCard.append(
                element('h2', 'Tu cuaderno está vacío'),
                element(
                    'p',
                    'Activa el guardado de correcciones en Conversación IA y tus errores aparecerán aquí.'
                ),
                button('Hablar con Kapi', () => {
                    document.querySelector(
                        '[data-page="conversacion"]'
                    ).click();
                })
            );

            page.append(emptyCard);
            return;
        }

        page.append(
            element('h2', 'Historial de correcciones')
        );

        errors.forEach(error => {
            const card = element(
                'article',
                undefined,
                'card'
            );

            const wrong = element(
                'p',
                '✗ ' + error.original
            );

            wrong.style.color = '#a44b43';
            wrong.style.textDecoration = 'line-through';

            const right = element(
                'p',
                '✓ ' + error.corrected
            );

            right.style.color = '#31694b';
            right.style.fontWeight = 'bold';

            const actions = element(
                'div',
                undefined,
                'actions'
            );

            const remove = button(
                'Eliminar',
                () => {
                    if (state !== owner) return;

                    if (!confirm('¿Eliminar esta corrección?')) {
                        return;
                    }

                    state.kapiMistakes =
                        notebook().filter(e => e !== error);

                    save();
                    renderNotebook();
                },
                'btn btn-outline'
            );

            actions.append(
                button(
                    'Escuchar',
                    () => speak(error.corrected),
                    'btn btn-outline'
                ),
                remove
            );

            card.append(
                element(
                    'span',
                    `Veces cometido: ${error.count}`,
                    'tag'
                ),
                wrong,
                right,
                element('p', error.explanation),
                element(
                    'p',
                    error.box >= 5
                        ? 'Dominado'
                        : `Nivel de aprendizaje: ${error.box}/5`,
                    'muted'
                ),
                element(
                    'p',
                    `Próximo repaso: ${error.due}`,
                    'muted'
                ),
                actions
            );

            page.append(card);
        });
    }

    function practice(error) {
        const owner = state;

        const card = element(
            'div',
            undefined,
            'card'
        );

        const input = element(
            'textarea',
            undefined,
            'input'
        );

        input.id = 'review-answer';
        input.placeholder = 'Escribe la frase correctamente...';
        input.style.height = '100px';
        input.maxLength = 500;

        const label = element(
            'label',
            'Tu corrección'
        );

        label.htmlFor = 'review-answer';

        const solution = element('div');

        solution.hidden = true;

        const check = button(
            'Comprobar frase',
            () => {
                if (!input.value.trim()) return;

                const correct =
                    clean(input.value) ===
                    clean(error.corrected);

                solution.hidden = false;
                input.disabled = true;
                check.hidden = true;

                solution.replaceChildren(
                    element(
                        'h3',
                        correct
                            ? '¡Muy bien!'
                            : 'Compara tu respuesta'
                    ),
                    element('p', error.corrected),
                    element('p', error.explanation),
                    element(
                        'p',
                        'Puede haber otras formas correctas de expresar la misma idea.',
                        'muted'
                    ),
                    button(
                        'Escuchar corrección',
                        () => speak(error.corrected),
                        'btn btn-outline'
                    ),
                    button(
                        'Lo he entendido',
                        () => finishReview(true)
                    ),
                    button(
                        'Necesito practicar más',
                        () => finishReview(false),
                        'btn btn-outline'
                    )
                );
            }
        );

        let finished = false;

        function finishReview(correct) {
            if (
                finished ||
                state !== owner ||
                !notebook().includes(error)
            ) return;

            finished = true;

            if (correct) {
                error.box = Math.min(5, error.box + 1);
            } else {
                error.box = 0;
            }

            error.due = nextDate(intervals[error.box]);

            save();

            renderNotebook();
        }

        card.append(
            element('span', 'CORRIGE EL ERROR', 'tag'),
            element('h2', '¿Cómo se dice correctamente?'),
            element('p', error.original, 'question'),
            label,
            input,
            check,
            solution
        );

        page.replaceChildren(
            button(
                'Volver a mis errores',
                openNotebook,
                'btn btn-outline'
            ),
            element('h1', 'Repaso personalizado'),
            card
        );

        input.focus();
    }

    const privacyObserver = new MutationObserver(() => {
        if (page.hidden || $('app-layout').hidden) {
            page.replaceChildren();

            if ('speechSynthesis' in window) {
                speechSynthesis.cancel();
            }
        }
    });

    privacyObserver.observe(page, {
        attributes: true,
        attributeFilter: ['hidden']
    });

    privacyObserver.observe($('app-layout'), {
        attributes: true,
        attributeFilter: ['hidden']
    });

    document.querySelector('footer').textContent =
        'Kapi English · Versión 0.7 · Hecho por Daniel González Roca';

})();
