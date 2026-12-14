(() => {
    const page = document.getElementById('conversacion');
    const input = document.getElementById('chat-input');
    const send = document.getElementById('chat-send');
    const status = document.getElementById('chat-status');
    const autoVoice = document.getElementById('chat-autovoice');
    const layout = document.getElementById('app-layout');

    const label = document.createElement('label');
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.id = 'chat-auto-send';

    label.append(
        check,
        document.createTextNode(' Enviar automáticamente al terminar de hablar')
    );

    autoVoice.closest('label').after(label);

    let pending = false;

    function autoSend() {
        if (
            status.textContent ===
            'Revisa tu frase y pulsa Enviar mensaje.' &&
            check.checked
        ) {
            pending = true;
        }

        if (
            !check.checked ||
            page.hidden ||
            layout.hidden ||
            status.textContent !==
            'Revisa tu frase y pulsa Enviar mensaje.'
        ) {
            pending = false;
            return;
        }

        if (pending && !send.disabled && input.value.trim()) {
            pending = false;
            send.click();
        }
    }

    const observer = new MutationObserver(autoSend);

    observer.observe(status, {
        childList: true,
        subtree: true,
        characterData: true
    });

    observer.observe(send, {
        attributes: true,
        attributeFilter: ['disabled']
    });

    observer.observe(page, {
        attributes: true,
        attributeFilter: ['hidden']
    });

    observer.observe(layout, {
        attributes: true,
        attributeFilter: ['hidden']
    });

    check.addEventListener('change', autoSend);

    document.querySelector('footer').textContent =
        'Kapi English · Versión 0.6 · Hecho por Daniel González Roca';
})();