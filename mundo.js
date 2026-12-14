
(() => {
    const route = $('ruta');
    const oldNav = document.querySelector('.sidebar');
    const routeLink = oldNav.querySelector('[data-page="ruta"]');
    const layout = $('app-layout');

    if (!route || !routeLink || !layout) return;

    const worlds = {
        A1: ['Bosque de los comienzos', '#31694b', '#e3efcf'],
        A2: ['Valle de las palabras', '#376b88', '#dceef6'],
        B1: ['Isla de la conversación', '#976022', '#f9e7bd'],
        B2: ['Montañas del inglés', '#6555a0', '#e9e3f7'],
        C1: ['Ciudad de las ideas', '#a34d62', '#f5e1e6'],
        C2: ['Cumbre de Kapi', '#65512a', '#f2e7cb']
    };

    const css = document.createElement('style');

    css.textContent = `
        #app-layout {
            display: block;
            max-width: 860px;
        }

        #app-layout .sidebar {
            display: none;
        }

        .topbar {
            position: sticky;
            top: 0;
            z-index: 20;
        }

        .brand small {
            display: none;
        }

        #contenido {
            padding: 24px 16px 150px;
        }

        .game-nav {
            position: fixed;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: min(100%, 760px);
            z-index: 30;
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 3px;
            background: #fffdf7;
            border: 1px solid #ded8c9;
            border-radius: 20px 20px 0 0;
            padding: 8px 5px calc(8px + env(safe-area-inset-bottom));
        }

        .game-tab {
            border: 0;
            background: none;
            color: #625e52;
            border-radius: 12px;
            min-height: 58px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 750;
            gap: 2px;
        }

        .game-tab span:first-child {
            font-size: 22px;
            line-height: 1.2;
        }

        .game-tab[aria-current] {
            background: #e1ead4;
            color: #254631;
        }

        .world-head {
            background: var(--world-bg);
            color: var(--world-color);
            border: 1px solid var(--world-color);
            border-radius: 22px;
            padding: 20px;
        }

        .world-head h1 {
            font-size: clamp(1.7rem, 5vw, 2.4rem);
            margin: 8px 0;
        }

        .world-head .select {
            margin: 12px 0;
        }

        .world-head progress {
            accent-color: var(--world-color);
        }

        .world-path {
            position: relative;
            isolation: isolate;
            max-width: 520px;
            width: 100%;
            margin: 0 auto;
        }

        .world-line {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            z-index: -1;
        }

        .world-row {
            height: 146px;
            position: relative;
        }

        .world-node {
            position: absolute;
            top: 10px;
            left: 34%;
            transform: translateX(-50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            border: 0;
            background: transparent;
            color: #302f27;
            width: 160px;
            max-width: 49%;
            text-align: center;
            font-size: .86rem;
            font-weight: 750;
            line-height: 1.2;
        }

        .world-circle {
            width: 76px;
            height: 76px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--world-color);
            color: white;
            font-size: 29px;
            border: 4px solid white;
            box-shadow:
                0 6px 0 #0003,
                0 0 0 2px var(--world-color);
        }

        .world-node:disabled .world-circle {
            background: #e0ded6;
            color: #625e52;
            box-shadow:
                0 4px 0 #0002,
                0 0 0 2px #aaa69b;
        }

        .world-node:not(:disabled):hover .world-circle {
            transform: scale(1.07);
        }

        .world-label {
            background: #f8f5ed;
            border-radius: 7px;
            padding: 3px 6px;
        }

        .world-state {
            color: #625e52;
            font-size: 11px;
            background: #f8f5ed;
        }

        .world-extras {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
        }

        .world-extras button {
            min-height: 64px;
        }

        .kapi-fab {
            position: fixed;
            right: max(14px, calc((100vw - 820px) / 2));
            bottom: calc(86px + env(safe-area-inset-bottom));
            z-index: 35;
            width: 68px;
            height: 68px;
            border: 2px solid #31694b;
            border-radius: 50%;
            background: #fff8df;
            box-shadow: 0 4px 0 #31694b;
            padding: 5px;
        }

        .kapi-fab img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .kapi-dialog {
            color: #302f27;
            background: #fffdf7;
            border: 1px solid #ded8c9;
            border-radius: 24px;
            width: min(440px, calc(100% - 24px));
            max-height: 85dvh;
            overflow: auto;
            padding: 22px;
            margin: auto;
        }

        .kapi-dialog::backdrop {
            background: #24342788;
        }

        .guide-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
        }

        .guide-head img {
            width: 76px;
        }

        .guide-actions {
            display: grid;
            gap: 8px;
            margin: 14px 0;
        }

        .kapi-dialog form {
            display: grid;
            gap: 8px;
        }

        .kapi-dialog .feedback {
            margin-top: 10px;
        }

        body:has(#app-layout:not([hidden])) > footer {
            display: none;
        }

        @media (max-width: 520px) {
            .topbar {
                padding: 8px;
                align-items: center;
                gap: 4px;
            }

            .top-stats {
                gap: 3px;
            }

            .top-stats span {
                padding: 3px 5px;
            }

            .brand img {
                width: 36px;
            }

            .world-head {
                padding: 16px;
            }

            .world-node {
                width: 145px;
            }

            .world-circle {
                width: 66px;
                height: 66px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .world-circle {
                transform: none !important;
            }
        }
    `;

    document.head.append(css);

    function go(page) {
        oldNav.querySelector(
            `[data-page="${page}"]`
        )?.click();
    }

    const tabs = [
        ['ruta', '🗺', 'Mapa'],
        ['juegos', '🎮', 'Juegos'],
        ['errores', '📖', 'Repaso'],
        ['progreso', '🏆', 'Progreso'],
        ['perfil', '⚙', 'Ajustes']
    ];

    const bar = element('nav', undefined, 'game-nav');

    bar.setAttribute(
        'aria-label',
        'Navegación del juego'
    );

    tabs.forEach(([id, icon, title]) => {
        const tab = button(
            '',
            () => go(id),
            'game-tab'
        );

        tab.dataset.target = id;

        tab.append(
            element('span', icon),
            element('span', title)
        );

        bar.append(tab);
    });

    layout.append(bar);

    const originalShow = show;

    show = function(page) {
        if (page === 'inicio' && state.profile) {
            go('ruta');
            return;
        }

        originalShow(page);

        const active = document.querySelector(
            '#contenido > .page:not([hidden])'
        )?.id;

        bar.querySelectorAll('button').forEach(tab => {
            if (tab.dataset.target === active) {
                tab.setAttribute('aria-current', 'page');
            } else {
                tab.removeAttribute('aria-current');
            }
        });
    };

    function changeWorld(lv) {
        if (!state.profile || !levels.includes(lv)) {
            return;
        }

        if (state.profile.level !== lv) {
            state.profile.level = lv;

            resetExercises();
            populate();
            save();
            renderHome();
        }

        go('ruta');
    }

    function drawMap() {
        if (!state.profile) return;

        const cards = [
            ...route.querySelectorAll(':scope > .card')
        ].filter(card =>
            card.querySelector(':scope > .tag') &&
            card.querySelector(':scope > h2') &&
            card.querySelector(':scope > button')
        );

        const progress = route.querySelector(
            ':scope > progress'
        );

        if (!progress || !cards.length) return;

        const lv = level();

        const [title, color, background] = worlds[lv];

        route.style.setProperty('--world-color', color);
        route.style.setProperty('--world-bg', background);

        const header = element(
            'div',
            undefined,
            'world-head'
        );

        const picker = element(
            'select',
            undefined,
            'select'
        );

        picker.id = 'world-select';

        for (const id of levels) {
            const option = element(
                'option',
                `${id} · ${worlds[id][0]}`
            );

            option.value = id;

            picker.append(option);
        }

        picker.value = lv;

        picker.onchange = () => {
            changeWorld(picker.value);
        };

        const label = element(
            'label',
            'Elige tu mundo'
        );

        label.htmlFor = picker.id;

        header.append(
            element(
                'p',
                `NIVEL ${lv} · MUNDO ${levels.indexOf(lv) + 1}`
            ),
            element('h1', title),
            label,
            picker,
            element(
                'p',
                `${progress.value}/${progress.max} etapas superadas`
            ),
            progress
        );

        const path = element(
            'div',
            undefined,
            'world-path'
        );

        const points = cards.map((_, i) =>
            `${i % 2 ? 66 : 34},${48 + i * 146}`
        );

        path.innerHTML = `
            <svg class="world-line"
                viewBox="0 0 100 ${cards.length * 146}"
                preserveAspectRatio="none"
                aria-hidden="true">

                <polyline
                    points="${points.join(' ')}"
                    fill="none"
                    stroke="${color}"
                    stroke-opacity=".35"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-dasharray="3 4">
                </polyline>

            </svg>
        `;

        cards.forEach((card, i) => {
            const title = card.querySelector('h2').textContent;

            const start = card.querySelector(
                ':scope > button'
            );

            const passed = start.textContent.includes('Repasar');
            const locked = start.disabled;

            const row = element(
                'div',
                undefined,
                'world-row'
            );

            start.className = 'world-node';

            start.style.left = i % 2 ? '66%' : '34%';

            const icon = element(
                'span',
                passed ? '✓' : locked ? '🔒' : '★',
                'world-circle'
            );

            icon.setAttribute('aria-hidden', 'true');

            start.replaceChildren(
                icon,
                element('span', title, 'world-label'),
                element(
                    'span',
                    passed
                        ? 'Superada'
                        : locked
                            ? 'Bloqueada'
                            : '¡Jugar!',
                    'world-state'
                )
            );

            start.setAttribute(
                'aria-label',
                `${title}. ${
                    passed
                        ? 'Superada, repasar'
                        : locked
                            ? 'Bloqueada'
                            : 'Empezar unidad'
                }`
            );

            row.append(start);
            path.append(row);
        });

        const portals = element(
            'div',
            undefined,
            'world-extras'
        );

        portals.append(
            button(
                '☀ Clase diaria',
                () => go('leccion'),
                'btn btn-outline'
            ),
            button(
                '🎙 Practicar voz',
                () => go('voz'),
                'btn btn-outline'
            ),
            button(
                '🎮 Minijuegos',
                () => go('juegos'),
                'btn btn-outline'
            ),
            button(
                '📖 Mis errores',
                () => go('errores'),
                'btn btn-outline'
            )
        );

        route.replaceChildren(
            header,
            path,
            element('h2', 'Portales de práctica'),
            portals
        );
    }

    new MutationObserver(drawMap).observe(route, {
        childList: true
    });

    const fab = button(
        '',
        () => dialog.showModal(),
        'kapi-fab'
    );

    fab.setAttribute(
        'aria-label',
        'Pedir ayuda a Kapi'
    );

    const image = element('img');

    image.src = 'kapi.svg';
    image.alt = '';

    fab.append(image);

    layout.append(fab);

    const dialog = element(
        'dialog',
        undefined,
        'kapi-dialog'
    );

    dialog.setAttribute(
        'aria-labelledby',
        'guide-title'
    );

    dialog.innerHTML = `
        <div class="guide-head">

            <img src="kapi.svg" alt="">

            <div>
                <h2 id="guide-title">¡Hola! Soy Kapi</h2>
                <p>¿Qué quieres practicar?</p>
            </div>

            <button type="button"
                class="btn btn-outline"
                id="guide-close"
                aria-label="Cerrar">
                ×
            </button>

        </div>

        <div class="guide-actions" id="guide-actions">
        </div>

        <form id="guide-form">

            <label for="guide-command">
                Pídeme lo que necesitas
            </label>

            <input id="guide-command"
                class="input"
                placeholder="Quiero mejorar mi vocabulario"
                maxlength="160"
                required>

            <div class="actions">

                <button type="button"
                    id="guide-mic"
                    class="btn btn-outline">
                    🎙 Hablar
                </button>

                <button type="submit"
                    class="btn btn-primary">
                    Ir
                </button>

            </div>

        </form>

        <p id="guide-feedback"
            class="feedback"
            role="status">
        </p>
    `;

    layout.append(dialog);

    function portal(id) {
        dialog.close();
        go(id);
    }

    for (const [id, label] of [
        ['conversacion', '💬 Conversar con Kapi'],
        ['ruta', '🗺 Continuar mi aventura'],
        ['juegos', '🎮 Mejorar vocabulario'],
        ['errores', '📖 Repasar mis errores'],
        ['voz', '🎙 Practicar pronunciación (repetición)']
    ]) {
        $('guide-actions').append(
            button(
                label,
                () => portal(id),
                'btn btn-outline'
            )
        );
    }

    $('guide-close').onclick = () => dialog.close();

    $('guide-form').onsubmit = e => {
        e.preventDefault();

        const command = $('guide-command').value
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');

        const match = command.match(
            /\b(a1|a2|b1|b2|c1|c2)\b/
        );

        if (
            match &&
            /nivel|cambi|empez|mundo/.test(command)
        ) {
            dialog.close();

            changeWorld(match[1].toUpperCase());

        } else if (/error|repas|fall/.test(command)) {
            portal('errores');

        } else if (/pronunci|escuch|repet|acento/.test(command)) {
            portal('voz');

        } else if (/vocabulario|palabr|juego|tarjeta/.test(command)) {
            portal('juegos');

        } else if (/hablar|convers|entrevista/.test(command)) {
            portal('conversacion');

        } else if (/perfil|ajuste|nivel/.test(command)) {
            portal('perfil');

        } else if (/clase|gramatica|diaria/.test(command)) {
            portal('leccion');

        } else if (/ruta|aventura|mundo|mapa/.test(command)) {
            portal('ruta');

        } else if (/progreso|experiencia|racha/.test(command)) {
            portal('progreso');

        } else {
            $('guide-feedback').textContent =
                'Prueba con vocabulario, conversación, repaso, clase o un nivel como B1.';
        }
    };

    let mic = null;

    $('guide-mic').onclick = () => {
        if (mic) {
            mic.stop();
            return;
        }

        const Speech =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!Speech) {
            $('guide-feedback').textContent =
                'Escribe tu petición o prueba Chrome.';
            return;
        }

        const sr = new Speech();

        mic = sr;

        sr.lang = 'es-ES';
        sr.interimResults = false;
        sr.continuous = false;

        sr.onresult = e => {
            if (mic === sr && dialog.open) {
                $('guide-command').value =
                    e.results[0][0].transcript.slice(0, 160);

                $('guide-feedback').textContent =
                    'Pulsa Ir para abrir la actividad.';
            }
        };

        sr.onerror = () => {
            if (mic === sr) {
                $('guide-feedback').textContent =
                    'No se pudo reconocer tu voz. Escribe la petición.';
            }
        };

        sr.onend = () => {
            if (mic === sr) {
                mic = null;

                $('guide-mic').textContent = '🎙 Hablar';
            }
        };

        try {
            sr.start();

            $('guide-mic').textContent = 'Detener';

            $('guide-feedback').textContent = 'Escuchando…';

        } catch {
            mic = null;

            $('guide-feedback').textContent =
                'No se pudo iniciar el micrófono.';
        }
    };

    dialog.addEventListener('close', () => {
        if (mic) {
            const sr = mic;
            mic = null;
            sr.abort();
        }

        $('guide-mic').textContent = '🎙 Hablar';
        $('guide-command').value = '';
        $('guide-feedback').textContent = '';
    });

    new MutationObserver(() => {
        if (layout.hidden && dialog.open) {
            dialog.close();
        }
    }).observe(layout, {
        attributes: true,
        attributeFilter: ['hidden']
    });

    if (state.profile && !layout.hidden) {
        go('ruta');
    }

    document.querySelector('footer').textContent =
        'Kapi English · Versión 0.8';

})();
