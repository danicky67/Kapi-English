(() => {
    const $ = id => document.getElementById(id);
    const learning = window.kapiLearning;
    if (!learning || !$('ruta') || !$('app-layout')) return;

    const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const skills = ['Gramática', 'Vocabulario', 'Escucha', 'Conversación'];
    // [enunciado, respuesta correcta, distractor, distractor]
    const bank = {
        A1: [
            [['I ___ happy.', 'am', 'is', 'are'], ['She ___ a dog.', 'has', 'have', 'having']],
            [['¿Cómo se dice «manzana»?', 'apple', 'bread', 'milk'], ['¿Cómo se dice «mañana» (día siguiente)?', 'tomorrow', 'yesterday', 'today']],
            [['I live in Spain.', 'Vivo en España.', 'Voy a España.', 'Soy de Francia.'], ['Open the door, please.', 'Abre la puerta, por favor.', 'Cierra la ventana.', 'Lee el libro.']],
            [['How are you?', 'I am fine, thanks.', 'I am twenty years.', 'It is a pen.'], ['Nice to meet you!', 'Nice to meet you too!', 'Yes, I have.', 'It is Monday.']]
        ],
        A2: [
            [['Yesterday we ___ to the park.', 'went', 'go', 'gone'], ['There ___ two chairs in the room.', 'are', 'is', 'be']],
            [['¿Qué significa «appointment»?', 'Cita', 'Apartamento', 'Asignatura'], ['¿Qué significa «borrow»?', 'Pedir prestado', 'Prestar', 'Comprar']],
            [['The train leaves at half past six.', 'El tren sale a las seis y media.', 'El tren sale a las cinco.', 'El tren llega a las seis y media.'], ['I bought a jacket last week.', 'Compré una chaqueta la semana pasada.', 'Compraré un abrigo mañana.', 'Vendí una chaqueta ayer.']],
            [['Could I have the menu, please?', 'Of course. Here you are.', 'No, I am twenty.', 'I went home yesterday.'], ['Excuse me, where is the station?', 'Go straight and turn left.', 'I like pizza.', 'It was expensive.']]
        ],
        B1: [
            [['I have lived here ___ 2020.', 'since', 'for', 'during'], ['If it rains, we ___ at home.', 'will stay', 'stayed', 'would stayed']],
            [['¿Qué significa «afford»?', 'Poder permitirse algo', 'Rechazar una oferta', 'Tener miedo'], ['¿Qué significa «reliable»?', 'Fiable', 'Ruidoso', 'Avergonzado']],
            [['Although it was raining, we went out.', 'Aunque llovía, salimos.', 'Salimos porque hacía sol.', 'No salimos porque llovía.'], ['I have never been abroad.', 'Nunca he estado en el extranjero.', 'Siempre viajo al extranjero.', 'Me acabo de mudar.']],
            [['What would you do if you lost your phone?', 'I would try to find it.', 'I will lost it.', 'I am find it.'], ['Do you mind if I open the window?', 'Not at all. Go ahead.', 'Yes, I have a window.', 'I opened it tomorrow.']]
        ],
        B2: [
            [['If I had known, I ___ earlier.', 'would have arrived', 'will arrive', 'would arrived'], ['The report ___ by Friday.', 'must be finished', 'must finish it', 'must have finish']],
            [['¿Qué significa «reluctant»?', 'Reacio', 'Entusiasmado', 'Relajado'], ['¿Qué significa «outcome»?', 'Resultado', 'Entrada', 'Excusa']],
            [['The meeting was postponed due to unforeseen circumstances.', 'La reunión se aplazó por circunstancias imprevistas.', 'La reunión se adelantó por petición popular.', 'La reunión terminó a tiempo.'], ['She managed to meet the deadline despite the setbacks.', 'Consiguió cumplir el plazo pese a los contratiempos.', 'Pidió ampliar el plazo sin dificultades.', 'Canceló el proyecto por falta de tiempo.']],
            [['I am afraid I disagree with your proposal.', 'Could you explain your concerns?', 'You are disagree.', 'I propose yesterday.'], ['What are the drawbacks of remote work?', 'It can make collaboration more challenging.', 'I am working at home yesterday.', 'It is a work remote.']]
        ],
        C1: [
            [['Rarely ___ such a convincing argument.', 'have I heard', 'I have heard', 'I heard have'], ['Had they acted sooner, the problem ___.', 'might have been avoided', 'might avoided', 'will have avoid']],
            [['¿Qué significa «mitigate»?', 'Atenuar', 'Exagerar', 'Impedir totalmente'], ['¿Qué significa «ambiguous»?', 'Que admite varias interpretaciones', 'Que resulta evidente', 'Que es obligatorio']],
            [['The findings should be interpreted with considerable caution.', 'Los resultados deben interpretarse con bastante cautela.', 'Los resultados son concluyentes.', 'Los hallazgos carecen de importancia.'], ['Her account was at odds with the available evidence.', 'Su versión contradecía las pruebas disponibles.', 'Su relato confirmaba todas las pruebas.', 'Su cuenta bancaria estaba bloqueada.']],
            [['How might we reconcile these competing priorities?', 'By identifying where our objectives overlap.', 'By reconcile all of them yesterday.', 'There is no priorities.'], ['I would argue that the evidence is inconclusive.', 'That is a fair point, though further research may help.', 'I am agree evidence is no.', 'The evidence were finish.']]
        ],
        C2: [
            [['So compelling ___ that few questioned it.', 'was her testimony', 'her testimony was', 'did her testimony was'], ['Were it not for your help, we ___.', 'would be in serious trouble', 'will be in serious trouble', 'would have be trouble']],
            [['¿Qué significa «equivocal»?', 'Ambiguo o poco concluyente', 'Indudablemente correcto', 'Igualitario'], ['¿Qué significa «perfunctory»?', 'Hecho sin verdadero interés o cuidado', 'Exhaustivamente investigado', 'Realizado con entusiasmo']],
            [['His ostensibly impartial remarks belied a clear bias.', 'Sus comentarios aparentemente imparciales ocultaban un sesgo claro.', 'Sus comentarios demostraban una neutralidad absoluta.', 'Sus comentarios reconocían abiertamente el sesgo.'], ['The proposal is not without merit, albeit somewhat impractical.', 'La propuesta tiene mérito, aunque es algo poco práctica.', 'La propuesta no tiene ningún mérito y es imposible.', 'La propuesta es completamente práctica.']],
            [['Is that distinction substantive or merely semantic?', 'It has tangible implications beyond the terminology.', 'It is substance semantics yesterday.', 'I have semantic distinction.'], ['How do you account for this apparent inconsistency?', 'The two claims rest on different underlying assumptions.', 'It accounts inconsistent.', 'I account for tomorrow.']]
        ]
    };
    const cosmetics = [
        ['original', 'Explorador', 0, '#eac16e'],
        ['forest', 'Guardián del bosque', 50, '#a7e58c'],
        ['ocean', 'Viajero del océano', 100, '#6dd9ef'],
        ['royal', 'Corona del maestro', 180, '#f2cb68']
    ];
    const current = () => learning.get();
    const day = () => dayKey();
    const lv = () => levels.includes(current().profile?.level) ? current().profile.level : 'A1';
    function game() {
        const s = current();
        s.adventure ||= {coins:0, completed:{}, bosses:{}, daily:{}, owned:['original'], equipped:'original'};
        return s.adventure;
    }
    function daily() {
        const g = game();
        g.daily[day()] ||= {wins:0, claimed:[], chest:false};
        return g.daily[day()];
    }
    function persist() { save(); refresh(); }
    function el(tag, text, cls) {
        const n = document.createElement(tag);
        if (text !== undefined) n.textContent = text;
        if (cls) n.className = cls;
        return n;
    }
    function btn(text, fn, cls = 'btn btn-primary') {
        const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b;
    }
    function go(id) { document.querySelector(`.sidebar [data-page="${id}"]`)?.click(); }
    function page(id) { const p = el('section', undefined, 'page'); p.id = id; p.hidden = true; $('contenido').append(p); return p; }
    const tree = page('habilidades');
    const shop = page('campamento');
    const vocab = page('mi-vocabulario');
    const style = el('style');
    style.textContent = `
      .adv-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
      .adv-toolbar>*{flex:1;min-width:120px}
      .adv-title{font-size:clamp(1.7rem,5vw,2.4rem);letter-spacing:-.04em;margin:8px 0}
      .adv-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:18px 0}
      .adv-lane{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:12px 3px;border:1px solid #3c5143;background:#182720;border-radius:12px;min-width:0}
      .adv-lane h3{font-size:clamp(.65rem,2.5vw,.95rem);min-height:32px;overflow-wrap:anywhere;margin:0}
      .adv-node{border:3px solid #aebf8b;background:#b7d77f;color:#172417;border-radius:50%;width:clamp(42px,10vw,64px);height:clamp(42px,10vw,64px);font-size:1.2rem;font-weight:800;box-shadow:0 4px #50643d;cursor:pointer}
      .adv-node:disabled{background:#46564d;color:#c0cdc1;border-color:#63736a;box-shadow:0 4px #26332b;cursor:not-allowed}
      .adv-node.done{background:#416e4c;color:#fff;border-color:#9bd38f}
      .adv-connector{width:3px;height:22px;background:#627952}
      .adv-mini{font-size:10px;color:#b9c9b9;line-height:1.25}
      .adv-card{background:#1b2b24;border:1px solid #43594a;padding:16px;border-radius:12px;margin:12px 0}
      .adv-card h2,.adv-card h3{margin:0 0 8px}
      .adv-choices{display:grid;gap:9px;margin:16px 0}
      .adv-choices button{text-align:left;white-space:normal;min-height:46px}
      .adv-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px}
      .adv-wallet{color:#f2cb68!important;font-weight:800}
      .adv-award{color:#d7eda8;font-weight:800;animation:adv-pop .3s ease-out}
      @keyframes adv-pop{from{transform:scale(.94);opacity:.2}to{transform:scale(1);opacity:1}}
      .adv-cosmetic{height:74px;width:74px;object-fit:cover;border-radius:50%;border:4px solid;margin-bottom:8px}
      @media(prefers-reduced-motion:reduce){.adv-award{animation:none}}
    `;
    document.head.append(style);
    function openTree() { if (!current().profile) return go('perfil'); show('habilidades'); renderTree(); }
    function openShop() { if (!current().profile) return go('perfil'); show('campamento'); renderShop(); }
    function openVocab() { if (!current().profile) return go('perfil'); show('mi-vocabulario'); renderVocab(); }
    const wallet = btn('0 monedas', openShop, 'btn btn-outline adv-wallet');
    document.querySelector('.top-stats')?.append(wallet);
    function refresh() {
        if (!current().profile) { wallet.hidden = true; return; }
        wallet.hidden = false;
        const g = game(); wallet.textContent = `${g.coins} monedas`;
        const fab = document.querySelector('.kapi-fab');
        if (fab) fab.style.borderColor = (cosmetics.find(c => c[0] === g.equipped) || cosmetics[0])[3];
    }
    function decorateMap() {
        const header = $('ruta').querySelector('.world-head');
        if (!header || $('adv-map-actions')) return;
        const tools = el('div', undefined, 'adv-toolbar'); tools.id = 'adv-map-actions';
        tools.append(btn('Árbol de habilidades', openTree), btn('Campamento', openShop, 'btn btn-outline'), btn('Mi vocabulario', openVocab, 'btn btn-outline'));
        header.after(tools);
    }
    new MutationObserver(decorateMap).observe($('ruta'), {childList:true});
    decorateMap();
    const key = (l, skill, stage) => `${l}:${skill}:${stage}`;
    function mastered(l) { return Array.from({length:8},(_,i)=>key(l,Math.floor(i/2),i%2)).every(k=>game().completed[k]); }
    function heading(p, title, sub) {
        p.replaceChildren(btn('‹ Volver al mapa', () => go('ruta'), 'btn btn-outline'), el('h1', title, 'adv-title'), el('p', sub, 'muted'));
    }
    function renderTree() {
        const l = lv(), g = game();
        heading(tree, `Árbol ${l}`, 'Cuatro ramas, ocho pruebas y un desafío final.');
        const toolbar = el('div', undefined, 'adv-toolbar');
        toolbar.append(btn('Conversar con Kapi', ()=>go('conversacion'),'btn btn-outline'),btn('Cambiar mundo',()=>go('ruta'),'btn btn-outline'));
        tree.append(toolbar);
        const grid = el('div', undefined, 'adv-grid');
        skills.forEach((name, skill) => {
            const lane = el('div', undefined, 'adv-lane'); lane.append(el('h3', name));
            for (let stage=0; stage<2;stage++) {
                const k = key(l,skill,stage), done = !!g.completed[k];
                const b = btn(done?'✓':String(stage+1),()=>quiz(l,skill,stage),`adv-node${done?' done':''}`);
                b.disabled = stage===1 && !g.completed[key(l,skill,0)];
                b.setAttribute('aria-label',`${name}, prueba ${stage+1}${done?', superada':b.disabled?', bloqueada':''}`);
                if(stage)lane.append(el('div',undefined,'adv-connector'));
                lane.append(b,el('span',done?'Superada':b.disabled?'Bloqueada':'Jugar','adv-mini'));
            }
            grid.append(lane);
        });
        const boss = el('div', undefined, 'adv-card');
        boss.append(el('h2','Desafío final'),el('p',g.bosses[l]?'¡Mundo superado! Puedes repetir el desafío.':'Supera las ocho pruebas para desbloquearlo. Necesitas 4 de 4 aciertos.'));
        const b = btn(g.bosses[l]?'Repetir desafío':'Entrar al desafío',()=>quiz(l,-1,0)); b.disabled = !mastered(l); boss.append(b);
        tree.append(grid,boss);
    }
    function shuffled(a) { return a.map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.x); }
    function speak(text) {
        if(!('speechSynthesis' in window)) return false;
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang=current().profile?.accent||'en-GB'; u.rate=.85; speechSynthesis.speak(u); return true;
    }
    function quiz(l, skill, stage) {
        const owner = current(), g = game(), isBoss = skill===-1;
        if(isBoss ? !mastered(l) : stage===1&&!g.completed[key(l,skill,0)]) return;
        const questions = isBoss ? bank[l].map((pair,i)=>({q:pair[1],skill:i})) : [{q:bank[l][skill][stage],skill}];
        let i=0, score=0, closed=false;
        function render() {
            if(current()!==owner) return;
            heading(tree,isBoss?'Desafío final':`${skills[skill]} · ${l}`,`Prueba ${i+1} de ${questions.length}`);
            const item=questions[i], [prompt,correct,...wrong]=item.q;
            const card=el('div',undefined,'adv-card');
            if(item.skill===2){
                card.append(el('h2','Escucha y elige el significado'),btn('Reproducir audio',()=>{if(!speak(prompt))hint.textContent=prompt;},'btn btn-outline'));
            }else card.append(el('h2',prompt));
            const hint=el('p','','muted');
            if(item.skill===2)card.append(btn('Mostrar texto de apoyo',()=>hint.textContent=prompt,'btn btn-outline'));
            const options=el('div',undefined,'adv-choices'), feedback=el('p','','feedback');
            feedback.setAttribute('role','status');
            let answered=false;
            shuffled([correct,...wrong]).forEach(answer=>options.append(btn(answer,()=>{
                if(answered||current()!==owner||tree.hidden||$('app-layout').hidden) return;
                answered=true; const ok=answer===correct; if(ok)score++;
                options.querySelectorAll('button').forEach(b=>b.disabled=true);
                feedback.textContent=ok?'¡Correcto!':`Respuesta correcta: ${correct}`;
                feedback.style.color=ok?'#b7d77f':'#ffaaa0';
                card.append(btn(i+1===questions.length?'Ver resultado':'Siguiente',()=>{if(++i===questions.length)finish();else render();}));
            },'btn btn-outline')));
            card.append(hint,options,feedback); tree.append(card);
        }
        function finish(){
            if(closed||current()!==owner||tree.hidden||$('app-layout').hidden)return; closed=true;
            const ok=score===questions.length; let reward=0;
            if(ok){
                if(isBoss&&!g.bosses[l]){g.bosses[l]=true;reward=60;}
                if(!isBoss&&!g.completed[key(l,skill,stage)]){g.completed[key(l,skill,stage)]=true;reward=15;}
                if(reward){g.coins+=reward;daily().wins++;persist();}
            }
            heading(tree,ok?'¡Prueba superada!':'Sigue practicando',`${score}/${questions.length} aciertos`);
            const card=el('div',undefined,'adv-card');
            card.append(el('h2',reward?`+${reward} monedas`:ok?'Repaso completado':'Vuelve a intentarlo','adv-award'),btn(ok?'Continuar':'Reintentar',ok?renderTree:()=>quiz(l,skill,stage)),btn('Volver al árbol',renderTree,'btn btn-outline'));
            tree.append(card);
        }
        render();
    }
    function renderVocab() {
        const owner = current(), g = game();
        g.vocabulary ||= [];
        heading(vocab, 'Mi vocabulario', 'Guarda palabras nuevas y repásalas cuando quieras.');
        const card = el('div', undefined, 'adv-card');
        const en = el('input',undefined,'input'), es = el('input',undefined,'input');
        en.placeholder = 'Palabra en inglés'; es.placeholder = 'Significado en español';
        en.setAttribute('aria-label','Palabra en inglés'); es.setAttribute('aria-label','Significado en español');
        en.maxLength = es.maxLength = 100;
        const form = el('div',undefined,'adv-choices');
        const feedback = el('p','','feedback'); feedback.setAttribute('role','status');
        form.append(en,es,btn('Guardar palabra',()=>{
            if(current()!==owner)return;
            const a=en.value.trim(),b=es.value.trim();
            if(!a||!b){feedback.textContent='Completa los dos campos.';return;}
            if(g.vocabulary.some(w=>w.en.toLowerCase()===a.toLowerCase())){feedback.textContent='Ya tienes esta palabra.';return;}
            if(g.vocabulary.length>=200){feedback.textContent='Has alcanzado el límite de 200 palabras.';return;}
            g.vocabulary.push({en:a,es:b});persist();renderVocab();
        }),feedback);card.append(form);vocab.append(card);
        if(!g.vocabulary.length)vocab.append(el('p','Todavía no tienes palabras guardadas.','muted'));
        [...g.vocabulary].reverse().forEach(w=>{
            const c=el('div',undefined,'adv-card'),translation=el('p',w.es);translation.hidden=true;
            c.append(el('h3',w.en),translation,btn('Ver significado',()=>translation.hidden=!translation.hidden,'btn btn-outline'),btn('Escuchar',()=>speak(w.en),'btn btn-outline'),btn('Eliminar',()=>{if(current()!==owner)return;g.vocabulary=g.vocabulary.filter(x=>x!==w);persist();renderVocab();},'btn btn-outline'));vocab.append(c);
        });
    }
    function renderShop(){
        const owner=current(),g=game(),d=daily();
        heading(shop,'Campamento de Kapi',`${g.coins} monedas · Recompensas virtuales`);
        const missions=[['first','Supera una prueba nueva',d.wins>=1,20],['three','Supera tres pruebas nuevas',d.wins>=3,40],['practice','Completa una actividad diaria',Number(owner.days?.[day()]?.activities||0)>=1,20]];
        const mc=el('div',undefined,'adv-card');mc.append(el('h2','Misiones de hoy'));
        missions.forEach(([id,title,ok,reward])=>{
            const done=d.claimed.includes(id),row=el('div',undefined,'adv-toolbar');
            row.append(el('p',`${title} · +${reward}`));
            const b=btn(done?'Reclamada':'Reclamar',()=>{if(current()!==owner||d.claimed.includes(id)||day()!==date)return;d.claimed.push(id);g.coins+=reward;persist();renderShop();},'btn btn-outline');
            const date=day();b.disabled=!ok||done;row.append(b);mc.append(row);
        });
        const chest=btn(d.chest?'Cofre abierto':'Abrir cofre diario (+30 monedas)',()=>{if(current()!==owner||d.chest||d.claimed.length<2||day()!==today)return;d.chest=true;g.coins+=30;persist();renderShop();});
        const today=day();chest.disabled=d.chest||d.claimed.length<2;mc.append(el('p','Reclama dos misiones para abrir el cofre.'),chest);shop.append(mc);
        const store=el('div',undefined,'adv-card');store.append(el('h2','Personaliza a Kapi'),el('p','Desbloquea marcos para su avatar. No se utiliza dinero real.','muted'));
        const grid=el('div',undefined,'adv-options');
        cosmetics.forEach(([id,title,price,color])=>{
            const card=el('div',undefined,'adv-card'),img=el('img',undefined,'adv-cosmetic');img.src='kapi.png';img.onerror=()=>{img.onerror=null;img.src='kapi.svg';};img.alt='Kapi';img.style.borderColor=color;
            const owned=g.owned.includes(id), equipped=g.equipped===id;
            const b=btn(equipped?'Equipado':owned?'Equipar':`${price} monedas`,()=>{
                if(current()!==owner)return;if(!g.owned.includes(id)){if(g.coins<price)return;g.coins-=price;g.owned.push(id);}g.equipped=id;persist();renderShop();
            },'btn btn-outline');b.disabled=equipped||(!owned&&g.coins<price);card.append(img,el('h3',title),b);grid.append(card);
        });store.append(grid);shop.append(store);
        const badges=el('div',undefined,'adv-card');badges.append(el('h2','Logros'));
        const completed=Object.keys(g.completed).length, bosses=Object.keys(g.bosses).length;
        [['Primer paso',completed>=1],['Explorador',completed>=8],['Maestro de un mundo',bosses>=1],['Gran maestro',bosses>=6]].forEach(([name,ok])=>badges.append(el('p',`${ok?'✓':'○'} ${name}`)));shop.append(badges);
    }
    new MutationObserver(()=>{refresh();if($('app-layout').hidden){tree.replaceChildren();shop.replaceChildren();vocab.replaceChildren();if('speechSynthesis'in window)speechSynthesis.cancel();}else if(!tree.hidden)renderTree();else if(!shop.hidden)renderShop();else if(!vocab.hidden)renderVocab();}).observe($('app-layout'),{attributes:true,attributeFilter:['hidden']});
    const oldShow=show;
    show=function(id){oldShow(id);refresh();if(id==='habilidades'||id==='campamento'||id==='mi-vocabulario')document.querySelector('.game-tab[data-target="ruta"]')?.setAttribute('aria-current','page');};
    const guide = $('guide-actions');
    if(guide){
        guide.append(btn('Árbol de habilidades',()=>{guide.closest('dialog')?.close();openTree();},'btn btn-outline'),btn('Mi vocabulario',()=>{guide.closest('dialog')?.close();openVocab();},'btn btn-outline'),btn('Campamento',()=>{guide.closest('dialog')?.close();openShop();},'btn btn-outline'));
    }
    const forgot = btn('¿Has olvidado tu contraseña?', () => { location.href = 'password.html'; }, 'btn btn-outline');
    if (window.KAPI_CONFIG?.url) $('account-form')?.append(forgot);
    refresh();
    document.querySelector('footer').textContent='Kapi English · v1.0';
})();
