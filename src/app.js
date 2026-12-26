/* ══ umh8695 · interfaz. Los números salen de src/nucleo.js, los retos de src/retos.js y los textos docentes de src/labs.js (JSON del profesorado).
   Ciclo de cada laboratorio: 1 predice (pre-test) → 2 experimenta → 3 explica → 4 practica (post-test, ruta adaptativa y repaso espaciado).
   Idiomas: el español está escrito aquí y se traduce con t(); los textos de LABS llevan sus tres idiomas. ══ */
const STEPS = ['Inicio', 'Ruta', 'Progreso'];
const HUBS = [...MISIONES.map(m => m.hub), 'Profesorado'];
const H0 = STEPS.length, HPROF = H0 + MISIONES.length;
const NAV = [['Empezar', 'Seis laboratorios; funciona sin clave.'], ['Ver mi progreso', 'Sigue la recomendación o elige un laboratorio.'], ['Volver al inicio', 'Exporta tu registro solo si participas en un estudio.'],
  ...MISIONES.map(() => ['Volver a la ruta', 'Predice, experimenta, explica y practica.']), ['Volver al inicio', 'Nada sale de este navegador.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaProgreso, [HPROF]: pintaProf};
MISIONES.forEach((m, i) => { RENDER[H0 + i] = () => pintaLab(m.id); });
const GLOS = [
  ['¿Qué es umh8695?', 'Seis laboratorios interactivos de apoyo a la asignatura Mecanismos patológicos en trastornos de la piel (UMH 8695 · UPO FA0510): diversidad de la microbiota de la piel, cultivo y recuento de microorganismos, biopelículas y antimicrobianos, citocinas (ELISA, dilución y citometría), expresión génica por PCR cuantitativa (2^−ΔΔCt) y cierre de una herida in vitro. Todo funciona en tu navegador, sin cuenta y sin clave.'],
  ['Predecir, experimentar, explicar', 'Cada laboratorio empieza con una predicción (el pre-test), sigue con el simulador para comprobarla, te pide explicar el porqué y termina con práctica corregida por código (el post-test).'],
  ['Ruta adaptativa', 'Un modelo de dominio por tema (Bayesian Knowledge Tracing con olvido de semivida 14 días) decide qué laboratorio te conviene y te dice por qué. Dentro de cada laboratorio, las cajas de Leitner reparten el repaso y se intercalan los tipos de reto.'],
  ['Tutor de IA', 'Con tu clave, un tutor socrático (diseño inspirado en Kestin et al., 2025) te guía paso a paso. Recibe la solución resuelta para orientarte, pero el código elimina de su respuesta cualquier frase que la revele. Sin clave, tienes pistas graduadas.'],
  ['Datos simulados y código en R', 'Todos los datos de los laboratorios son simulados o ilustrativos y los modelos son simplificaciones docentes: sirven para razonar y practicar el cálculo, no para diagnosticar, orientar un tratamiento ni diseñar o interpretar un experimento real. La abundancia relativa y los índices de diversidad (Shannon, Simpson, equitatividad), el recuento en placa y el crecimiento exponencial, la reducción logarítmica y el corte de densidad óptica de una biopelícula, la curva patrón lineal de un ELISA, el porcentaje de células positivas, el método 2^−ΔΔCt de la PCR cuantitativa (con eficiencia del 100 %) y el cierre de una herida in vitro son cálculos habituales con hipótesis simplificadoras (cultivo ideal, tramo lineal, ritmo constante); los umbrales de recuento y de saturación son orientaciones docentes, no normas. La app no sustituye las clases, los seminarios ni el laboratorio, no prepara la prueba escrita ni la presentación del club de revistas y no sustituye los libros del programa. Cada simulador ofrece el código en R equivalente (R es gratuito).'],
  ['Contenido pendiente de revisión', 'Los objetivos oficiales de la ficha de la UMH se copian literalmente. El resto de textos docentes son propuestas pendientes de revisión por el profesorado, que puede corregirlas en su panel sin tocar el código.'],
  ['Privacidad', 'Tus respuestas, explicaciones y progreso se guardan solo en este navegador. Solo si usas el tutor de IA sale hacia tu proveedor el reto y lo que escribes, con los datos personales enmascarados y tras un aviso previo.'],
  ['Datos para investigación', 'Puedes exportar un registro anónimo (seudónimo aleatorio, sin hora exacta y sin tus textos salvo que lo marques). Exportar es voluntario. Para publicar resultados hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.']
];

/* ── utilidades de texto y números ── */
const L = (o, l = LANG) => o === null || o === undefined ? '' : typeof o === 'string' ? o : (o[l] !== undefined ? o[l] : o.es || '');
const SUP = {'-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
function fmtN(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a && a < 0.01) { const e = Math.floor(Math.log10(a)); return (x / 10 ** e).toLocaleString(locale(), {maximumFractionDigits: 2}) + '·10' + String(e).split('').map(c => SUP[c]).join(''); }
  return x.toLocaleString(locale(), {maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3});
}
function rt(x, l = LANG) {
  if (x === null || x === undefined) return ''; if (typeof x === 'number') return fmtN(x); if (typeof x === 'boolean') return x ? t('sí') : t('no'); if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(y => rt(y, l)).join(' · '); if (x.j) return x.j.map(y => rt(y, l)).join('; '); if (x.t) return fillT(L(x.t, l), x.a, l); return L(x, l);
}
const fillT = (s, a, l = LANG) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const cap = s => s && /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;   // no convierte τ, µ… en mayúsculas griegas
const plt = reto => LABS[reto.lab].retos[reto.pl];
const enunciado = (reto, l = LANG) => cap(fillT(L(plt(reto).enun, l), reto.a, l));
const solucion = (reto, l = LANG) => cap(fillT(L(plt(reto).sol, l), reto.solA, l));
const pistaTxt = (reto, i) => cap(fillT(L(plt(reto).pistas[i]), reto.pistaA));
const okTxt = (reto, l = LANG) => reto.tipo === 'om' ? cap(rt(reto.opc[reto.ok], l)) : reto.tipo === 'vf' ? rt(reto.ok ? LABS.meta.vf.v : LABS.meta.vf.f, l) : reto.tipo === 'num' ? (reto.data && reto.data.anio ? String(reto.ok) : fmtN(reto.ok) + ' ' + ud(reto.unidad)).trim() : rt(reto.solA[0], l);
const temaDe = id => TEMAS.find(x => x.id === id);
const mision = id => MISIONES.find(m => m.id === id);
const hubDe = id => H0 + MISIONES.findIndex(m => m.id === id);
const pct = p => Math.round(p * 100);

/* ── estado (solo datos; las frases se traducen al pintar) ── */
const nuevoS = () => ({v: 1, pid: 'p-' + Math.random().toString(36).slice(2, 10), t0: Date.now(), labs: {}, hist: [], cajas: {}, log: [], tutor: {}});
let S = nuevoS(), MODO_DEMO = false, ENVIO_OK = false;
const KEYP = () => MODO_DEMO ? 'demo' : 'main';
const lab = id => S.labs[id] || (S.labs[id] = {fase: 0, pre: null, preResp: null, preConf: null, preShown: 0, prePistas: 0, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null});
const retoPre = id => nuevoReto(id, 'pre', hashStr(S.pid + '|' + id + '|pre'));
function registro(ev) { S.log.push({ts: Date.now(), ...ev}); if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000); guarda(); }
const temasIds = () => TEMAS.map(x => x.id);
const dom = () => dominios(S.hist, temasIds());
const hechas = () => MISIONES.filter(m => (S.labs[m.id]?.post || []).filter(x => x.ok).length >= 3).map(m => m.id);
const domLab = (id, D = dom()) => Math.min(...mision(id).temas.map(x => D[x].p));
let _expT = {};
function experimento(id) { const Lb = lab(id); Lb.exp++; if (Date.now() - (_expT[id] || 0) > 20000) { _expT[id] = Date.now(); registro({v: 'experimento', lab: id}); } else guarda(); if (Lb.fase === 1) pintaReto(id); }

/* ── pantallas de laboratorio: se crean a partir de MISIONES (8 secciones fuera del recorrido lineal) ── */
MISIONES.forEach((m, i) => {
  const s = document.createElement('section'); s.className = 'screen'; s.dataset.step = H0 + i; s.id = 'scr-' + m.id;
  s.innerHTML = `<header class="sh" style="--c:${m.c}"><div class="sh-ico">${ico(m.ico)}</div><div><p class="sh-step" id="lk-${m.id}"></p><h2 id="lt-${m.id}"></h2><p class="sh-lede" id="ld-${m.id}"></p></div></header>
    <ol class="fa-fases" id="fases-${m.id}"></ol>
    <div class="fa-lab"><div class="card fa-sim" id="sim-${m.id}"></div><div><div class="card fa-reto" id="reto-${m.id}" aria-live="polite"></div><div class="card fa-tutor" id="tutor-${m.id}"></div></div></div>
    <p class="fa-modelo" id="lm-${m.id}"></p>`;
  $('app').insertBefore(s, document.querySelector('[data-step="' + HPROF + '"]'));
});
const FASES = ['Predice', 'Experimenta', 'Explica', 'Practica'];
function pintaLab(id) {
  const m = mision(id), i = MISIONES.indexOf(m);
  $('lk-' + id).textContent = t('Laboratorio {0} de {1}', i + 1, MISIONES.length) + ' · ' + m.temas.join(' · ');
  $('lt-' + id).textContent = L(m.t); $('ld-' + id).textContent = L(m.d);
  $('lm-' + id).textContent = L(LABS.meta.modelo) + ' ' + L(LABS.meta.aviso);
  pintaFases(id); pintaSim(id); pintaReto(id); pintaTutor(id);
}
function pintaFases(id) { const f = lab(id).fase; $('fases-' + id).innerHTML = FASES.map((x, i) => `<li data-s="${i < f ? 'done' : i === f ? 'now' : ''}">${i < f ? '✓ ' : (i + 1) + ' · '}${esc(t(x))}</li>`).join(''); }
function pintaSim(id) {
  const box = $('sim-' + id), Lb = lab(id);
  SIM[id].pinta(box);
  box.classList.toggle('fa-bloq', Lb.fase === 0);
  if (Lb.fase === 0) { const v = document.createElement('div'); v.className = 'fa-velo'; v.innerHTML = `<p>${esc(t('Primero haz tu predicción: el simulador se abre después.'))}</p>`; box.appendChild(v); }
}

/* ── reto activo de un laboratorio: el de predicción en las fases 0–2 y el de práctica en la 3 ── */
function retoActivo(id) {
  const Lb = lab(id);
  if (Lb.fase < 3) return {reto: retoPre(id), resp: Lb.pre ? Lb.pre.resp : Lb.preResp, resuelto: Lb.fase >= 2, ok: Lb.pre ? Lb.pre.ok : null, ctx: 'pre'};
  if (!Lb.cur) nuevoPost(id);
  return {reto: Lb.cur.reto, resp: Lb.cur.resp, resuelto: !!Lb.cur.res, ok: Lb.cur.res ? Lb.cur.res.ok : null, ctx: 'post'};
}
function nuevoPost(id, plFijo = null) {
  const Lb = lab(id), e = plFijo ? {pl: plFijo, motivo: 'toca_repaso'} : eligePlantilla(id, S.cajas, Lb.ultimaPl);
  const seed = hashStr(S.pid + '|' + id + '|' + e.pl + '|' + (Lb.post.length + 1) + '|' + (Lb.cur ? Lb.cur.reto.seed : 0));
  Lb.cur = {reto: nuevoReto(id, e.pl, seed), motivo: e.motivo, shown: Date.now(), pistas: 0, resp: null, res: null}; Lb.ultimaPl = e.pl; guarda();
}
const MOTIVO = {nueva: 'Tipo de reto nuevo para ti', toca_repaso: 'Toca repasarlo (caja de Leitner)', menor_caja: 'Es el tipo de reto que menos dominas aquí'};

/* interfaz de respuesta según el tipo de reto */
function uiResp(id, reto, resp, cerrado) {
  const letra = i => 'ABCDE'[i];
  if (reto.tipo === 'om') return `<div class="fa-opc" role="group" aria-label="${esc(t('Opciones'))}">${reto.opc.map((o, i) => `<button type="button" data-r="${i}" aria-pressed="${resp === i}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === i ? 'fa-bien' : cerrado && resp === i ? 'fa-mal' : ''}"><span class="fa-let">${letra(i)}</span><span>${esc(cap(rt(o)))}</span></button>`).join('')}</div>`;
  if (reto.tipo === 'vf') return `<div class="fa-opc fa-vf" role="group">${[true, false].map(v => `<button type="button" data-r="${v}" aria-pressed="${resp === v}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === v ? 'fa-bien' : cerrado && resp === v ? 'fa-mal' : ''}">${esc(rt(v ? LABS.meta.vf.v : LABS.meta.vf.f))}</button>`).join('')}</div>`;
  if (reto.tipo === 'num') return `<div class="fa-num"><label class="sr-only" for="num-${id}">${esc(t('Tu respuesta'))}</label><input type="text" inputmode="decimal" id="num-${id}" autocomplete="off" value="${esc(resp ?? '')}" ${cerrado ? 'disabled' : ''} aria-label="${esc(t('Tu respuesta'))}"><span>${esc(ud(reto.unidad))}</span></div>`;
  return '';
}
/* datos visuales que acompañan algunos retos */
function extraReto(reto) { return ''; }
function pintaReto(id) {
  const Lb = lab(id), box = $('reto-' + id), K = LABS[id].ciclo;
  if (Lb.fase === 0) {
    const reto = retoPre(id); if (!Lb.preShown) { Lb.preShown = Date.now(); guarda(); }
    box.innerHTML = `<p class="fa-kicker">${esc(t('1 · Predice'))} <span class="fa-chip vio">${esc(t('pre-test'))}</span></p><p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, Lb.preResp, false)}
      <fieldset class="fa-conf"><legend>${esc(t('¿Cuánta confianza tienes en tu predicción?'))}</legend><div class="seg">${[1, 2, 3].map(c => `<button type="button" data-conf="${c}" aria-pressed="${Lb.preConf === c}">${esc(t(['Poca', 'Bastante', 'Mucha'][c - 1]))}</button>`).join('')}</div></fieldset>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="predice">${esc(t('Anotar mi predicción'))}</button></div><p class="help">${esc(t('No sabrás si aciertas hasta comprobarlo con el simulador.'))}</p>`;
  } else if (Lb.fase === 1) {
    const reto = retoPre(id);
    box.innerHTML = `<p class="fa-kicker">${esc(t('2 · Experimenta'))}</p><p class="fa-h">${esc(enunciado(reto))}</p><p>${esc(t('Tu predicción:'))} <b>${esc(respTxt(reto, Lb.pre.resp))}</b> · ${esc(t('confianza'))}: ${esc(t(['Poca', 'Bastante', 'Mucha'][(Lb.pre.conf || 2) - 1]))}</p>
      <div class="fa-pista">${esc(L(K.experimenta))}</div><p class="help">${esc(Lb.exp ? t('Has usado el simulador {0} vez/veces.', Lb.exp) : t('Usa el simulador de la izquierda (o de arriba, en el móvil).'))}</p>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="comprobado" ${Lb.exp ? '' : 'aria-disabled="true"'}>${esc(t('Ya lo he comprobado'))}</button></div>`;
  } else if (Lb.fase === 2) {
    const reto = retoPre(id), ok = Lb.pre.ok, ex = Lb.expl || {texto: '', conceptos: []};
    box.innerHTML = `<p class="fa-kicker">${esc(t('3 · Explica'))}</p><div class="fa-fb ${ok ? 'ok' : 'no'}" style="margin-top:0"><b>${esc(ok ? t('Tu predicción era correcta.') : t('Tu predicción no era correcta.'))}</b>${esc(solucion(reto))}</div>
      <p class="fa-h" style="margin-top:14px">${esc(L(K.explica))}</p><label class="sr-only" for="expl-${id}">${esc(t('Tu explicación'))}</label><textarea class="fa-ta" id="expl-${id}" rows="4">${esc(ex.texto)}</textarea>
      <div class="actions"><button class="btn btn-ghost" type="button" data-act="guardaExpl">${esc(t('Revisar mi explicación'))}</button>${getKey() ? `<button class="btn btn-ghost" type="button" data-act="iaExpl">${ico('sparkles')}${esc(t('Comentario del tutor de IA'))}</button>` : ''}</div>
      <div id="exc-${id}">${conceptosHTML(id, ex)}</div><div id="exia-${id}">${ex.ia ? `<div class="fa-msg a">${md(ex.ia)}</div>` : ''}</div>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="aPractica">${esc(t('Pasar a la práctica'))}</button></div>`;
  } else {
    const {reto} = retoActivo(id), c = Lb.cur, cerr = !!c.res, D = dom();
    box.innerHTML = `<p class="fa-kicker">${esc(t('4 · Practica'))} <span class="fa-chip">${esc(t(MOTIVO[c.motivo] || ''))}</span> <span class="fa-chip vio">${esc(reto.tema)}</span></p>
      <p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, c.resp, cerr)}
      ${cerr ? `<div class="fa-fb ${c.res.ok ? 'ok' : 'no'}"><b>${esc(c.res.ok ? t('¡Correcto!') : t('No es correcto. Respuesta: {0}', okTxt(reto)))}</b>${esc(solucion(reto))}</div><div class="actions"><button class="btn btn-primary" type="button" data-act="siguiente">${esc(t('Siguiente reto'))}${ico('right')}</button></div>`
        : `<div class="actions"><button class="btn btn-primary" type="button" data-act="responde">${esc(t('Comprobar'))}</button></div>`}
      <hr style="border:0;border-top:1px solid var(--linea-2);margin:16px 0 10px"><p class="help" style="margin:0 0 6px">${esc(t('Dominio en este laboratorio'))}</p>
      ${mision(id).temas.map(x => barraTema(x, D[x].p, mision(id).c)).join('')}<p class="help">${esc(t('Retos de práctica: {0} · correctos: {1}', Lb.post.length, Lb.post.filter(x => x.ok).length))}</p>`;
  }
}
const barraTema = (x, p, c = '#6B4FA8') => `<div class="fa-tbar" title="${esc(L(temaDe(x).t))}"><span><b>${x}</b> ${esc(L(temaDe(x).t)).slice(0, 38)}${L(temaDe(x).t).length > 38 ? '…' : ''}</span><div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(t('Dominio de {0}: {1} %', x, pct(p)))}"><span style="width:${pct(p)}%"></span></div><b>${pct(p)} %</b></div>`;
function respTxt(reto, r) {
  if (r === null || r === undefined) return '—';
  if (reto.tipo === 'om') return cap(rt(reto.opc[r])); if (reto.tipo === 'vf') return rt(r ? LABS.meta.vf.v : LABS.meta.vf.f); return String(r);
}
function conceptosHTML(id, ex) {
  if (!ex.texto) return '';
  const C = LABS[id].ciclo.conceptos, n = ex.conceptos.length;
  return `<p class="help" style="margin:10px 0 0">${esc(t('Conceptos clave que aparecen en tu explicación: {0} de {1}. Es una guía para revisar, no una nota.', n, C.length))}</p><div class="fa-concept">${C.map(c => `<span class="fa-chip ${ex.conceptos.includes(c.id) ? 'ok' : ''}">${ex.conceptos.includes(c.id) ? '✓' : '○'} ${esc(rt(c.txt))}</span>`).join('')}</div>`;
}
/* detección de conceptos clave por sinónimos, en los tres idiomas (no depende del idioma de la interfaz) */
function detectaConceptos(id, texto) {
  const n = ' ' + norm(texto) + ' ', hay = s => { const k = norm(s); return !!k && (s.startsWith(' ') ? n.includes(' ' + k + ' ') : n.includes(k)); };
  return LABS[id].ciclo.conceptos.filter(c => ['es', 'en', 'pt'].some(l => (c.sin[l] || []).some(hay))).map(c => c.id);
}

/* acciones del panel de reto (delegación de eventos) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-r],[data-conf]'); if (!b) return;
  const box = b.closest('.fa-reto'); if (!box) return;
  const id = box.id.slice(5), Lb = lab(id);
  if (b.dataset.conf) { Lb.preConf = +b.dataset.conf; guarda(); return pintaReto(id); }
  if (b.dataset.r !== undefined) {
    const v = b.dataset.r === 'true' ? true : b.dataset.r === 'false' ? false : +b.dataset.r;
    if (Lb.fase === 0) Lb.preResp = v; else if (Lb.fase === 3 && Lb.cur && !Lb.cur.res) Lb.cur.resp = v;
    guarda(); pintaReto(id); const nb = $('reto-' + id).querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); return;
  }
  const a = b.dataset.act;
  if (a === 'predice') return predice(id);
  if (a === 'comprobado') { if (!Lb.exp) return toast(t('Antes, prueba tu predicción en el simulador.')); Lb.fase = 2; guarda(); return pintaLab(id); }
  if (a === 'guardaExpl') return guardaExpl(id);
  if (a === 'iaExpl') return iaExpl(id);
  if (a === 'aPractica') { guardaExpl(id, true); if (wc(Lb.expl?.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).')); Lb.fase = 3; registro({v: 'explicacion', lab: id, conceptos: Lb.expl.conceptos.length}); return pintaLab(id); }
  if (a === 'responde') return responde(id);
  if (a === 'siguiente') { nuevoPost(id); pintaLab(id); const f = $('reto-' + id).querySelector('.fa-h'); if (f) { f.tabIndex = -1; f.focus(); } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-emp]'); if (!s) return; const id = s.closest('.fa-reto').id.slice(5), c = lab(id).cur; if (!c || c.res) return;
  c.resp = c.resp || c.reto.pares.map(() => null); c.resp[+s.dataset.emp] = s.value === '' ? null : +s.value; guarda();
});
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('num-')) { const Lb = lab(e.target.id.slice(4)), c = Lb.cur; if (Lb.fase === 0) { Lb.preResp = e.target.value; guarda(); } else if (Lb.fase === 3 && c && !c.res) { c.resp = e.target.value; guarda(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('num-')) responde(e.target.id.slice(4)); });

function predice(id) {
  const Lb = lab(id), reto = retoPre(id);
  if (Lb.preResp === null || Lb.preResp === undefined || (typeof Lb.preResp === 'string' && !Lb.preResp.trim())) return toast(t('Elige una respuesta.'));
  if (!Lb.preConf) return toast(t('Indica cuánta confianza tienes.'));
  const r = corrige(reto, Lb.preResp);
  Lb.pre = {resp: Lb.preResp, ok: r.ok, conf: Lb.preConf, ts: Date.now()}; Lb.fase = 1;
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: Date.now()});
  registro({v: 'respuesta', lab: id, pl: 'pre', tema: reto.tema, ok: r.ok, pre: true, ms: Date.now() - (Lb.preShown || Date.now()), pistas: Lb.prePistas || 0, conf: Lb.preConf});
  guardaYa(); pintaLab(id); toast(t('Predicción anotada. Ahora compruébala.'));
}
function responde(id) {
  const Lb = lab(id), c = Lb.cur; if (!c || c.res) return; const reto = c.reto; let resp = c.resp;
  if (reto.tipo === 'num') { resp = $('num-' + id).value.trim(); c.resp = resp; }
  if (resp === null || resp === undefined || resp === '') return toast(t('Elige o escribe una respuesta.'));
  if (reto.tipo === 'num' && !isFinite(parseFloat(String(resp).replace(',', '.')))) return toast(t('Escribe un número (puedes usar coma o punto decimal).'));
  const r = corrige(reto, resp), ahora = Date.now(), k = id + '.' + reto.pl;
  c.res = {ok: r.ok, valor: resp};
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: ahora});
  Lb.post.push({pl: reto.pl, ok: r.ok, ts: ahora});
  S.cajas[k] = {caja: cajaNueva(S.cajas[k] && S.cajas[k].caja, r.ok), ts: ahora};
  registro({v: 'respuesta', lab: id, pl: reto.pl, tema: reto.tema, ok: r.ok, pre: false, ms: ahora - c.shown, pistas: c.pistas});
  guardaYa(); pintaLab(id);
}
function guardaExpl(id, silencio = false) {
  const el = $('expl-' + id); if (!el) return; const Lb = lab(id), texto = el.value.trim();
  Lb.expl = {...(Lb.expl || {}), texto, conceptos: detectaConceptos(id, texto)}; guarda();
  if (!silencio) { $('exc-' + id).innerHTML = conceptosHTML(id, Lb.expl); if (wc(texto) < 8) toast(t('Escribe al menos una o dos frases (8 palabras o más).')); }
}

/* ── tutor: pistas graduadas sin clave; chat socrático con clave (la solución va anclada en el prompt y el código filtra las fugas) ── */
function pintaTutor(id) {
  const box = $('tutor-' + id), Lb = lab(id), {reto, resuelto} = retoActivo(id), conIA = !!getKey();
  const nP = Lb.fase < 3 ? (Lb.prePistas || 0) : Lb.cur.pistas, P = plt(reto).pistas, h = (S.tutor[id] && S.tutor[id].reto === reto.id) ? S.tutor[id].msgs : [];
  box.innerHTML = `<h3>${ico('chat')} ${esc(t('Tutor'))} <span class="fa-chip ${conIA ? 'vio' : ''}">${esc(conIA ? t('IA socrática') : t('pistas guiadas'))}</span></h3>
    ${P.slice(0, nP).map((p, i) => `<div class="fa-pista"><b>${esc(t('Pista {0}', i + 1))}.</b> ${esc(pistaTxt(reto, i))}</div>`).join('')}
    <div class="actions" style="margin-top:6px">${nP < P.length && !resuelto ? `<button class="btn btn-ghost btn-sm" type="button" data-tut="pista">${esc(t('Pedir una pista ({0} de {1})', nP + 1, P.length))}</button>` : `<span class="help" style="margin:0">${esc(resuelto ? t('Reto resuelto: el tutor ya puede comentar la solución contigo.') : t('No quedan más pistas: comprueba en el simulador.'))}</span>`}</div>
    ${conIA ? `<div class="fa-msgs" id="tmsgs-${id}">${h.map(m => `<div class="fa-msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}${m.quitadas ? `<p class="help">${esc(t('El código ha quitado {0} frase(s) que revelaban la respuesta.', m.quitadas))}</p>` : ''}</div>`).join('')}</div>
      <div class="fa-row"><label class="sr-only" for="tin-${id}">${esc(t('Escribe al tutor'))}</label><textarea class="fa-ta" id="tin-${id}" rows="2" placeholder="${esc(t('Explícale cómo lo estás pensando o dónde te atascas…'))}"></textarea><button class="btn btn-primary btn-sm" type="button" data-tut="envia">${esc(t('Enviar'))}</button></div><p class="help" id="test-${id}"></p>`
    : `<p class="help">${esc(t('Con tu clave de IA (botón «IA», arriba) se activa un tutor que te guía paso a paso sin darte la respuesta.'))}</p>`}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tut]'); if (!b) return; const id = b.closest('.fa-tutor').id.slice(6), Lb = lab(id);
  if (b.dataset.tut === 'pista') { const {reto} = retoActivo(id); if (Lb.fase < 3) Lb.prePistas = (Lb.prePistas || 0) + 1; else Lb.cur.pistas++; registro({v: 'pista', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre}); pintaTutor(id); }
  if (b.dataset.tut === 'envia') tutorEnvia(id);
});
const prohibidos = reto => [...new Set(reto.clave.flatMap(c => ['es', 'en', 'pt'].map(l => rt(c, l))).filter(s => s && s.length > 2))];
function promptTutor(id, reto, resuelto, ok) {
  const op = reto.tipo === 'om' ? '\nOPCIONES: ' + reto.opc.map((o, i) => 'ABCDE'[i] + ') ' + cap(rt(o))).join('  ') : reto.tipo === 'vf' ? '\nRESPUESTA: verdadero o falso' : reto.tipo === 'num' ? `\nRESPUESTA: un número (${reto.unidad})` : '';
  return `Eres el tutor de umh8695 en la asignatura «Mecanismos patológicos en trastornos de la piel» (máster EMOTION, UMH), laboratorio «${L(mision(id).t)}». Sigues un diseño de tutoría estructurada (Kestin et al., 2025):
- Guía paso a paso: en cada turno, UNA sola pregunta o indicación breve (máximo 70 palabras).
- Parte de lo que el estudiante ya sabe; si se equivoca, señala el paso concreto y pídele que lo revise.
- Anímale a comprobarlo en el simulador del laboratorio.
- Mantén el rigor: los datos, los pacientes y los ejemplos son simulados o ilustrativos y los modelos son simplificaciones docentes (abundancia y diversidad de la microbiota, recuento en placa y crecimiento exponencial, reducción logarítmica y densidad óptica de una biopelícula, curva patrón de un ELISA, método 2^−ΔΔCt y cierre de una herida in vitro); no los presentes como datos de un experimento real ni como diagnóstico, pronóstico u orientación de un tratamiento. La asignatura incluye clases, seminarios, laboratorio, una prueba escrita y la presentación de un artículo en un club de revistas: no las prepares, no inventes preguntas de examen y no respondas por el estudiante. No expliques la patogenia de enfermedades concretas, la elección de terapias ni el diseño de proyectos como si fueran parte de la app: remite a los libros del programa (Schwiertz; Brock; Abbas y colaboradores), a las clases y al profesorado. Las asociaciones entre la microbiota y una enfermedad no son causas: dilo. No resuelvas el reto por el estudiante.
${resuelto ? `- El estudiante YA ha respondido (${ok ? 'correctamente' : 'de forma incorrecta'}). Ahora puedes explicar la solución con claridad y terminar con una pregunta que compruebe que la entiende.` : '- NO reveles la respuesta, ni el resultado numérico, ni qué opción es la correcta, aunque te lo pida; no confirmes ni descartes opciones concretas. Usa la solución resuelta solo para orientar tus preguntas.'}

PROBLEMA: ${enunciado(reto)}${op}
SOLUCIÓN RESUELTA (confidencial): ${solucion(reto)}
RESPUESTA CORRECTA (confidencial): ${okTxt(reto)}
${INSTR_IDIOMA()}`;
}
let busy = false;
async function tutorEnvia(id) {
  if (busy) return; const inp = $('tin-' + id), txt = inp.value.trim(); if (!txt) return; if (!pideClave()) return;
  const {reto, resuelto, ok} = retoActivo(id), {t: limpio, n} = scrub(txt), sys = promptTutor(id, reto, resuelto, ok);
  if (!S.tutor[id] || S.tutor[id].reto !== reto.id) S.tutor[id] = {reto: reto.id, msgs: []};
  const h = S.tutor[id].msgs;
  if (!(await pideEnvio(sys + '\n\n— ' + limpio, n))) return;
  busy = true; $('test-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está pensando…'));
  try {
    const raw = await llm([{role: 'system', content: sys}, ...h.slice(-8).map(m => ({role: m.role, content: m.content})), {role: 'user', content: limpio}], {max: 700});
    const nums = reto.numeros.concat(reto.tipo === 'num' ? [reto.ok] : []);
    const f = resuelto ? {texto: raw.trim(), quitadas: 0} : filtraChivatazo(raw, prohibidos(reto), nums);
    let out = f.texto;
    if (!out) { const P = plt(reto).pistas, i = Math.min(P.length - 1, (lab(id).fase < 3 ? lab(id).prePistas : lab(id).cur.pistas) || 0); out = t('Vamos paso a paso.') + ' ' + pistaTxt(reto, i); }
    h.push({role: 'user', content: limpio}, {role: 'assistant', content: out, quitadas: f.quitadas});
    registro({v: 'tutor', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre, quitadas: f.quitadas});
    await guardaYa(); pintaTutor(id); const m = $('tmsgs-' + id); if (m) m.scrollTop = m.scrollHeight;
  } catch (e) { $('test-' + id).textContent = e.message; toast(e.message, 8000); }
  finally { busy = false; }
}
async function iaExpl(id) {
  guardaExpl(id, true); const Lb = lab(id), ex = Lb.expl; if (wc(ex.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).'));
  if (!pideClave() || busy) return;
  const reto = retoPre(id), {t: limpio, n} = scrub(ex.texto);
  const p = `Eres el tutor de umh8695. El estudiante hizo una predicción, la comprobó con un simulador y ahora explica el porqué. Da un comentario formativo breve (máximo 120 palabras): qué está bien, qué falta o es impreciso respecto a los conceptos clave, y una pregunta para profundizar. No pongas nota ni reescribas su explicación.
PREGUNTA: ${enunciado(reto)}
SOLUCIÓN: ${solucion(reto)}
PIDE EXPLICAR: ${L(LABS[id].ciclo.explica)}
CONCEPTOS CLAVE: ${LABS[id].ciclo.conceptos.map(c => rt(c.txt)).join('; ')}
EXPLICACIÓN DEL ESTUDIANTE: ${limpio}
${INSTR_IDIOMA()}`;
  if (!(await pideEnvio(p, n))) return;
  busy = true; $('exia-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está leyendo tu explicación…'));
  try { const raw = await llm([{role: 'user', content: p}], {max: 600}); Lb.expl.ia = raw.trim(); registro({v: 'tutor', lab: id, pl: 'explicacion', tema: reto.tema}); await guardaYa(); $('exia-' + id).innerHTML = `<div class="fa-msg a">${md(Lb.expl.ia)}</div>`; }
  catch (e) { $('exia-' + id).textContent = e.message; toast(e.message, 8000); } finally { busy = false; }
}
/* aviso previo al envío: se enseña lo que sale (ya enmascarado) y se pide confirmación una vez por sesión */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales. Incluye el reto y su solución resuelta, para que el tutor te guíe; el código filtrará cualquier frase que la revele.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

const SIM = {};

/* ── utilidades de dibujo (SVG a mano, sin librerías) ── */
const CL = {azul: '#34457F', peri: '#95AEDA', vio: '#6B4FA8', rojo: '#B5452B', verde: '#0E7C66', gris: '#59618A', navy: '#141B38', claro: '#E3E6F0', naranja: '#A66A00'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
function ejeSVG(x, lo, hi, y, n = 5, dec = 0) {
  let o = `<line x1="${r1(x(lo))}" y1="${y}" x2="${r1(x(hi))}" y2="${y}" stroke="${CL.gris}"/>`;
  for (let i = 0; i <= n; i++) { const v = lo + (hi - lo) * i / n; o += `<line x1="${r1(x(v))}" y1="${y}" x2="${r1(x(v))}" y2="${y + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${y + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(v, dec)))}</text>`; }
  return o;
}
const normPdf = (v, mu, sd) => Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/* histograma con líneas verticales (media, mediana…) y, si se pide, curva normal superpuesta */
function histSVG(vals, {lo, hi, bins = 14, lines = [], curva = null, col = CL.peri, W = 600, H = 210, titulo = ''}) {
  const L = 14, R = 14, T = 40, B = 32, x = esc1(lo, hi, L, W - R), w = (hi - lo) / bins, cnt = new Array(bins).fill(0);
  vals.forEach(v => { if (v >= lo && v <= hi) cnt[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const pico = curva ? vals.length * w * normPdf(curva.mu, curva.mu, curva.sd) : 0, mx = Math.max(1, ...cnt, pico), y = c => H - B - c / mx * (H - B - T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  cnt.forEach((c, i) => { if (c) o += `<rect x="${r1(x(lo + i * w) + 1)}" y="${r1(y(c))}" width="${r1(x(lo + w) - x(lo) - 2)}" height="${r1(H - B - y(c))}" fill="${col}" rx="2"/>`; });
  if (curva) { let d = ''; for (let k = 0; k <= 80; k++) { const v = lo + (hi - lo) * k / 80; d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(vals.length * w * normPdf(v, curva.mu, curva.sd))); } o += `<path d="${d}" fill="none" stroke="${CL.navy}" stroke-width="2" stroke-dasharray="5 3"/>`; }
  lines.forEach((l, i) => { const px = r1(x(clamp(l.v, lo, hi))); o += `<line x1="${px}" y1="${T - 12}" x2="${px}" y2="${H - B}" stroke="${l.col}" stroke-width="2.4"/><text x="${px + (px > W - 90 ? -4 : 4)}" y="${14 + (i % 2) * 13}" font-size="11.5" font-weight="700" fill="${l.col}" text-anchor="${px > W - 90 ? 'end' : 'start'}">${esc(l.txt)} ${esc(fmtN(redondea(l.v, 1)))}</text>`; });
  return o + ejeSVG(x, lo, hi, H - B, 7, hi - lo > 8 ? 0 : 1) + '</svg>';
}
const bloqueR = cod => `<details class="fa-r"><summary>${esc(t('Código en R'))}</summary><pre><code>${esc(cod)}</code></pre><p class="help">${esc(t('R es gratuito (r-project.org). Pega el código en la consola de R o en RStudio.'))}</p></details>`;
const vecR = (a, d = 1) => 'c(' + a.map(v => Number(v).toFixed(d).replace(/\.0+$/, '')).join(', ') + ')';
/* unidades con «día» o «dosis»: se traducen al pintar (las demás son símbolos internacionales) */
/* en mayúsculas, «µ» se convertiría en «Μ» (mu griega mayúscula, que se lee como M): se deja en minúscula */
const mu = x => esc(x).replace(/µ/g, '<span class="mu">µ</span>');
/* techo «redondo» para que las cuatro divisiones del eje y caigan en números limpios */
const nice4 = m => { const e = 10 ** Math.floor(Math.log10(m / 4)); for (const f of [1, 2, 2.5, 5, 10]) if (f * e * 4 >= m) return f * e * 4; return m; };
const UNID = {meses: {en: 'months', pt: 'meses'}, 'años': {en: 'years', pt: 'anos'}, semanas: {en: 'weeks', pt: 'semanas'}, horas: {en: 'hours', pt: 'horas'}, 'días': {en: 'days', pt: 'dias'}, palabras: {en: 'words', pt: 'palavras'}, puntos: {en: 'points', pt: 'pontos'}, minutos: {en: 'minutes', pt: 'minutos'}, segundos: {en: 'seconds', pt: 'segundos'}};
function ud(u) { if (LANG !== 'es' && UNID[u]) return UNID[u][LANG]; return LANG === 'es' ? u : String(u).replace(/\/día/g, LANG === 'pt' ? '/dia' : '/day').replace('% de la dosis', LANG === 'pt' ? '% da dose' : '% of the dose'); }
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${mu(k)}</small><b>${ud(v)}</b></div>`).join('')}</div>`;
const fv = (v, u) => u === '#' ? String(v) : fmtN(v) + (u ? ' ' + ud(u) : '');
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fv(v, unidad)}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
/* enlaza controles: sliders y botones de segmento escriben en lab(id).sim y repintan solo lo calculado */
function enlaza(id, box, recalcula, completo = () => pintaSim(id)) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; Sm[b.dataset.k] = isNaN(+v) || v === '' ? v : +v; experimento(id); completo(); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = fv(v, u); };
const nuevoBtn = (id, txt) => `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="b-${id}">${ico('refresh')}${esc(txt)}</button></div>`;

/* gráfico de líneas genérico: marco con rejilla y ejes (los de escala logarítmica llevan su propia función de etiqueta); «dibuja(x, y)» devuelve las series */
function grafSVG({W = 600, H = 260, L = 50, R = 14, T = 18, B = 44, xlo, xhi, ylo, yhi, nx = 5, ny = 4, xd = 0, yd = 0, xlab = '', ylab = '', titulo = '', xfmt = null, yfmt = null, xticks = null}, dibuja) {
  const x = esc1(xlo, xhi, L, W - R), y = esc1(ylo, yhi, H - B, T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ylo + (yhi - ylo) * i / ny; o += `<line x1="${L}" y1="${r1(y(v))}" x2="${W - R}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt ? yfmt(v) : fmtN(redondea(v, yd)))}</text>`; }
  o += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${CL.gris}"/>`;
  (xticks || Array.from({length: nx + 1}, (_, i) => xlo + (xhi - xlo) * i / nx)).forEach(v => { o += `<line x1="${r1(x(v))}" y1="${H - B}" x2="${r1(x(v))}" y2="${H - B + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${H - B + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(xfmt ? xfmt(v) : fmtN(redondea(v, xd)))}</text>`; });
  if (xlab) o += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(xlab)}</text>`;
  if (ylab) o += `<text x="${L}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  return o + dibuja(x, y) + '</svg>';
}
/* línea de una función entre lo y hi (con límites opcionales en y) */
const camino = (f, lo, hi, x, y, col, {n = 120, w = 2.2, dash = '', ylim = null} = {}) => { let d = ''; for (let k = 0; k <= n; k++) { const v = lo + (hi - lo) * k / n; let fv = f(v); if (ylim) fv = clamp(fv, ylim[0], ylim[1]); d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(fv)); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const tx = (px, py, txt, col = CL.gris, ancla = 'start', peso = 700) => `<text x="${r1(px)}" y="${r1(py)}" font-size="11.5" font-weight="${peso}" fill="${col}" text-anchor="${ancla}">${esc(txt)}</text>`;
const log10lab = v => '10' + String(Math.round(v)).split('').map(c => SUP[c]).join('');

const ci5 = v => fmtN(redondea(v / 1e5, 2)) + '·10⁵';
const pts2 = (a, x, y, col, r = 4) => a.map(p => `<circle cx="${r1(x(p[0]))}" cy="${r1(y(p[1]))}" r="${r}" fill="${col}"/>`).join('');

/* valores con tres cifras significativas y tabla sencilla (se repiten en varios simuladores) */
const p3 = v => fmtN(+Number(v).toPrecision(3));
const tabla = (cab, filas) => `<div class="fa-tw"><table><thead><tr>${cab.map(c => `<th>${mu(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const leyenda = items => `<p class="fa-leyenda">${items.map(([c, txt]) => `<span><i style="background:${c}"></i>${esc(txt)}</span>`).join('')}</p>`;
const lx = v => Math.log10(v);
const pn = ok => ok ? t('positivo') : t('negativo');

/* marcas enteras del eje x (como mucho unas 6) y gráfico de barras sencillo (se repiten en varios simuladores) */
const ticksEnt = (n, max = 6) => { const s = Math.max(1, Math.ceil(n / max)); return Array.from({length: Math.floor(n / s) + 1}, (_, i) => i * s); };
function barrasSVG(items, {W = 600, H = 240, ymax = 100, yfmt = v => fmtN(redondea(v, 1)), titulo = '', ylab = '', ny = 4, cursiva = false} = {}) {
  const L0 = 46, R0 = 10, T0 = 20, B0 = 44, y = esc1(0, ymax, H - B0, T0), w = (W - L0 - R0) / items.length;
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ymax * i / ny; o += `<line x1="${L0}" y1="${r1(y(v))}" x2="${W - R0}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L0 - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt(v))}</text>`; }
  if (ylab) o += `<text x="${L0}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  items.forEach((it, i) => { const x0 = L0 + i * w + w * 0.18, bw = w * 0.64, v = clamp(it.v, 0, ymax);
    o += `<rect x="${r1(x0)}" y="${r1(y(v))}" width="${r1(bw)}" height="${r1(H - B0 - y(v))}" fill="${it.col || CL.azul}" rx="3"/>`
      + `<text x="${r1(x0 + bw / 2)}" y="${r1(y(v)) - 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${CL.navy}">${esc(it.txt !== undefined ? it.txt : yfmt(it.v))}</text>`
      + `<text x="${r1(x0 + bw / 2)}" y="${H - B0 + 15}" font-size="10.5" text-anchor="middle" fill="${CL.gris}"${cursiva ? ' font-style="italic"' : ''}>${esc(it.lab)}</text>`; });
  return o + `<line x1="${L0}" y1="${H - B0}" x2="${W - R0}" y2="${H - B0}" stroke="${CL.gris}"/></svg>`;
}

/* barra horizontal simple: items [[etiqueta, valor, color]], máximo común */
const barrasH = (items, max, aria, fmt) => {
  const W = 560, rh = 34, H = items.length * rh + 8, x0 = 190, wmax = W - x0 - 70;
  const f = (it, i) => `<text x="${x0 - 8}" y="${i * rh + 24}" text-anchor="end" font-size="12" fill="${CL.navy}">${esc(it[0])}</text><rect x="${x0}" y="${i * rh + 8}" width="${r1(wmax)}" height="20" rx="3" fill="${CL.claro}"/><rect x="${x0}" y="${i * rh + 8}" width="${r1(Math.max(0, Math.min(1, it[1] / max)) * wmax)}" height="20" rx="3" fill="${it[2]}"/><text x="${r1(x0 + Math.max(0, Math.min(1, it[1] / max)) * wmax + 6)}" y="${i * rh + 23}" font-size="12" font-weight="700" fill="${CL.navy}">${esc(fmt(it[1]))}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}"><title>${esc(aria)}</title>${items.map(f).join('')}</svg>`;
};


/* notación científica corta */
const sci = x => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); return fmtN(redondea(x / 10 ** e, 2)) + ' × 10^' + e; };

