
(() => {
    const el = id => document.getElementById(id);
    const learning = window.kapiLearning;
    const cfg = window.KAPI_CONFIG || {};
    const configured = Boolean(cfg.url?.trim() && cfg.publishableKey?.trim());

    let client;
    let uid = null;
    let revision = 0;
    let pending = null;
    let sending = null;
    let generation = 0;
    let registering = false;
    let loading = false;
    let conflict = false;
    let ready = false;
    let sessionQueue = Promise.resolve();

    const api = window.kapiAccounts = {
        active: false,
        save
    };

    api.chat = async body => {
        if (!client || !uid || !ready) {
            throw new Error('Debes iniciar sesión.');
        }

        const owner = uid;

        const { data: sessionData, error: sessionError } =
            await client.auth.getSession();

        const session = sessionData?.session;

        if (
            sessionError ||
            !session ||
            session.user.id !== owner ||
            uid !== owner
        ) {
            throw new Error('Tu sesión ha caducado.');
        }

        const { data, error } = await client.functions.invoke(
            'kapi-chat',
            {
                body,
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                }
            }
        );

        if (error) {
            let detail;

            try {
                detail = await error.context?.json();
            } catch {}

            throw new Error(
                detail?.error || 'No se pudo conectar con Kapi.'
            );
        }

        return data;
    };

    function status(message, error = false) {
        el('account-status').textContent = message;
        el('account-status').className =
            'feedback' + (error ? ' bad' : '');
    }

    function syncStatus(message, error = false) {
        el('cloud-status').textContent = message;
        el('cloud-status').className =
            'feedback' + (error ? ' bad' : '');
    }

    function gate(open) {
        el('account-screen').hidden = !open;
        el('app-layout').hidden = open;
        el('account-link').textContent = uid ? 'Mi cuenta' : 'Cuenta';

        if (open) window.scrollTo(0, 0);
    }

    function controls({
        form = false,
        retry = false,
        local = false,
        logout = false
    } = {}) {
        el('account-form').hidden = !form;
        el('account-retry').hidden = !retry;
        el('account-local').hidden = !local;
        el('account-signout').hidden = !logout;
    }

    function setMode() {
        el('account-title').textContent = registering
            ? 'Crea tu cuenta'
            : 'Bienvenido a Kapi';

        el('account-submit').textContent = registering
            ? 'Registrarme'
            : 'Iniciar sesión';

        el('account-switch').textContent = registering
            ? 'Ya tengo cuenta'
            : 'Crear una cuenta';

        el('account-password').autocomplete = registering
            ? 'new-password'
            : 'current-password';
    }

    function localDemo() {
        gate(false);
        api.active = false;

        el('profile-mode').textContent =
            'Perfil local de demostración.';

        el('cloud-status').hidden = true;
        el('cloud-actions').hidden = true;
    }

    function signedOut() {
        generation++;
        uid = null;
        ready = false;
        loading = false;
        pending = null;
        conflict = false;
        api.active = false;

        el('cloud-status').hidden = true;
        el('cloud-actions').hidden = true;

        learning.replace(learning.empty());

        gate(true);
        controls({ form: true });
        setMode();

        el('account-description').textContent =
            'Guarda tu progreso y aprende desde cualquier dispositivo.';
    }

    async function loadUser(session) {
        const user = session?.user;

        if (!user) {
            if (uid || !ready) signedOut();
            return;
        }

        if (uid === user.id && (loading || ready)) return;

        const token = ++generation;

        uid = user.id;
        ready = false;
        loading = true;
        pending = null;
        conflict = false;
        api.active = true;

        gate(true);
        controls({ logout: true });

        el('account-title').textContent =
            'Preparando tu aventura';

        status('Cargando tu perfil…');

        learning.replace(learning.empty());

        try {
            const created = await client
                .from('kapi_progress')
                .upsert(
                    { user_id: uid },
                    {
                        onConflict: 'user_id',
                        ignoreDuplicates: true
                    }
                );

            if (created.error) throw created.error;

            const { data, error } = await client
                .from('kapi_progress')
                .select('learning,revision')
                .eq('user_id', uid)
                .single();

            if (error) throw error;
            if (token !== generation) return;

            revision = data.revision;
            ready = true;

            learning.replace(data.learning || {});

            el('profile-mode').textContent =
                'Perfil sincronizado con tu cuenta.';

            el('cloud-status').hidden = false;
            el('cloud-actions').hidden = false;

            el('import-local').hidden =
                Boolean(learning.get().profile) ||
                !learning.readLocal().profile;

            syncStatus('Progreso sincronizado.');
            status('');
            gate(false);

        } catch (error) {
            if (token !== generation) return;

            controls({ retry: true, logout: true });

            status(
                'No se pudo cargar tu progreso.',
                true
            );

            console.warn(error);

        } finally {
            if (token === generation) loading = false;
        }
    }

    function scheduleSession(session) {
        sessionQueue = sessionQueue
            .then(() => loadUser(session))
            .catch(console.warn);

        return sessionQueue;
    }

    function save(next) {
        if (!uid || !ready) return;

        pending = JSON.parse(JSON.stringify(next));

        syncStatus('Guardando progreso…');

        el('import-local').hidden = true;

        flush();
    }

    function flush() {
        if (sending || !pending || !ready || conflict) {
            return sending;
        }

        const token = generation;
        const owner = uid;

        sending = (async () => {
            while (pending && token === generation && !conflict) {
                const snapshot = pending;

                pending = null;

                try {
                    const { data, error } = await client
                        .from('kapi_progress')
                        .update({
                            learning: snapshot,
                            revision: revision + 1,
                            updated_at: new Date().toISOString()
                        })
                        .eq('user_id', owner)
                        .eq('revision', revision)
                        .select('revision')
                        .maybeSingle();

                    if (token !== generation) return;
                    if (error) throw error;

                    if (!data) {
                        conflict = true;
                        pending = pending || snapshot;

                        syncStatus(
                            'Otro dispositivo ha cambiado el progreso. Recarga para recuperar la versión guardada. Perderás los cambios pendientes de esta pestaña.',
                            true
                        );

                        return;
                    }

                    revision = data.revision;

                } catch (error) {
                    if (token !== generation) return;

                    pending = pending || snapshot;

                    syncStatus(
                        'No se ha guardado el progreso. Pulsa Sincronizar ahora.',
                        true
                    );

                    console.warn(error);
                    return;
                }
            }

            if (token === generation) {
                syncStatus('Progreso sincronizado.');
            }

        })().finally(() => {
            sending = null;
        });

        return sending;
    }

    el('sync-retry').onclick = () => {
        if (conflict) {
            syncStatus(
                'Existe un conflicto de versiones. Recarga la página.',
                true
            );

            return;
        }

        if (pending) {
            flush();
        } else {
            syncStatus('No hay cambios pendientes.');
        }
    };

    el('import-local').onclick = () => {
        if (!ready || learning.get().profile) return;

        if (!confirm('¿Importar el progreso de la demo local?')) return;

        const local = learning.readLocal();

        if (!local.profile) return;

        learning.replace(local);
        save(local);
    };

    el('account-switch').onclick = () => {
        registering = !registering;
        status('');
        setMode();
    };

    el('account-form').onsubmit = async e => {
        e.preventDefault();

        if (!client) return;

        const submit = el('account-submit');

        submit.disabled = true;
        el('account-switch').disabled = true;

        status('Conectando…');

        try {
            const email = el('account-email').value.trim();
            const password = el('account-password').value;
            const redirect = location.origin + location.pathname;

            const { data, error } = registering
                ? await client.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: redirect
                    }
                })
                : await client.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            el('account-password').value = '';

            if (data.session) {
                await scheduleSession(data.session);
            } else {
                registering = false;
                setMode();

                status(
                    'Revisa tu correo para confirmar la cuenta.'
                );
            }

        } catch (error) {
            status(
                registering
                    ? 'No se pudo completar el registro.'
                    : 'Revisa tu correo y contraseña.',
                true
            );

            console.warn(error);

        } finally {
            submit.disabled = false;
            el('account-switch').disabled = false;
        }
    };

    el('account-signout').onclick = async () => {
        if (!client) return;

        if (sending) await sending;

        if (pending && !conflict) await flush();

        if (
            pending &&
            !confirm('Hay cambios sin guardar. ¿Cerrar sesión?')
        ) return;

        const { error } = await client.auth.signOut({
            scope: 'local'
        });

        if (error) {
            status('No se pudo cerrar sesión.', true);
            return;
        }

        signedOut();
        status('Sesión cerrada.');
    };

    el('account-link').onclick = () => {
        gate(true);

        if (!configured) {
            el('account-title').textContent = 'Modo demostración';

            el('account-description').textContent =
                'Las cuentas requieren configurar Supabase.';

            controls({ local: true });

        } else if (uid) {
            el('account-title').textContent = 'Mi cuenta';

            el('account-description').textContent =
                'Gestiona tu sesión y tu progreso.';

            controls({
                local: ready,
                retry: !ready,
                logout: true
            });

            el('account-local').textContent =
                'Volver a aprender';

            status('');

        } else if (client) {
            controls({ form: true });
            setMode();

        } else {
            controls({ retry: true });
        }
    };

    el('account-local').onclick = () => {
        if (configured && uid && ready) {
            gate(false);
        } else if (!configured) {
            localDemo();
        }
    };

    el('account-retry').onclick = () => location.reload();

    window.addEventListener('beforeunload', e => {
        if (pending || sending) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    async function init() {
        if (!configured) {
            localDemo();
            return;
        }

        api.active = true;

        gate(true);
        controls();

        status('Conectando con Kapi…');

        learning.replace(learning.empty());

        try {
            if (!window.supabase) {
                await new Promise((resolve, reject) => {
                    const script = document.createElement('script');

                    script.src =
                        'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

                    script.onload = resolve;
                    script.onerror = reject;

                    document.head.append(script);
                });
            }

            client = window.supabase.createClient(
                cfg.url,
                cfg.publishableKey
            );

            client.auth.onAuthStateChange((_event, session) => {
                setTimeout(() => scheduleSession(session), 0);
            });

            const { data, error } =
                await client.auth.getSession();

            if (error) throw error;

            await scheduleSession(data.session);

        } catch (error) {
            status(
                'No se pudo conectar con Supabase. Revisa config.js.',
                true
            );

            controls({ retry: true });
            console.warn(error);
        }
    }

    init();
})();


