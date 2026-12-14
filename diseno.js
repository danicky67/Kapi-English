(() => {
    const route = document.getElementById('ruta');
    const layout = document.getElementById('app-layout');

    if (!route || !layout) return;

    const photo = 'kapi.png';

    const symbols = {
        ruta: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
        juegos: '<rect x="3" y="6" width="18" height="12" rx="5"/><path d="M7 12h6m-3-3v6m6-4h.01m3 3h.01"/>',
        errores: '<path d="M12 5v16M3 4h4a5 5 0 0 1 5 3 5 5 0 0 1 5-3h4v15h-4a5 5 0 0 0-5 2 5 5 0 0 0-5-2H3z"/>',
        progreso: '<path d="M8 3h8v8a4 4 0 0 1-8 0zM8 5H3v3a5 5 0 0 0 5 5m8-8h5v3a5 5 0 0 1-5 5m-4 2v5m-5 1h10"/>',
        perfil: '<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 3v4l4 2 3-2 3 2 4-2v-4l2-3-2-4-3-1-1-3z"/>',
        voz: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',
        leccion: '<path d="M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5h6"/>',
        check: '<path d="m5 12 4 4L19 6"/>',
        lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
        play: '<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>'
    };

    function icon(name) {
        return `
            <svg viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                ${symbols[name]}
            </svg>
        `;
    }

    const style = document.createElement('style');

    style.textContent = `
        :root {
            --bg: #101917;
            --surface: #1a2824;
            --ink: #f3f0e5;
            --muted: #a9bcb0;
            --green: #b7d77f;
            --green-dark: #c6e397;
            --line: #364b40;
            --pale: #2a3c31;
            --gold: #e9ba62;
            --bad: #ffaaa0;
            --good: #b7d77f;

            font-family: system-ui, -apple-system,
                BlinkMacSystemFont, 'Segoe UI', sans-serif;

            color: var(--ink);
            background: var(--bg);
            color-scheme: dark;
        }

        body {
            background: var(--bg);
            color: var(--ink);
        }

        [hidden] {
            display: none !important;
        }

        #app-layout {
            max-width: 980px;
        }

        #contenido {
            padding: 24px 20px 175px;
        }

        .topbar {
            min-height: 68px;
            background: #14201c;
            padding: 10px max(16px, calc((100vw - 940px) / 2));
            border-color: #364b40;
        }

        .brand {
            gap: 9px;
            font-weight: 850;
            letter-spacing: -.05em;
        }

        .brand img {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            object-fit: cover;
        }

        .brand small {
            display: none;
        }

        .top-stats {
            gap: 6px;
            align-items: center;
        }

        .top-stats span {
            background: #26382d;
            color: #d5eba9;
            border-radius: 6px;
            font-weight: 750;
        }

        #top-streak {
            color: #ffd994;
        }

        .account-button {
            min-height: 36px;
        }

        .card {
            background: var(--surface);
            border-color: var(--line);
            border-radius: 12px;
            box-shadow: none;
        }

        .btn {
            border-radius: 8px;
            border-color: #526b52;
        }

        .btn-primary {
            background: #b7d77f;
            color: #172417;
            border-color: #b7d77f;
            box-shadow: 0 3px 0 #668443;
        }

        .btn-primary:hover {
            background: #c9e69b;
            color: #172417;
        }

        .btn-outline {
            color: #e2ead7;
        }

        .btn-outline:hover {
            background: #32483a;
        }

        .input,
        .select,
        .option,
        .match-card {
            background: #101b17;
            border-color: #526b52;
            color: #f3f0e5;
        }

        .option.correct,
        .match-card.done {
            background: #c7e6ac;
            color: #203923;
        }

        .option.wrong {
            background: #633a35;
            color: #fff0eb;
        }

        .match-card.selected {
            background: #4b412a;
            color: #ffdf91;
        }

        .feedback.bad {
            color: var(--bad);
        }

        :focus-visible {
            outline: 3px solid #ffdc8c;
            outline-offset: 4px;
        }

        .hero-panel {
            background: #26382d;
            border-color: var(--line);
        }

        .hero-panel h2,
        .hero-panel p {
            color: var(--ink);
        }

        .voice-mascot,
        .account-mascot {
            width: 116px;
            height: 116px;
            object-fit: cover;
            border-radius: 50%;
            border: 3px solid #b7d77f;
        }

        .mascot {
            border-radius: 50%;
            aspect-ratio: 1;
            object-fit: cover;
        }

        #chat-messages button.btn-outline {
            color: #27432a;
            border-color: #527048;
        }

        #chat-messages .card button.btn-outline {
            color: #e2ead7;
        }

        #errores p[style*="line-through"] {
            color: #ffaaa0 !important;
        }

        #errores p[style*="font-weight"] {
            color: #b7d77f !important;
        }

        .world-head {
            background: none;
            border: 0;
            border-radius: 0;
            padding: 0;
            color: var(--ink);
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 7px;
            align-items: center;
        }

        .world-head > p:first-child {
            font-size: 11px;
            letter-spacing: .16em;
            font-weight: 800;
            color: var(--green);
        }

        .world-head h1 {
            grid-column: 1 / -1;
            margin: 0;
            font-size: clamp(1.7rem, 5vw, 2.7rem);
            font-weight: 850;
            letter-spacing: -.055em;
        }

        .world-head label {
            font-size: 12px;
            color: var(--muted);
        }

        .world-head .select {
            grid-column: 1 / -1;
            margin: 0;
            min-height: 42px;
            font-size: 13px;
        }

        .world-head > p:last-of-type {
            grid-column: 1 / -1;
            font-size: 12px;
            color: var(--muted);
        }

        .world-head progress {
            grid-column: 1 / -1;
            height: 6px;
        }

        .world-path {
            width: 100%;
            max-width: none;
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid #45604c;
            background: var(--terrain);
            min-height: 0;
        }

        .world-line {
            z-index: -1;
        }

        .world-row {
            height: 180px;
        }

        .world-node {
            top: 13px;
            width: 46%;
            max-width: 46%;
            gap: 5px;
            color: #f3f0e5;
        }

        .world-circle {
            width: 88px;
            height: 88px;
            border: 3px solid #c8d6a0;
            background: var(--tile);
            color: #182416;

            box-shadow:
                0 7px 0 #18231e,
                0 0 0 7px #18231e88;

            transition: transform .15s ease;
        }

        .world-circle svg {
            width: 33px;
            height: 33px;
        }

        .world-node:disabled .world-circle {
            background: #4b584e;
            color: #b9c4ae;
            border-color: #768575;

            box-shadow:
                0 6px 0 #18231e,
                0 0 0 5px #18231e66;
        }

        .world-node[data-ready="true"] .world-circle {
            background: #eac16e;
            border-color: #ffdf9e;

            box-shadow:
                0 7px 0 #6d4c25,
                0 0 0 8px #f4c66b26;
        }

        .world-node:active .world-circle {
            transform: translateY(4px);
        }

        .world-label,
        .world-state {
            background: #14231de8;
            color: #f3f0e5;
            border-radius: 4px;
            padding: 3px 8px;
            max-width: 100%;
            overflow-wrap: anywhere;
        }

        .world-label {
            font-size: 13px;
        }

        .world-state {
            font-size: 10px;
            color: #cbd6c2;
            letter-spacing: .03em;
        }

        .branch {
            position: absolute;
            top: 44px;
            width: 40%;
            transform: translateX(-50%);
            border: 0;
            background: none;
            color: #f3f0e5;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            font-weight: 700;
        }

        .branch-icon {
            width: 50px;
            height: 50px;
            display: grid;
            place-items: center;
            border: 1px solid #aebca4;
            border-radius: 14px;
            background: #263a2d;
            box-shadow: 0 4px 0 #14231d;
            color: #d4e5bb;
        }

        .branch-icon svg {
            width: 24px;
            height: 24px;
        }

        .branch-title {
            background: #14231de8;
            border-radius: 4px;
            padding: 3px 7px;
        }

        .branch:hover .branch-icon {
            background: #476044;
        }

        .world-extras {
            grid-template-columns: 1fr;
        }

        .world-extras .btn {
            min-height: 48px;
        }

        .game-nav {
            background: #182620;
            border: 1px solid #364b40;
            border-radius: 14px 14px 0 0;
            width: min(100%, 940px);
            gap: 0;
        }

        .game-tab {
            color: #a9bcb0;
            border-radius: 5px;
            min-height: 59px;
            font-size: 11px;
        }

        .game-tab svg {
            width: 23px;
            height: 23px;
        }

        .game-tab[aria-current] {
            background: #304332;
            color: #d7eda8;
            box-shadow: inset 0 3px #b7d77f;
        }

        .kapi-fab {
            right: max(15px, calc((100vw - 920px) / 2));
            background: #182620;
            border: 2px solid #eac16e;
            box-shadow: 0 4px 0 #6d4c25;
            width: 66px;
            height: 66px;
            padding: 3px;
        }

        .kapi-fab img,
        .guide-head img {
            border-radius: 50%;
            object-fit: cover;
            aspect-ratio: 1;
        }

        .kapi-dialog {
            background: #1a2824;
            color: var(--ink);
            border-color: #526b52;
            border-radius: 16px;
        }

        .kapi-dialog::backdrop {
            background: #09120dcc;
        }

        .kapi-credit {
            font-size: 10px;
            color: var(--muted);
            text-decoration: underline;
        }

        .map-note {
            font-size: 11px;
            letter-spacing: .12em;
            text-transform: uppercase;
            color: var(--muted);
        }

        @media (min-width: 700px) {
            .world-head .select {
                grid-column: 2;
                grid-row: 1 / 3;
                max-width: 280px;
            }

            .world-head h1 {
                grid-column: 1;
            }

            .world-head label {
                grid-column: 2;
                grid-row: 3;
                justify-self: end;
            }
        }

        @media (max-width: 520px) {
            #contenido {
                padding: 18px 12px 155px;
            }

            .topbar {
                padding: 8px;
                gap: 5px;
                flex-wrap: wrap;
            }

            .brand {
                font-size: 15px;
            }

            .brand img {
                width: 32px;
                height: 32px;
            }

            .top-stats span {
                font-size: 10px;
                padding: 4px;
            }

            .account-button {
                font-size: 10px;
                padding: 5px;
                min-height: 30px;
            }

            .world-circle {
                width: 75px;
                height: 75px;
            }

            .world-row {
                height: 180px;
            }

            .world-label {
                font-size: 12px;
            }

            .branch {
                font-size: 11px;
            }

            .card {
                padding: 16px;
            }

            .kapi-fab {
                width: 58px;
                height: 58px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
                animation: none !important;
                transition: none !important;
            }
        }
    `;

    document.head.append(style);

    document.querySelectorAll('.game-tab').forEach(tab => {
        tab.firstElementChild.innerHTML =
            icon(tab.dataset.target);
    });

    document.querySelectorAll('img[src="kapi.svg"]').forEach(img => {
        img.onerror = () => {
            img.onerror = null;
            img.src = 'kapi.svg';
        };

        img.src = photo;
    });

    const biomes = {
        A1: ['#294838', '#395d44', '#739468', '#d2dfaa'],
        A2: ['#284550', '#385e6a', '#729ba6', '#b6dce2'],
        B1: ['#3e5040', '#66704b', '#b6ad74', '#f0d7a1'],
        B2: ['#333e50', '#49586d', '#8595b0', '#d3def0'],
        C1: ['#4b3b40', '#694a50', '#ac8584', '#e8c8bc'],
        C2: ['#414333', '#605e41', '#a5a16b', '#f4e3a8']
    };

    function redraw() {
        const path = route.querySelector('.world-path');

        if (!path || path.dataset.decorated) return;

        path.dataset.decorated = 'true';

        const lv =
            route.querySelector('#world-select')?.value || 'A1';

        const [ground, shade, foliage, tile] =
            biomes[lv] || biomes.A1;

        path.style.setProperty('--terrain', ground);
        path.style.setProperty('--tile', tile);

        const rows = [
            ...path.querySelectorAll('.world-row')
        ];

        const portals = [
            ...route.querySelectorAll('.world-extras button')
        ];

        const height = rows.length * 180;

        let scenery = '';
        let roads = '';

        const points = rows.map((_, i) => ({
            x: i % 2 ? 396 : 204,
            y: 57 + i * 180
        }));

        points.forEach((p, i) => {
            const other = 600 - p.x;

            roads += `
                <path
                    d="M${p.x} ${p.y}
                       Q300 ${p.y + 40} ${other} ${p.y + 13}"
                    fill="none"
                    stroke="${foliage}"
                    stroke-width="5"
                    stroke-dasharray="3 10"
                    stroke-linecap="round"/>
            `;

            if (i) {
                const a = points[i - 1];

                roads += `
                    <path
                        d="M${a.x} ${a.y}
                           C${a.x} ${a.y + 115},
                            ${p.x} ${p.y - 110},
                            ${p.x} ${p.y}"
                        fill="none"
                        stroke="#182b23"
                        stroke-width="28"
                        stroke-linecap="round"/>

                    <path
                        d="M${a.x} ${a.y}
                           C${a.x} ${a.y + 115},
                            ${p.x} ${p.y - 110},
                            ${p.x} ${p.y}"
                        fill="none"
                        stroke="${foliage}"
                        stroke-opacity=".7"
                        stroke-width="17"
                        stroke-linecap="round"/>
                `;
            }
        });

        for (let i = 0; i < rows.length; i++) {
            const y = i * 180;

            scenery += `
                <path
                    d="M0 ${y + 17}
                       Q75 ${y - 20} 134 ${y + 20}
                       T270 ${y + 18}
                       L262 ${y + 63}
                       Q112 ${y + 25} 0 ${y + 91}Z"
                    fill="${shade}"/>

                <path
                    d="M600 ${y + 115}
                       Q515 ${y + 70} 460 ${y + 122}
                       T340 ${y + 146}
                       L350 ${y + 180}H600Z"
                    fill="${shade}"/>
            `;

            for (const [x, dy] of [
                [35, 33],
                [65, 75],
                [24, 148],
                [565, 42],
                [535, 109],
                [580, 160]
            ]) {

                if (lv === 'B2' || lv === 'C2') {

                    scenery += `
                        <path
                            d="m${x - 19} ${y + dy + 14}
                               19-35 19 35z"
                            fill="${foliage}"/>

                        <path
                            d="m${x - 8} ${y + dy - 6}
                               8-15 8 15-8-4z"
                            fill="${tile}"/>
                    `;

                } else if (lv === 'C1') {

                    scenery += `
                        <rect
                            x="${x - 12}"
                            y="${y + dy - 17}"
                            width="24"
                            height="30"
                            rx="2"
                            fill="${foliage}"/>

                        <path
                            d="M${x - 7} ${y + dy - 10}
                               h14m-14 8h14m-14 8h14"
                            stroke="${ground}"
                            stroke-width="2"/>
                    `;

                } else {

                    scenery += `
                        <ellipse
                            cx="${x}"
                            cy="${y + dy + 16}"
                            rx="17"
                            ry="6"
                            fill="#17251d"
                            opacity=".45"/>

                        <path
                            d="M${x} ${y + dy + 15}v-16"
                            stroke="#b4a07b"
                            stroke-width="4"/>

                        <circle
                            cx="${x}"
                            cy="${y + dy - 5}"
                            r="16"
                            fill="${foliage}"/>

                        <circle
                            cx="${x - 7}"
                            cy="${y + dy - 10}"
                            r="9"
                            fill="${tile}"
                            opacity=".4"/>
                    `;
                }
            }
        }

        path.querySelector('.world-line').outerHTML = `
            <svg
                class="world-line"
                viewBox="0 0 600 ${height}"
                preserveAspectRatio="none"
                aria-hidden="true">

                <defs>
                    <pattern
                        id="map-grain"
                        width="29"
                        height="29"
                        patternUnits="userSpaceOnUse">

                        <circle
                            cx="4"
                            cy="8"
                            r="1"
                            fill="${tile}"
                            opacity=".16"/>

                        <path
                            d="M18 22l3-4m-3 4-3-3"
                            stroke="${tile}"
                            opacity=".17"/>

                    </pattern>
                </defs>

                <rect
                    width="600"
                    height="${height}"
                    fill="${ground}"/>

                ${scenery}

                <rect
                    width="600"
                    height="${height}"
                    fill="url(#map-grain)"/>

                ${roads}

            </svg>
        `;

        const branchInfo = [
            ['leccion', 'Clase diaria'],
            ['voz', 'Escucha y voz'],
            ['juegos', 'Minijuegos']
        ];

        rows.forEach((row, i) => {
            const node = row.querySelector('.world-node');

            const completed =
                node.querySelector('.world-state').textContent ===
                'Superada';

            node.dataset.ready =
                String(!completed && !node.disabled);

            node.querySelector('.world-circle').innerHTML =
                icon(
                    completed
                        ? 'check'
                        : node.disabled
                            ? 'lock'
                            : 'play'
                );

            if (portals[i] && branchInfo[i]) {
                const portal = portals[i];

                portal.className = 'branch';
                portal.style.left = i % 2 ? '34%' : '66%';

                portal.innerHTML = `
                    <span class="branch-icon">
                        ${icon(branchInfo[i][0])}
                    </span>

                    <span class="branch-title">
                        ${branchInfo[i][1]}
                    </span>
                `;

                row.append(portal);
            }
        });

        const heading =
            route.querySelector('.world-extras')
                ?.previousElementSibling;

        if (heading) {
            heading.textContent = 'Campamento de repaso';
            heading.className = 'map-note';
        }

        if (portals[3]) {
            portals[3].textContent =
                'Abrir mi cuaderno de errores';
        }
    }

    new MutationObserver(redraw).observe(route, {
        childList: true
    });

    redraw();

    document.querySelector('footer').textContent =
        'Kapi English · Versión 0.9';

})();