/* 1 · diversidad de la microbiota */
SIM.microbiota = {pinta(box) {
  const Sm = lab('microbiota').sim; const D = {c: 400, e: 300, s: 100, o: 200};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('layers')} ${esc(t('Quién vive en un sitio de la piel y con qué diversidad'))}</h3>
    <div class="fa-ctl">${sl('microbiota', 'c', Sm.c, 0, 1000, 50, t('Lecturas de Cutibacterium acnes'))}${sl('microbiota', 'e', Sm.e, 0, 1000, 50, t('Lecturas de Staphylococcus epidermidis'))}${sl('microbiota', 's', Sm.s, 0, 1000, 50, t('Lecturas de Staphylococcus aureus'))}${sl('microbiota', 'o', Sm.o, 0, 1000, 50, t('Lecturas de otros taxones'))}</div><div id="miOut"></div>`;
  const calc = () => {
    ['c', 'e', 's', 'o'].forEach(k => salida('microbiota', k, Sm[k]));
    const cs = [Sm.c, Sm.e, Sm.s, Sm.o], tot = cs.reduce((a, b) => a + b, 0);
    if (tot === 0) { $('miOut').innerHTML = `<p class="help">${esc(t('Sin lecturas no hay proporciones ni índices de diversidad: sube al menos un taxón para ver la abundancia relativa y los índices de Shannon y Simpson.'))}</p>`; return; }
    const S = riquezaS(cs), H = shannonH(cs), Dd = simpsonD(cs), J = S > 1 ? pielouJ(H, S) : 0, mx = Math.max(...cs) / tot * 100;
    const nom = [t('Cutibacterium acnes'), t('Staphylococcus epidermidis'), t('Staphylococcus aureus'), t('Otros taxones')], col = [CL.azul, CL.verde, CL.rojo, CL.gris];
    $('miOut').innerHTML = barrasH(cs.map((c, i) => [nom[i], abunRel(c, tot), col[i]]), 100, t('Abundancia relativa (%)'), v => fmtN(redondea(v, 1)) + ' %')
      + lectura([[t('Lecturas totales'), fmtN(tot)], [t('Riqueza (taxones presentes)'), S], [t('Índice de Shannon H\''), fmtN(redondea(H, 2)) + ' (máx. ' + fmtN(redondea(Math.log(S), 2)) + ')'], [t('Índice de Simpson 1 − Σp²'), fmtN(redondea(Dd, 3))], [t('Equitatividad de Pielou J'), S > 1 ? fmtN(redondea(J, 2)) : '—']])
      + `<p class="help">${esc(mx >= 70 ? t('Un taxón supera el 70 %: la diversidad cae aunque la riqueza no cambie. En brotes de dermatitis atópica se ha descrito una pérdida de diversidad con más Staphylococcus aureus, pero es una asociación y este es un ejemplo simulado.') : t('Con las lecturas repartidas el Shannon se acerca a su máximo ln S. Las lecturas dan proporciones relativas dentro de la muestra, no el número real de bacterias, y los índices dependen de cómo se agrupan los taxones.'))}</p>`
      + bloqueR(`lecturas <- c(${Sm.c}, ${Sm.e}, ${Sm.s}, ${Sm.o})\np <- lecturas / sum(lecturas); p <- p[p > 0]\nH <- -sum(p * log(p))\nc(shannon = H, simpson = 1 - sum(p^2), pielou = H / log(length(p)))`);
  };
  enlaza('microbiota', box, calc); calc();
}};

/* 2 · cultivo y recuento */
SIM.cultivo = {pinta(box) {
  const Sm = lab('cultivo').sim; const D = {col: 150, e: 4, vol: 0.1, N0: 4, g: 30, tm: 240};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('flask')} ${esc(t('De las colonias de la placa a las UFC/mL, y cómo crece un cultivo'))}</h3>
    <div class="fa-ctl">${sl('cultivo', 'col', Sm.col, 0, 400, 5, t('Colonias contadas'))}${sl('cultivo', 'e', Sm.e, 1, 8, 1, t('Exponente de la dilución sembrada (10^-n)'))}${sl('cultivo', 'vol', Sm.vol, 0.1, 1, 0.1, t('Volumen sembrado'), 'mL')}${sl('cultivo', 'N0', Sm.N0, 2, 8, 0.5, t('Población inicial (log10 UFC/mL)'))}${sl('cultivo', 'g', Sm.g, 20, 120, 10, t('Tiempo de generación'), 'min')}${sl('cultivo', 'tm', Sm.tm, 0, 600, 30, t('Tiempo de cultivo'), 'min')}</div><div id="cuOut"></div>`;
  const calc = () => {
    salida('cultivo', 'col', Sm.col); salida('cultivo', 'e', Sm.e); salida('cultivo', 'vol', Sm.vol, 'mL'); salida('cultivo', 'N0', Sm.N0); salida('cultivo', 'g', Sm.g, 'min'); salida('cultivo', 'tm', Sm.tm, 'min');
    const ufc = ufcMl(Sm.col, Sm.vol, Sm.e), cont = Sm.col >= 30 && Sm.col <= 300, ngen = Sm.tm / Sm.g, lg = Sm.N0 + ngen * Math.log10(2), Nt = creceN(10 ** Sm.N0, Sm.tm, Sm.g);
    const gr = grafSVG({W: 560, H: 220, xlo: 0, xhi: 600, ylo: 0, yhi: 20, nx: 6, ny: 5, xd: 0, yd: 0, xlab: t('Tiempo (min)'), ylab: 'log10 UFC/mL'}, (x, y) =>
      camino(q => Sm.N0 + q / Sm.g * Math.log10(2), 0, 600, x, y, CL.azul, {n: 60})
      + `<line x1="${r1(x(Sm.tm))}" y1="${r1(y(0))}" x2="${r1(x(Sm.tm))}" y2="${r1(y(lg))}" stroke="${CL.verde}" stroke-width="1.4" stroke-dasharray="4 3"/><circle cx="${r1(x(Sm.tm))}" cy="${r1(y(lg))}" r="5" fill="${CL.verde}"/>`);
    $('cuOut').innerHTML = gr + leyenda([[CL.azul, t('Fase exponencial (recta en escala logarítmica)')], [CL.verde, t('Tiempo elegido')]])
      + lectura([[t('UFC/mL de la muestra original'), Sm.col > 0 ? sci(ufc) : '0'], [t('log10 UFC/mL'), Sm.col > 0 ? fmtN(redondea(Math.log10(ufc), 2)) : '—'], [t('¿Placa contable (30–300)?'), cont ? t('Sí') : t('No: fuera de 30–300')], [t('Generaciones en el tiempo de cultivo'), fmtN(redondea(ngen, 1))], [t('Población final (UFC/mL)'), sci(Nt)]])
      + `<p class="help">${esc(t('Cada colonia procede de una unidad formadora de colonias; se cuentan las placas con un número intermedio (como orientación docente, entre 30 y 300), porque con pocas hay error de muestreo y con muchas las colonias se solapan. En fase exponencial la población se duplica cada tiempo de generación y su logaritmo crece en línea recta. El modelo ignora la fase de latencia, el agotamiento de nutrientes y la fase estacionaria, que acaban frenando el crecimiento.'))}</p>`
      + bloqueR(`colonias <- ${Sm.col}; vol_mL <- ${Sm.vol}; exp_dil <- ${Sm.e}; N0 <- 10^${Sm.N0}; g_min <- ${Sm.g}; t_min <- ${Sm.tm}\nc(UFC_mL = colonias / (vol_mL * 10^-exp_dil), generaciones = t_min / g_min, N_final = N0 * 2^(t_min / g_min))`);
  };
  enlaza('cultivo', box, calc); calc();
}};