(() => {
    const situations = [
        [
            'libre',
            'Conversación libre',
            'Hello! How are you today?',
            '¡Hola! ¿Cómo estás hoy?'
        ],
        [
            'restaurante',
            'En un restaurante',
            'Welcome! What would you like to eat?',
            '¡Bienvenido! ¿Qué te gustaría comer?'
        ],
        [
            'viaje',
            'De viaje',
            'Hello! Where would you like to go?',
            '¡Hola! ¿Adónde te gustaría ir?'
        ],
        [
            'trabajo',
            'Entrevista de trabajo',
            'Could you tell me about yourself?',
            '¿Podrías hablarme sobre ti?'
        ],
        [
            'compras',
            'De compras',
            'Hello! Can I help you?',
            '¡Hola! ¿Puedo ayudarte?'
        ],
        [
            'amigos',
            'Conocer gente',
            'Nice to meet you! What are your hobbies?',
            '¡Encantado de conocerte! ¿Cuáles son tus aficiones?'
        ]
    ];

    let history = [];
    let owner = null;
    let generation = 0;
    let busy = false;
    let microphone = null;

    const page = element('section', undefined, 'page');

    page.id = 'conversacion';
    page.hidden = true;

    page.innerHTML = `
        <p class="eyebrow">TU PROFESOR VIRTUAL</p>

        <h1>Habla con Kapi</h1>

        <p id="chat-level" class="muted"></p>

        <div class="card">

            <div style="text-align:center">
                <img src="kapi.svg"
                    alt="Kapi, tu profesor de inglés"
                    id="chat-mascot"
                    class="voice-mascot">
            </div>

            <label for="chat-topic">
                Elige una situación
            </label>

            <select id="chat-topic" class="select"></select>

            <label>
                <input type="checkbox" id="chat-autovoice" checked>
                Leer respuestas en voz alta
            </label>

            <button type="button"
                id="chat-restart"
                class="btn btn-outline">
                Nueva conversación
            </button>

            <div id="chat-messages"
                role="log"
                aria-label="Conversación con Kapi"
                style="
                    display:flex;
                    flex-direction:column;
                    gap:14px;
                    max-height:430px;
                    overflow-y:auto;
                    padding:10px;
                ">
            </div>

            <p id="chat-status"
                role="status"
                class="feedback">
            </p>

            <label for="chat-input">
                Tu respuesta
            </label>

            <textarea id="chat-input"
                class="input"
                maxlength="500"
                rows="3"
                placeholder="Habla o escribe en inglés..."
                style="height:90px;resize:vertical">
            </textarea>

            <div class="actions">
                <button type="button"
                    id="chat-mic"
                    class="btn btn-outline">
                    🎙 Hablar
                </button>

                <button type="button"
                    id="chat-send"
                    class="btn btn-primary">
                    Enviar mensaje
                </button>
            </div>

            <small class="muted">
                Tus mensajes se procesan mediante IA.
                No introduzcas datos privados.
                La corrección se basa en el texto reconocido,
                no en una evaluación fonética.
            </small>

        </div>
    `;

    $('contenido').append(page);

    const nav = button(
        '◉ Conversación IA',
        openChat,
        'nav-link'
    );

    nav.dataset.page = 'conversacion';

    document.querySelector('.sidebar').insertBefore(
        nav,
        document.querySelector('.side-note')
    );

    const home = element('article', undefined, 'card');

    home.append(
        element('h2', 'Conversaciones con IA'),
        element(
            'p',
            'Habla con Kapi y recibe correcciones personalizadas.'
        ),
        button('Hablar con Kapi', openChat)
    );

    $('inicio').append(home);

    const topic = $('chat-topic');
    const messages = $('chat-messages');
    const input = $('chat-input');
    const status = $('chat-status');
    const mic = $('chat-mic');
    const send = $('chat-send');
    const mascot = $('chat-mascot');

    situations.forEach(s => {
        const option = element('option', s[1]);

        option.value = s[0];

        topic.append(option);
    });

    function openChat() {
        if (!state.profile) {
            show('perfil');
            return;
        }

        show('conversacion');

        if (owner !== state) {
            resetChat();
        }

        $('chat-level').textContent =
            `Nivel ${level()} · Practica a tu ritmo`;
    }

    function updateControls() {
        send.disabled = busy || Boolean(microphone);
        input.disabled = busy;
        mic.disabled = busy;
        topic.disabled = busy;
        $('chat-restart').disabled = busy;
    }

    function stopAudio() {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
        }

        if (microphone) {
            const previous = microphone;

            microphone = null;

            previous.abort();
        }

        mascot.classList.remove('talking');
        mic.textContent = '🎙 Hablar';

        updateControls();
    }

    function resetChat() {
        generation++;

        stopAudio();

        owner = state;
        history = [];
        busy = false;

        messages.replaceChildren();

        input.value = '';
        status.textContent = '';
        status.className = 'feedback';

        const situation = situations.find(
            s => s[0] === topic.value
        ) || situations[0];

        addMessage(
            'assistant',
            situation[2],
            situation[3]
        );

        updateControls();
    }

    function speak(text) {
        if (!('speechSynthesis' in window)) {
            status.textContent = 'La voz no está disponible.';
            return;
        }

        speechSynthesis.cancel();

        const voice = new SpeechSynthesisUtterance(text);

        voice.lang = state.profile?.accent || 'en-GB';

        voice.rate =
            ['A1', 'A2'].includes(level()) ? 0.8 : 0.95;

        voice.onstart = () => {
            mascot.classList.add('talking');
        };

        voice.onend = () => {
            mascot.classList.remove('talking');
        };

        voice.onerror = () => {
            mascot.classList.remove('talking');
        };

        speechSynthesis.speak(voice);
    }

    function addMessage(role, text, translation = '') {
        const bubble = element('div');

        bubble.style.padding = '14px';
        bubble.style.borderRadius = '14px';
        bubble.style.maxWidth = '90%';
        bubble.style.overflowWrap = 'anywhere';

        if (role === 'assistant') {
            bubble.style.background = '#e1ead4';
            bubble.style.color = '#254631';
            bubble.style.alignSelf = 'flex-start';

            bubble.append(
                element('strong', 'Kapi'),
                element('p', text)
            );

            if (translation) {
                const details = element('details');

                details.append(
                    element('summary', 'Ver traducción'),
                    element('p', translation)
                );

                bubble.append(details);
            }

            bubble.append(
                button(
                    '🔊 Escuchar',
                    () => speak(text),
                    'btn btn-outline'
                )
            );

        } else {
            bubble.style.background = '#31694b';
            bubble.style.color = '#ffffff';
            bubble.style.alignSelf = 'flex-end';

            bubble.append(
                element('strong', 'Tú'),
                element('p', text)
            );
        }

        messages.append(bubble);

        history.push({
            role,
            content: text
        });

        messages.scrollTop = messages.scrollHeight;
    }

    function addCorrection(corrected, explanation) {
        if (!corrected && !explanation) return;

        const correction = element('div', undefined, 'card');

        correction.style.border = '2px solid #8caf77';

        correction.append(
            element('strong', '🌿 Corrección de Kapi')
        );

        if (corrected) {
            correction.append(
                element('p', corrected),
                button(
                    'Escuchar corrección',
                    () => speak(corrected),
                    'btn btn-outline'
                )
            );
        }

        if (explanation) {
            correction.append(
                element('p', explanation)
            );
        }

        messages.append(correction);

        messages.scrollTop = messages.scrollHeight;
    }

    async function sendMessage() {
        const text = input.value.trim();

        if (!text || busy || microphone) return;

        if (!window.kapiAccounts?.active) {
            status.textContent =
                'Inicia sesión para hablar con Kapi.';
            return;
        }

        if (owner !== state || !state.profile) return;

        const current = generation;
        const currentOwner = state;

        stopAudio();

        busy = true;

        updateControls();

        status.className = 'feedback';
        status.textContent = 'Kapi está pensando…';

        try {
            const result = await window.kapiAccounts.chat({
                message: text,
                level: level(),
                topic: topic.value,
                history: history.slice(-8)
            });

            if (
                generation !== current ||
                state !== currentOwner
            ) return;

            if (typeof result?.reply !== 'string') {
                throw new Error('Respuesta incorrecta de Kapi.');
            }

            addMessage('user', text);

            input.value = '';

            addCorrection(
                result.corrected,
                result.explanation
            );

            addMessage(
                'assistant',
                result.reply,
                result.translation
            );

            status.textContent = '';

            if (
                $('chat-autovoice').checked &&
                !page.hidden &&
                !$('app-layout').hidden
            ) {
                speak(result.reply);
            }

        } catch (error) {
            if (
                generation !== current ||
                state !== currentOwner
            ) return;

            status.className = 'feedback bad';
            status.textContent = error.message;

        } finally {
            if (generation === current) {
                busy = false;
                updateControls();
            }
        }
    }

    function recordVoice() {
        if (microphone) {
            microphone.stop();
            return;
        }

        if (busy) return;

        const Speech =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!Speech) {
            status.textContent =
                'El navegador no admite el reconocimiento de voz. Prueba Chrome o escribe tu respuesta.';
            return;
        }

        stopAudio();

        const sr = new Speech();
        const current = generation;

        microphone = sr;

        sr.lang = state.profile?.accent || 'en-GB';
        sr.interimResults = false;
        sr.continuous = false;

        sr.onstart = () => {
            mic.textContent = 'Detener micrófono';
            status.textContent = 'Kapi te está escuchando…';

            updateControls();
        };

        sr.onresult = event => {
            if (
                microphone !== sr ||
                current !== generation
            ) return;

            input.value =
                event.results[0][0].transcript.slice(0, 500);

            status.textContent =
                'Revisa tu frase y pulsa Enviar mensaje.';
        };

        sr.onerror = event => {
            if (microphone !== sr) return;

            status.textContent =
                'Error de reconocimiento: ' + event.error;
        };

        sr.onend = () => {
            if (microphone !== sr) return;

            microphone = null;
            mic.textContent = '🎙 Hablar';

            updateControls();
        };

        try {
            sr.start();
            updateControls();

        } catch {
            microphone = null;

            status.textContent =
                'No se pudo activar el micrófono.';

            updateControls();
        }
    }

    send.onclick = sendMessage;
    mic.onclick = recordVoice;
    topic.onchange = resetChat;

    $('chat-restart').onclick = resetChat;

    input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    });

    const observer = new MutationObserver(() => {
        if (owner && owner !== state) {
            generation++;

            stopAudio();

            history = [];
            owner = null;
            busy = false;

            messages.replaceChildren();

            input.value = '';
            status.textContent = '';

            updateControls();
        }

        if (page.hidden || $('app-layout').hidden) {
            stopAudio();
        }
    });

    observer.observe(page, {
        attributes: true,
        attributeFilter: ['hidden']
    });

    observer.observe($('app-layout'), {
        attributes: true,
        attributeFilter: ['hidden']
    });

    document.querySelector('footer').textContent =
        'Kapi English · Versión 0.5 · Hecho por Daniel González Roca';

})();