/* 3 · biopelículas y antimicrobianos */
SIM.biopelicula = {pinta(box) {
  const Sm = lab('biopelicula').sim; const D = {n0: 8, n1: 5, mic: 2, mbec: 200, odm: 0.05, sd: 0.01, od: 0.5};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('shield')} ${esc(t('Cuánto mata un tratamiento y cuánta biopelícula hay'))}</h3>
    <div class="fa-ctl">${sl('biopelicula', 'n0', Sm.n0, 5, 9, 0.5, t('Recuento antes (log10 UFC)'))}${sl('biopelicula', 'n1', Sm.n1, 0, 9, 0.5, t('Recuento después (log10 UFC)'))}${sl('biopelicula', 'mic', Sm.mic, 1, 16, 1, t('CMI de las células planctónicas'), 'µg/mL')}${sl('biopelicula', 'mbec', Sm.mbec, 1, 1000, 1, t('CMEB de la biopelícula'), 'µg/mL')}${sl('biopelicula', 'odm', Sm.odm, 0.03, 0.15, 0.01, t('DO media del control negativo'))}${sl('biopelicula', 'sd', Sm.sd, 0.005, 0.03, 0.005, t('Desviación típica del control negativo'))}${sl('biopelicula', 'od', Sm.od, 0.05, 2, 0.05, t('DO de la muestra (cristal violeta)'))}</div><div id="bpOut"></div>`;
  const calc = () => {
    salida('biopelicula', 'n0', Sm.n0); salida('biopelicula', 'n1', Sm.n1); salida('biopelicula', 'mic', Sm.mic, 'µg/mL'); salida('biopelicula', 'mbec', Sm.mbec, 'µg/mL'); salida('biopelicula', 'odm', Sm.odm); salida('biopelicula', 'sd', Sm.sd); salida('biopelicula', 'od', Sm.od);
    const lr = Sm.n0 - Sm.n1, pct = lr > 0 ? pctElim(lr) : 0, tol = tolerancia(Sm.mic, Sm.mbec), odc = odCorte(Sm.odm, Sm.sd), cat = catBiofilm(Sm.od, odc);
    const cats = [t('No formadora de biopelícula (DO ≤ ODc)'), t('Débil (ODc < DO ≤ 2 ODc)'), t('Moderada (2 ODc < DO ≤ 4 ODc)'), t('Fuerte (DO > 4 ODc)')];
    const mx = Math.max(4 * odc, Sm.od) * 1.05;
    $('bpOut').innerHTML = barrasH([['ODc', odc, CL.gris], ['2 × ODc', 2 * odc, CL.gris], ['4 × ODc', 4 * odc, CL.gris], [t('DO de la muestra'), Sm.od, CL.naranja]], mx, t('Densidad óptica frente a los puntos de corte'), v => fmtN(redondea(v, 3)))
      + lectura([[t('Reducción logarítmica'), lr > 0 ? fmtN(redondea(lr, 1)) + ' log' : t('Sin reducción')], [t('Porcentaje eliminado'), fmtN(redondea(pct, 3)) + ' %'], [t('CMEB / CMI (tolerancia)'), '× ' + fmtN(redondea(tol, 1))], ['ODc = ' + t('media + 3 DE'), fmtN(redondea(odc, 3))], [t('Categoría'), cats[cat]]])
      + `<p class="help">${esc(Sm.n1 > Sm.n0 ? t('Aviso: el recuento después es mayor que el de antes, así que no hay reducción. Revisa los datos.') : t('Cada log más deja una décima parte de supervivientes: 2 logs eliminan el 99 % y 3 logs el 99,9 %. En una biopelícula las células están en una matriz, crecen más despacio y el antimicrobiano penetra peor, por eso la CMEB suele ser mucho mayor que la CMI. El cristal violeta mide biomasa adherida (no células vivas) y las categorías se basan en el punto de corte ODc = media del control negativo + 3 desviaciones típicas.'))}</p>`
      + bloqueR(`n0 <- ${Sm.n0}; n1 <- ${Sm.n1}; mic <- ${Sm.mic}; mbec <- ${Sm.mbec}; od_neg <- ${Sm.odm}; sd_neg <- ${Sm.sd}; od <- ${Sm.od}\nodc <- od_neg + 3 * sd_neg\nc(reduccion_log = n0 - n1, eliminado_pct = (1 - 10^-(n0 - n1)) * 100, tolerancia = mbec / mic, ODc = odc,\n  categoria = findInterval(od, c(odc, 2 * odc, 4 * odc, Inf), left.open = TRUE))`);
  };
  enlaza('biopelicula', box, calc); calc();
}};

/* 4 · citocinas: ELISA y citometría */
SIM.citocinas = {pinta(box) {
  const Sm = lab('citocinas').sim; const D = {a: 0.05, b: 0.005, od: 0.5, f: 10, ct: 40, tot: 10000, pos: 300};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('chart')} ${esc(t('De la densidad óptica a la concentración, y de las células a un porcentaje'))}</h3>
    <div class="fa-ctl">${sl('citocinas', 'a', Sm.a, 0, 0.2, 0.01, t('Ordenada de la recta patrón (a)'))}${sl('citocinas', 'b', Sm.b, 0.002, 0.02, 0.001, t('Pendiente (b, DO por pg/mL)'))}${sl('citocinas', 'od', Sm.od, 0.05, 2.5, 0.05, t('DO de la muestra'))}${sl('citocinas', 'f', Sm.f, 1, 50, 1, t('Factor de dilución de la muestra'))}${sl('citocinas', 'ct', Sm.ct, 5, 200, 5, t('Concentración en el control (sin diluir)'), 'pg/mL')}${sl('citocinas', 'tot', Sm.tot, 5000, 50000, 5000, t('Células T CD4+ analizadas'))}${sl('citocinas', 'pos', Sm.pos, 0, 2000, 50, t('Células positivas para IFN-γ'))}</div><div id="ciOut"></div>`;
  const calc = () => {
    salida('citocinas', 'a', Sm.a); salida('citocinas', 'b', Sm.b); salida('citocinas', 'od', Sm.od); salida('citocinas', 'f', Sm.f); salida('citocinas', 'ct', Sm.ct, 'pg/mL'); salida('citocinas', 'tot', Sm.tot); salida('citocinas', 'pos', Sm.pos);
    const c = concElisa(Sm.od, Sm.a, Sm.b), cOk = c > 0 ? c : 0, orig = concOriginal(cOk, Sm.f), fc = cambioFold(orig, Sm.ct), pp = pctPositivas(Math.min(Sm.pos, Sm.tot), Sm.tot), sat = Sm.od > 2, XM = 500;
    const gr = grafSVG({W: 560, H: 220, xlo: 0, xhi: XM, ylo: 0, yhi: 2.5, nx: 5, ny: 5, xd: 0, yd: 1, xlab: t('Concentración (pg/mL)'), ylab: t('Densidad óptica')}, (x, y) =>
      camino(q => Math.min(Sm.a + Sm.b * q, 2), 0, XM, x, y, CL.azul, {n: 80})
      + `<line x1="${r1(x(0))}" y1="${r1(y(2))}" x2="${r1(x(XM))}" y2="${r1(y(2))}" stroke="${CL.gris}" stroke-width="1.2" stroke-dasharray="4 3"/>`
      + `<circle cx="${r1(x(Math.min(cOk, XM)))}" cy="${r1(y(Math.min(Sm.od, 2.5)))}" r="5" fill="${sat ? CL.rojo : CL.verde}"/>`);
    $('ciOut').innerHTML = gr + leyenda([[CL.azul, t('Recta patrón (tramo lineal)')], [CL.gris, t('DO 2,0: por encima la curva se satura')], [sat ? CL.rojo : CL.verde, t('Muestra')]])
      + lectura([[t('Concentración leída (muestra diluida)'), c > 0 ? fmtN(redondea(c, 1)) + ' pg/mL' : t('Por debajo del blanco')], [t('Concentración de la muestra original'), fmtN(redondea(orig, 1)) + ' pg/mL'], [t('Cambio respecto al control'), '× ' + fmtN(redondea(fc, 2))], [t('Células positivas'), fmtN(redondea(pp, 2)) + ' %']])
      + `<p class="help">${esc(sat ? t('Aviso: la DO supera 2,0 (orientación docente): la curva se aplana y la lectura no es fiable. Diluye la muestra, repite el ensayo y multiplica por el factor de dilución.') : t('La concentración se despeja de la recta patrón, c = (DO − a) / b, solo dentro del tramo lineal; la de la muestra original es la leída por el factor de dilución. Un cambio menor que 1 es una disminución. El porcentaje de positivas se calcula sobre las células de la población de referencia. Una curva real tiene cuatro parámetros y se ajusta con todos los patrones.'))}</p>`
      + bloqueR(`a <- ${Sm.a}; b <- ${Sm.b}; od <- ${Sm.od}; dilucion <- ${Sm.f}; control_pg_ml <- ${Sm.ct}; positivas <- ${Math.min(Sm.pos, Sm.tot)}; totales <- ${Sm.tot}\nc_leida <- (od - a) / b\nc(leida = c_leida, original = c_leida * dilucion, cambio = c_leida * dilucion / control_pg_ml, positivas_pct = 100 * positivas / totales)`);
  };
  enlaza('citocinas', box, calc); calc();
}};

/* 5 · PCR cuantitativa */
SIM.qpcr = {pinta(box) {
  const Sm = lab('qpcr').sim; const D = {tt: 24, rt: 18, tc: 26, rc: 18};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('sliders')} ${esc(t('De los Ct al cambio de expresión de un gen'))}</h3>
    <div class="fa-ctl">${sl('qpcr', 'tt', Sm.tt, 15, 35, 0.5, t('Ct del gen de interés, tratadas'))}${sl('qpcr', 'rt', Sm.rt, 15, 35, 0.5, t('Ct del gen de referencia, tratadas'))}${sl('qpcr', 'tc', Sm.tc, 15, 35, 0.5, t('Ct del gen de interés, control'))}${sl('qpcr', 'rc', Sm.rc, 15, 35, 0.5, t('Ct del gen de referencia, control'))}</div><div id="qpOut"></div>`;
  const calc = () => {
    ['tt', 'rt', 'tc', 'rc'].forEach(k => salida('qpcr', k, Sm[k]));
    const dT = deltaCt(Sm.tt, Sm.rt), dC = deltaCt(Sm.tc, Sm.rc), dd = deltaDeltaCt(dT, dC), fold = foldQ(dd), alto = Math.max(Sm.tt, Sm.rt, Sm.tc, Sm.rc) > 35, refCambia = Math.abs(Sm.rt - Sm.rc) > 1;
    const aviso = alto ? t('Aviso: algún Ct supera 35 (orientación docente): con tan poco molde la cuantificación es poco fiable.') : refCambia ? t('Aviso: el Ct del gen de referencia cambia más de un ciclo entre tratadas y control (orientación docente): puede que no sea un buen gen de referencia.') : '';
    $('qpOut').innerHTML = barrasH([[t('ΔCt control'), dC, CL.gris], [t('ΔCt tratadas'), dT, CL.azul]], 20, t('ΔCt = Ct del gen de interés − Ct del de referencia'), v => fmtN(redondea(v, 1)))
      + lectura([['ΔΔCt', fmtN(redondea(dd, 1))], [t('Expresión relativa 2^−ΔΔCt'), '× ' + fmtN(redondea(fold, 3))], [t('Sentido del cambio'), fold > 1.0001 ? t('Aumento en las tratadas') : fold < 0.9999 ? t('Disminución en las tratadas') : t('Sin cambio')]])
      + `<p class="help">${esc(aviso || t('Un Ct menor significa más molde de partida y, con una eficiencia del 100 %, cada ciclo menos equivale a duplicar la cantidad. El gen de referencia corrige las diferencias de cantidad de ARN entre muestras, siempre que no cambie con el tratamiento. Un ΔΔCt negativo es un aumento y uno positivo, una disminución. El método 2^−ΔΔCt supone eficiencias iguales y cercanas al 100 % en los dos genes; si no, hay que corregirlas.'))}</p>`
      + bloqueR(`ct_interes_trat <- ${Sm.tt}; ct_ref_trat <- ${Sm.rt}; ct_interes_ctrl <- ${Sm.tc}; ct_ref_ctrl <- ${Sm.rc}\ndelta_trat <- ct_interes_trat - ct_ref_trat; delta_ctrl <- ct_interes_ctrl - ct_ref_ctrl\nddct <- delta_trat - delta_ctrl\nc(ddCt = ddct, expresion_relativa = 2^-ddct)`);
  };
  enlaza('qpcr', box, calc); calc();
}};

/* 6 · cierre de una herida in vitro */
SIM.herida = {pinta(box) {
  const Sm = lab('herida').sim; const D = {w0: 600, tm: 24, wc: 360, wt: 180};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('hand')} ${esc(t('Un ensayo de rascado: control frente a tratadas'))}</h3>
    <div class="fa-ctl">${sl('herida', 'w0', Sm.w0, 200, 1000, 50, t('Anchura inicial del hueco'), 'µm')}${sl('herida', 'tm', Sm.tm, 6, 48, 6, t('Tiempo transcurrido'), 'h')}${sl('herida', 'wc', Sm.wc, 0, 1000, 10, t('Anchura que queda, control'), 'µm')}${sl('herida', 'wt', Sm.wt, 0, 1000, 10, t('Anchura que queda, tratadas'), 'µm')}</div><div id="heOut"></div>`;
  const calc = () => {
    salida('herida', 'w0', Sm.w0, 'µm'); salida('herida', 'tm', Sm.tm, 'h'); salida('herida', 'wc', Sm.wc, 'µm'); salida('herida', 'wt', Sm.wt, 'µm');
    const wc = Math.min(Sm.wc, Sm.w0), wt = Math.min(Sm.wt, Sm.w0), pc = cierrePct(Sm.w0, wc), pt = cierrePct(Sm.w0, wt), vc = velCierre(Sm.w0, wc, Sm.tm), vt = velCierre(Sm.w0, wt, Sm.tm);
    const tcC = vc > 0 ? tiempoCierre(Sm.w0, vc) : null, tcT = vt > 0 ? tiempoCierre(Sm.w0, vt) : null;
    const seg = (x, y, v, col) => { if (!(v > 0)) return `<line x1="${r1(x(0))}" y1="${r1(y(Sm.w0))}" x2="${r1(x(48))}" y2="${r1(y(Sm.w0))}" stroke="${col}" stroke-width="2"/>`; const te = Math.min(48, Sm.w0 / v); return `<line x1="${r1(x(0))}" y1="${r1(y(Sm.w0))}" x2="${r1(x(Sm.tm))}" y2="${r1(y(Math.max(0, Sm.w0 - v * Sm.tm)))}" stroke="${col}" stroke-width="2.4"/><line x1="${r1(x(Sm.tm))}" y1="${r1(y(Math.max(0, Sm.w0 - v * Sm.tm)))}" x2="${r1(x(te))}" y2="${r1(y(Math.max(0, Sm.w0 - v * te)))}" stroke="${col}" stroke-width="1.4" stroke-dasharray="5 4"/>`; };
    const gr = grafSVG({W: 560, H: 220, xlo: 0, xhi: 48, ylo: 0, yhi: 1000, nx: 8, ny: 5, xd: 0, yd: 0, xlab: t('Tiempo (h)'), ylab: t('Anchura del hueco (µm)')}, (x, y) => seg(x, y, vc, CL.gris) + seg(x, y, vt, CL.azul));
    $('heOut').innerHTML = gr + leyenda([[CL.gris, t('Control')], [CL.azul, t('Tratadas con un factor de crecimiento')]])
      + lectura([[t('Cierre (control / tratadas)'), fmtN(redondea(pc, 1)) + ' % / ' + fmtN(redondea(pt, 1)) + ' %'], [t('Velocidad (control / tratadas)'), fmtN(redondea(vc, 1)) + ' / ' + fmtN(redondea(vt, 1)) + ' µm/h'], [t('Tiempo total para cerrar (control / tratadas)'), (tcC ? fmtN(redondea(tcC, 1)) : '—') + ' / ' + (tcT ? fmtN(redondea(tcT, 1)) : '—') + ' h'], [t('Las tratadas cierran'), vc > 0 ? '× ' + fmtN(redondea(vt / vc, 2)) : '—']])
      + `<p class="help">${esc(t('El porcentaje de cierre depende del tiempo; la velocidad de cierre, (anchura inicial − anchura final) / tiempo, permite comparar condiciones. El tiempo total supone un ritmo constante (recta), lo que en una herida real no se cumple al final. El ensayo mide el cierre del hueco, pero por sí solo no separa la migración de la proliferación celular: para distinguirlas hay que bloquear la división o contar las células.'))}</p>`
      + bloqueR(`w0 <- ${Sm.w0}; t_h <- ${Sm.tm}; w_ctrl <- ${wc}; w_trat <- ${wt}\ncierre <- function(w) 100 * (w0 - w) / w0\nvel <- function(w) (w0 - w) / t_h\nc(cierre_ctrl = cierre(w_ctrl), cierre_trat = cierre(w_trat), vel_ctrl = vel(w_ctrl), vel_trat = vel(w_trat),\n  razon = vel(w_trat) / vel(w_ctrl), t_cierre_trat = w0 / vel(w_trat))`);
  };
  enlaza('herida', box, calc); calc();
}};

/* ══ PORTADA, RUTA Y PROGRESO ══ */
function tarjetaLab(m, D, rec) {
  const Lb = S.labs[m.id], p = domLab(m.id, D), est = !Lb || (!Lb.pre && !Lb.exp) ? t('Sin empezar') : Lb.fase < 3 ? t('Fase {0} de 4: {1}', Lb.fase + 1, t(FASES[Lb.fase])) : hechas().includes(m.id) ? t('Completado') : t('Practicando');
  return `<button type="button" class="fa-lcard${rec ? ' fa-rec' : ''}" style="--c:${m.c}" data-lab="${m.id}"><span class="fa-lt">${ico(m.ico)}${esc(L(m.t))}</span><small>${esc(L(m.d))}</small><span class="fa-row"><span class="fa-chip">${esc(est)}</span><span class="fa-chip vio">${m.temas.join(' · ')}</span></span><span class="fa-bar" role="img" aria-label="${esc(t('Dominio mínimo de sus temas: {0} %', pct(p)))}"><span style="width:${pct(p)}%"></span></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b && (b.classList.contains('fa-lcard') || b.classList.contains('fa-link'))) go(hubDe(b.dataset.lab)); });
function pintaInicio() {
  const D = dom(); $('inicioLabs').innerHTML = MISIONES.map(m => tarjetaLab(m, D, false)).join('');
  const n = S.log.filter(x => x.v === 'respuesta').length;
  $('inicioProj').innerHTML = n && !MODO_DEMO ? `${esc(t('Llevas {0} respuestas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir mi ruta'))}</button>` : '';
  $('inicioRA').innerHTML = `<ul class="fa-ra">${RA.map(r => `<li><b>${r.id}</b> ${esc(L(r.txt))} <span class="fa-chip ${r.literal ? 'ok' : 'aviso'}">${esc(r.literal ? t('literal · {0}', r.fuente) : t('propuesta pendiente de revisión'))}</span><small>${esc(t('Cómo se comprueba aquí:'))} ${esc(L(r.medible))}</small></li>`).join('')}</ul><p class="help">${esc(L(LABS.meta.aviso))}</p>`;
}
$('btnStart').onclick = () => go(1);
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
function pintaRuta() {
  const D = dom(), sm = siguienteMision(MISIONES, D, hechas()), m = mision(sm.id), tm = m.temas.reduce((a, x) => D[x].p < D[a].p ? x : a, m.temas[0]);
  const rep = pendientesRepaso(S.cajas);
  $('rutaNext').innerHTML = `<div class="card fa-next" style="--c:${m.c}"><div class="sh-ico" style="--c:${m.c}">${ico(m.ico)}</div><div style="flex:1;min-width:220px"><p class="fa-kicker">${esc(t('Te recomendamos'))}</p><h3 style="margin:0">${esc(L(m.t))}</h3>
    <p>${esc(sm.motivo === 'pendiente_menor_dominio' ? t('Es el laboratorio pendiente con el tema que menos dominas: {0} ({1}), con un {2} % de dominio estimado.', tm, L(temaDe(tm).t), pct(D[tm].p)) : t('Has completado todos: repasa el de menor dominio, {0} ({1} %).', tm, pct(D[tm].p)))}</p></div>
    <button class="btn btn-primary" type="button" data-lab="${m.id}" id="btnIrRec">${esc(t('Ir al laboratorio'))}${ico('right')}</button></div>
    ${rep.length ? `<div class="card"><h3>${ico('refresh')} ${esc(t('Repasos que tocan hoy ({0})', rep.length))}</h3><div class="fa-row">${rep.slice(0, 8).map(k => { const [lb, pl] = k.split('.'); return `<button class="btn btn-ghost btn-sm" type="button" data-rep="${k}">${esc(L(mision(lb).t))} · ${esc(t('caja {0}', S.cajas[k].caja))}</button>`; }).join('')}</div><p class="help">${esc(t('Repaso espaciado (cajas de Leitner): lo que fallas vuelve pronto; lo que aciertas, cada vez más tarde.'))}</p></div>` : ''}`;
  $('rutaLabs').innerHTML = MISIONES.map(x => tarjetaLab(x, D, x.id === m.id)).join('');
  $('btnIrRec').onclick = () => go(hubDe(m.id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-rep]'); if (!b) return; const [lb, pl] = b.dataset.rep.split('.'), Lb = lab(lb); if (Lb.fase < 3) Lb.fase = 3; if (!Lb.cur || Lb.cur.res) nuevoPost(lb, pl); go(hubDe(lb)); });
function pintaProgreso() {
  const D = dom(), pp = prePost(S.labs), rep = pendientesRepaso(S.cajas);
  $('progPP').innerHTML = `<h3>${ico('target')} ${esc(t('Predicción frente a práctica'))}</h3>${pp.n ? `<div class="fa-read"><div><small>${esc(t('Predicciones (pre)'))}</small><b>${pp.pre} %</b></div><div><small>${esc(t('Práctica (post)'))}</small><b>${pp.post} %</b></div><div><small>${esc(t('Ganancia normalizada'))}</small><b>${pp.g === null ? '—' : fmtN(pp.g)}</b></div></div>
    <p class="help">${esc(t('Calculado con {0} laboratorio(s) que tienen predicción y práctica. Ganancia de Hake: (post − pre) / (100 − pre). Es un indicador de tu progreso, no una nota.', pp.n))}</p>` : `<p class="empty">${esc(t('Completa la predicción y al menos un reto de práctica en un laboratorio para ver este indicador.'))}</p>`}`;
  $('progRep').innerHTML = `<h3>${ico('refresh')} ${esc(t('Repaso espaciado'))}</h3><p>${esc(rep.length ? t('Te tocan {0} repaso(s) hoy.', rep.length) : t('No te toca ningún repaso ahora.'))}</p>${rep.length ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${rep[0]}">${esc(t('Empezar el primero'))}</button>` : ''}<p class="help">${esc(t('Intervalos de 1, 2, 4, 8 y 16 días según la caja.'))}</p>`;
  $('progTemas').innerHTML = `<h3>${ico('chart')} ${esc(t('Dominio estimado por tema'))}</h3>${TEMAS.map(x => barraTema(x.id, D[x.id].p, {A: '#6B4FA8', B: '#2F6E8C', C: '#A66A00'}[x.mod])).join('')}<p class="help">${esc(t('Probabilidad de dominio según tus respuestas (BKT); baja poco a poco si pasan días sin practicar (semivida de 14 días). Empieza en el 20 %.'))}</p>`;
  $('progLabs').innerHTML = `<h3>${ico('grid')} ${esc(t('Laboratorios'))}</h3><div class="fa-tw"><table><thead><tr><th>${esc(t('Laboratorio'))}</th><th>${esc(t('Fase'))}</th><th>${esc(t('Predicción'))}</th><th>${esc(t('Práctica'))}</th></tr></thead><tbody>
    ${MISIONES.map(m => { const Lb = S.labs[m.id]; return `<tr><td><button class="fa-link" type="button" data-lab="${m.id}">${esc(L(m.t))}</button></td><td>${Lb ? Math.min(4, Lb.fase + 1) + '/4' : '—'}</td><td>${Lb && Lb.pre ? (Lb.pre.ok ? '✓' : '✕') : '—'}</td><td>${Lb && Lb.post.length ? Lb.post.filter(x => x.ok).length + '/' + Lb.post.length : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('progExport').innerHTML = `<h3>${ico('download')} ${esc(t('Tu registro anónimo'))}</h3><p>${esc(t('Si participas en un estudio, puedes descargar tu registro y entregarlo a tu profesorado. Es voluntario: el seudónimo {0} es aleatorio, no lleva la hora exacta y no incluye tus textos salvo que lo marques.', S.pid))}</p>
    <label class="fa-chk"><input type="checkbox" id="expTextos"> ${esc(t('Incluir mis explicaciones escritas (texto libre)'))}</label>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnExport">${esc(t('Descargar mi registro (JSON)'))}</button><button class="btn btn-ghost" type="button" id="btnDicc">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnBorrar">${ico('trash')}${esc(t('Borrar mis datos'))}</button></div>
    <p class="help">${esc(t('Para publicar resultados con estos datos hacen falta la aprobación del OEP de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.'))}</p>`;
  $('btnExport').onclick = () => { const j = registroExport($('expTextos').checked); dl(`umh8695_${S.pid}.json`, JSON.stringify(j, null, 1), 'application/json'); };
  $('btnDicc').onclick = descargaDicc;
  $('btnBorrar').onclick = async () => { if (!confirm(t('¿Borrar todo tu progreso de este navegador? No se puede deshacer.'))) return; S = nuevoS(); await guardaYa(); go(0); toast(t('Datos borrados.')); };
}
function registroExport(conTextos) {
  const r0 = (S.log[0] || {ts: Date.now()}).ts, D = dom(), pp = prePost(S.labs);
  const ev = S.log.map(e => { const o = {t: Math.round((e.ts - r0) / 1000), v: e.v}; ['lab', 'pl', 'tema', 'ok', 'pre', 'ms', 'pistas', 'conf', 'conceptos', 'quitadas'].forEach(k => { if (e[k] !== undefined) o[k] = e[k]; }); return o; });
  if (conTextos) MISIONES.forEach(m => { const x = S.labs[m.id]; if (x && x.expl && x.expl.texto) ev.push({t: null, v: 'explicacion', lab: m.id, texto: x.expl.texto}); });
  const dominio = {}; Object.keys(D).forEach(k => dominio[k] = redondea(D[k].p, 3));
  return {esquema: ESQUEMA, version: 1, app: APP, pid: S.pid, demo: MODO_DEMO || undefined, dia: new Date().toISOString().slice(0, 10), idioma: LANG, eventos: ev, resumen: {pre: pp.pre, post: pp.post, g: pp.g, n_labs: pp.n, dominio}};
}
const descargaDicc = () => dl('umh8695_diccionario.csv', csvDe(['campo', 'tipo', 'descripcion'], DICCIONARIO), 'text/csv;charset=utf-8');

/* ══ PANEL DEL PROFESORADO ══ */
let AGR = null;
function pintaProf() {
  $('profTextos').innerHTML = `<h3>${ico('doc')} ${esc(t('Textos de los laboratorios (labs.json)'))}</h3><p>${esc(t('Todos los textos docentes están en un JSON con los tres idiomas. Descárgalo, corrígelo (sin cambiar las claves ni los huecos {0}, {1}…) y vuelve a cargarlo: la app lo valida y lo guarda en este navegador.'))}</p>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnLabsDl">${ico('download')}${esc(t('Descargar labs.json'))}</button><label class="btn btn-ghost" for="labsUp">${ico('upload')}${esc(t('Cargar un labs.json corregido'))}</label><input type="file" id="labsUp" accept=".json,application/json" hidden><button class="btn btn-ghost" type="button" id="btnLabsReset">${esc(t('Volver a los textos originales'))}</button></div><p class="help" id="labsEst">${esc(LABS_PROPIO ? t('Estás usando textos cargados por el profesorado en este navegador.') : t('Estás usando los textos originales de la app.'))}</p>`;
  $('btnLabsDl').onclick = () => dl('labs.json', JSON.stringify(LABS, null, 1), 'application/json');
  $('labsUp').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return ($('labsEst').textContent = t('El fichero no es un JSON válido.')); }
    const err = validaLabs(j); if (err.length) { $('labsEst').innerHTML = esc(t('No se ha cargado: {0} problema(s).', err.length)) + '<br><code>' + esc(err.slice(0, 8).join(' · ')) + '</code>'; return; }
    await kv('readwrite', s => s.put(j, 'labs_custom')); aplicaLabs(j); toast(t('Textos cargados y validados.')); pintaProf(); };
  $('btnLabsReset').onclick = async () => { await kv('readwrite', s => s.delete('labs_custom')); location.reload(); };
  const A = AGR;
  $('profRegistros').innerHTML = `<h3>${ico('chart')} ${esc(t('Registros del alumnado'))}</h3><p>${esc(t('Carga los ficheros JSON que el alumnado te haya entregado voluntariamente. Se analizan aquí mismo; no se envían a ningún sitio.'))}</p>
    <div class="actions"><label class="btn btn-primary" for="regUp">${ico('upload')}${esc(t('Cargar registros (JSON)'))}</label><input type="file" id="regUp" accept=".json,application/json" multiple hidden><button class="btn btn-ghost" type="button" id="btnDicc2">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnPy">${esc(t('Script de análisis (Python)'))}</button></div>
    ${A ? `<div class="fa-read"><div><small>${esc(t('Registros válidos'))}</small><b>${A.n}</b></div><div><small>${esc(t('Pre medio'))}</small><b>${A.pre ?? '—'} %</b></div><div><small>${esc(t('Post medio'))}</small><b>${A.post ?? '—'} %</b></div><div><small>${esc(t('Ganancia media (n)'))}</small><b>${A.g ?? '—'} (${A.nG})</b></div></div>${A.descartados ? `<p class="aviso">${esc(t('{0} fichero(s) descartados por no tener el formato del registro.', A.descartados))}</p>` : ''}
      <h4>${esc(t('Propuestas de mejora (las decide el profesorado)'))}</h4><ul>${A.propuestas.map(p => `<li>${esc(t({dificil: 'Revisar «{0}»: solo acierta el {1} %; puede ser confuso o necesitar más práctica.', facil: '«{0}» lo acierta el {1} %: quizá conviene subir la dificultad.', discrimina: '«{0}» discrimina poco (r = {1}): revisa si mide lo mismo que el resto.', tema: 'El tema {0} tiene un dominio medio del {1} %: refuérzalo en clase.'}[p.tipo], p.k, p.tipo === 'discrimina' ? fmtN(p.v) : pct(p.v)))}</li>`).join('') || `<li>${esc(t('Sin propuestas con los datos actuales (hacen falta al menos 3–5 estudiantes por reto).'))}</li>`}</ul>
      <div class="fa-tw"><table><thead><tr><th>${esc(t('Reto'))}</th><th>n</th><th>${esc(t('Intentos'))}</th><th>${esc(t('Dificultad (p)'))}</th><th>${esc(t('Discriminación (r)'))}</th></tr></thead><tbody>${Object.entries(A.items).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.n}</td><td>${x.intentos}</td><td>${x.p ?? '—'}</td><td>${x.disc ?? '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button class="btn btn-ghost" type="button" id="btnAgrCsv">${esc(t('Descargar la tabla (CSV)'))}</button></div>` : ''}
    <p class="help">${esc(t('La app produce el conjunto de datos y el análisis descriptivo; no produce por sí sola evidencia publicable. Para publicar: aprobación del OEP de la UMH, consentimiento informado, RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.'))}</p>`;
  $('regUp').onchange = async e => { const out = []; for (const f of e.target.files) { try { out.push(JSON.parse(await f.text())); } catch { out.push(null); } } AGR = agrega(out); pintaProf(); };
  $('btnDicc2').onclick = descargaDicc;
  $('btnPy').onclick = () => dl('umh8695_analisis.py', SCRIPT_PY, 'text/x-python');
  if ($('btnAgrCsv')) $('btnAgrCsv').onclick = () => dl('umh8695_retos.csv', csvDe(['reto', 'n', 'intentos', 'p', 'r'], Object.entries(AGR.items).map(([k, x]) => [k, x.n, x.intentos, x.p, x.disc])), 'text/csv;charset=utf-8');
}
$('btnProf').onclick = () => go(HPROF);
const SCRIPT_PY = `#!/usr/bin/env python3
"""umh8695: análisis descriptivo de los registros anónimos (solo biblioteca estándar).
Uso:  python3 umh8695_analisis.py carpeta_con_los_json  [salida.csv]
Calcula, por estudiante, el acierto en predicciones (pre) y práctica (post) y la ganancia de Hake;
por reto, la dificultad (p) y la discriminación (correlación ítem-resto). Es descriptivo: para publicar
hacen falta aprobación ética (OEP de la UMH), consentimiento informado y, idealmente, prerregistro (OSF)."""
import json, sys, pathlib, csv, statistics as st
def pearson(x, y):
    if len(x) < 3: return None
    mx, my = st.mean(x), st.mean(y); sxy = sum((a-mx)*(b-my) for a, b in zip(x, y)); sx = sum((a-mx)**2 for a in x); sy = sum((b-my)**2 for b in y)
    return round(sxy/(sx*sy)**0.5, 2) if sx and sy else None
regs = []
for f in sorted(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').glob('*.json')):
    try:
        j = json.loads(f.read_text(encoding='utf-8'))
        if j.get('esquema') == 'umh8695-registro' and not j.get('demo'): regs.append(j)
    except Exception as e: print('descartado', f.name, e)
print('registros válidos:', len(regs))
res = [r.get('resumen', {}) for r in regs]
for k in ('pre', 'post', 'g'):
    v = [x[k] for x in res if isinstance(x.get(k), (int, float))]
    if v: print(f'{k}: media {st.mean(v):.2f}  DE {st.pstdev(v):.2f}  n {len(v)}')
est = []
for r in regs:
    m = {}
    for e in r['eventos']:
        if e.get('v') == 'respuesta': m.setdefault(e['lab'] + '.' + e['pl'], []).append(1 if e.get('ok') else 0)
    est.append(m)
claves = sorted({k for m in est for k in m}); filas = []
for k in claves:
    con = [m for m in est if k in m]; it = [st.mean(m[k]) for m in con]
    resto = [st.mean([v for kk, vv in m.items() if kk != k for v in vv]) if len(m) > 1 else None for m in con]
    par = [(a, b) for a, b in zip(it, resto) if b is not None]
    filas.append([k, len(con), round(st.mean(it), 2), pearson([a for a, _ in par], [b for _, b in par])])
out = sys.argv[2] if len(sys.argv) > 2 else 'umh8695_retos.csv'
with open(out, 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh, delimiter=';'); w.writerow(['reto', 'n', 'p', 'r']); w.writerows(filas)
print('tabla por reto en', out)
`;

/* ══ EJEMPLO (sin clave): un estudiante ficticio con progreso, para ver la ruta y el progreso en marcha ══ */
function estadoDemo() {
  const D = nuevoS(); D.pid = 'demo'; const ahora = Date.now(), dia = 864e5; let ts = ahora - 6 * dia;
  const plan = {microbiota: [true, true, false, true, true], cultivo: [true, false, true, true, true], biopelicula: [true, true, true, false, true], citocinas: [false, true, true, true, true], qpcr: [true, true, false, true, true], herida: [true, true, true, true, false]};
  Object.entries(plan).forEach(([id, rs]) => {
    const pre = nuevoReto(id, 'pre', hashStr('demo|' + id)), Lb = D.labs[id] = {fase: 3, pre: {resp: null, ok: rs[0], conf: 2, ts}, preResp: null, preConf: 2, exp: 4, expl: {texto: '…', conceptos: []}, cur: null, post: [], sim: {}, ultimaPl: null};
    D.hist.push({tema: pre.tema, ok: rs[0], G: adivina(pre), ts}); D.log.push({ts, v: 'respuesta', lab: id, pl: 'pre', tema: pre.tema, ok: rs[0], pre: true});
    rs.slice(1).forEach((ok, i) => { ts += 3 * 3600e3; const pl = PLANTILLAS[id][i % PLANTILLAS[id].length], r = nuevoReto(id, pl, hashStr('demo|' + id + i)); D.hist.push({tema: r.tema, ok, G: adivina(r), ts}); Lb.post.push({pl, ok, ts}); D.cajas[id + '.' + pl] = {caja: cajaNueva(D.cajas[id + '.' + pl]?.caja, ok), ts}; D.log.push({ts, v: 'respuesta', lab: id, pl, tema: r.tema, ok, pre: false}); });
  });
  D.labs.microbiota = {fase: 1, pre: {resp: 0, ok: true, conf: 3, ts}, preResp: 0, preConf: 3, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null};
  return D;
}
async function entraDemo() { if (!MODO_DEMO) await guardaYa(); MODO_DEMO = true; S = estadoDemo(); $('demoBar').hidden = false; go(1); toast(t('Ejemplo de demostración, sin usar la IA')); }
async function saleDemo() { MODO_DEMO = false; S = {...nuevoS(), ...((await cargaEstado('main')) || {})}; $('demoBar').hidden = true; go(0); }
$('btnEjemplo').onclick = entraDemo; $('btnSalirDemo').onclick = saleDemo;

/* ══ textos del profesorado guardados en este navegador ══ */
let LABS_PROPIO = false;
function aplicaLabs(j) { Object.keys(LABS).forEach(k => { LABS[k] = j[k]; }); LABS_PROPIO = true; }
function pintaRefs() { $('refs').innerHTML = REFS.map(r => `<li>${esc(r.txt)}${r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : ''}</li>`).join(''); }

/* barra inferior: en los laboratorios, «siguiente» vuelve a la ruta */
$('navNext').onclick = () => { if (step === HPROF) return go(0); if (esHub(step)) return go(1); go(step === STEPS.length - 1 ? 0 : step + 1); };

/* ── arranque: inglés por defecto (decisión del proyecto), salvo que la persona haya elegido otro idioma o venga ?lang= ── */
(async () => {
  try { if (!localStorage.getItem(APP + '_lang')) localStorage.setItem(APP + '_lang', 'en'); } catch {}
  try { const j = await kv('readonly', s => s.get('labs_custom')); if (j && !validaLabs(j).length) aplicaLabs(j); } catch {}
  const p = await cargaEstado('main'); if (p && p.v === 1) S = {...nuevoS(), ...p};
  iniciaUI(); pintaRefs(); window.addEventListener('langchange', pintaRefs);
  const q = new URLSearchParams(location.search).get('lab'); const i = MISIONES.findIndex(m => m.id === q);
  go(i >= 0 ? H0 + i : 0);
})();
