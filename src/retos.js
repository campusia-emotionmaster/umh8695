/* ══ Retos de los 6 laboratorios de umh8695: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {microbiota: ['abund', 'shannon', 'simpson', 'pielou'], cultivo: ['ufc', 'logufc', 'tgen', 'crece'], biopelicula: ['logred', 'pctelim', 'tol', 'odc'],
  citocinas: ['conc', 'dilucion', 'fold', 'pospct'], qpcr: ['dct', 'ddct', 'fold', 'completo'], herida: ['cierre', 'vel', 'tcierre', 'razon']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {microbiota: _tm('A1', PLANTILLAS.microbiota), cultivo: _tm('A2', PLANTILLAS.cultivo), biopelicula: _tm('A3', PLANTILLAS.biopelicula), citocinas: _tm('B1', PLANTILLAS.citocinas), qpcr: _tm('B2', PLANTILLAS.qpcr), herida: _tm('B3', PLANTILLAS.herida)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const R2 = x => Math.round(x * 100) / 100;
const R3 = x => Math.round(x * 1000) / 1000;
const GEN = {
  /* ── 1 · microbiota ── */
  microbiota: (() => {
    const O = LABS.microbiota.op;
    return {
      pre: r => { const dom = elige(r, [64, 73, 82, 91]), o = (100 - dom) / 3, H0 = Math.log(4), H1 = shannonH([dom, o, o, o]);
        return {tipo: 'om', ...om(r, O.baja, [O.sube, O.igual, O.dep]), a: [dom], solA: [dom, nfr(H0, 2), nfr(o, 0), nfr(H1, 2)], clave: [O.baja], numeros: [dom], data: {dom, o, H0, H1}}; },
      abund: r => { const tot = elige(r, [1000, 2000, 5000, 10000]), pc = elige(r, [2, 5, 10, 18, 35, 60]), n = Math.round(tot * pc / 100), x = abunRel(n, tot);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '%', a: [tot, n], solA: [tot, n, nfr(x, 1)], numeros: [x], data: {tot, n, pc}}; },
      shannon: r => { const n = elige(r, [2, 3, 4, 5, 6, 8, 10]), x = Math.log(n);
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: '', a: [n], solA: [n, num2(1 / n), nfr(x, 3)], numeros: [x], data: {n}}; },
      simpson: r => { const t = mezcla(elige(r, [[70, 20, 10], [50, 30, 20], [60, 30, 10], [80, 10, 10], [40, 40, 20], [50, 25, 25], [45, 35, 20], [34, 33, 33]]), r), D = simpsonD(t), sp = 1 - D;
        return {tipo: 'num', ok: D, tolAbs: 0.01, unidad: '', a: t, solA: [...t, nfr(sp, 4), nfr(D, 4)], numeros: [D], data: {t, sp}}; },
      pielou: r => { const S = elige(r, [4, 5, 6, 8, 10]), J0 = elige(r, [0.5, 0.6, 0.7, 0.8, 0.9]), H = R2(J0 * Math.log(S)), x = pielouJ(H, S);
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: '', a: [S, num2(H)], solA: [S, num2(H), nfr(Math.log(S), 3), nfr(x, 2)], numeros: [x], data: {S, H, J0}}; }
    };
  })(),

  /* ── 2 · cultivo ── */
  cultivo: (() => {
    const O = LABS.cultivo.op;
    return {
      pre: r => { const col = elige(r, [60, 120, 180, 240, 300]), e = elige(r, [3, 4, 5]);
        return {tipo: 'om', ...om(r, O.decim, [O.mult, O.igual, O.mitad]), a: [col, e, e + 1], solA: [col, e, e + 1, nfr(col / 10, 1)], clave: [O.decim], numeros: [col], data: {col, e}}; },
      ufc: r => { const col = elige(r, [35, 48, 64, 120, 150, 210, 250]), e = elige(r, [4, 5, 6]), vol = elige(r, [0.1, 1]), x = ufcMl(col, vol, e) / 1e6;
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [col, num2(vol), e], solA: [col, num2(vol), e, num2(x)], numeros: [x], data: {col, e, vol}}; },
      logufc: r => { const m = elige(r, [2, 3, 5, 8]), e = elige(r, [4, 5, 6, 7, 8]), x = log10Ufc(m, e);
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: '', a: [m, e], solA: [m, e, nfr(x, 2)], numeros: [x], data: {m, e}}; },
      tgen: r => { const k = elige(r, [3, 4, 5, 6, 7]), g = elige(r, [20, 30, 45, 60]), F = 2 ** k, T0 = k * g, x = tGeneracion(F, T0);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'min', a: [F, T0], solA: [F, T0, k, g], numeros: [x], data: {k, g, F, T0}}; },
      crece: r => { const N0 = elige(r, [100, 200, 500, 1000]), g = elige(r, [20, 30, 60]), k = elige(r, [2, 3, 4, 5, 6]), t = k * g, x = creceN(N0, t, g);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [N0, g, t], solA: [N0, g, t, k, num2(x)], numeros: [x], data: {N0, g, k, t}}; }
    };
  })(),

  /* ── 3 · biopelícula ── */
  biopelicula: (() => {
    const O = LABS.biopelicula.op;
    return {
      pre: r => { const mic = elige(r, [1, 2, 4, 8]);
        return {tipo: 'om', ...om(r, O.alta, [O.igual, O.baja, O.dep]), a: [mic], solA: [mic], clave: [O.alta], numeros: [mic], data: {mic}}; },
      logred: r => { const m0 = elige(r, [1, 2, 5]), e0 = elige(r, [6, 7, 8]), m1 = elige(r, [1, 2, 5]), e1 = elige(r, [2, 3, 4]), x = logRed(m0 * 10 ** e0, m1 * 10 ** e1);
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: '', a: [m0, e0, m1, e1], solA: [m0, e0, m1, e1, nfr(x, 2)], numeros: [x], data: {m0, e0, m1, e1}}; },
      pctelim: r => { const lr = elige(r, [0.5, 1, 1.5, 2, 3]), x = pctElim(lr);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '%', a: [num2(lr)], solA: [num2(lr), num2(10 ** -lr), nfr(x, 2)], numeros: [x], data: {lr}}; },
      tol: r => { const mic = elige(r, [1, 2, 4, 8]), k = elige(r, [10, 25, 50, 100, 250, 500]), mbec = mic * k, x = tolerancia(mic, mbec);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [mic, mbec], solA: [mic, mbec, x], numeros: [x], data: {mic, mbec, k}}; },
      odc: r => { const m = elige(r, [0.05, 0.06, 0.08, 0.1, 0.12]), s = elige(r, [0.005, 0.01, 0.015, 0.02]), x = R3(odCorte(m, s));
        return {tipo: 'num', ok: x, tolAbs: 0.002, unidad: '', a: [num2(m), num2(s)], solA: [num2(m), num2(s), num2(x)], numeros: [x], data: {m, s}}; }
    };
  })(),

  /* ── 4 · citocinas ── */
  citocinas: (() => {
    const O = LABS.citocinas.op;
    return {
      pre: r => { const od = elige(r, [2.6, 3, 3.4]), mx = elige(r, [2, 2.2]);
        return {tipo: 'om', ...om(r, O.dil, [O.extra, O.maxi, O.mitad]), a: [num2(od), num2(mx)], solA: [num2(od), num2(mx)], clave: [O.dil], numeros: [od], data: {od, mx}}; },
      conc: r => { const a0 = elige(r, [0.04, 0.05, 0.08, 0.1]), b = elige(r, [0.004, 0.005, 0.01, 0.02]), c = elige(r, [20, 40, 50, 60, 75].filter(v => a0 + b * v <= 1.8)), od = R3(a0 + b * c), x = concElisa(od, a0, b);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'pg/mL', a: [num2(a0), num2(b), num2(od)], solA: [num2(a0), num2(b), num2(od), nfr(x, 1)], numeros: [x], data: {a0, b, c, od}}; },
      dilucion: r => { const f = elige(r, [2, 5, 10, 20, 50]), c = elige(r, [12, 18, 25, 36, 48, 60, 85]), x = concOriginal(c, f);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'pg/mL', a: [f, c], solA: [f, c, x], numeros: [x], data: {f, c}}; },
      fold: r => { const co = elige(r, [10, 20, 25, 40, 50]), ra = elige(r, [0.25, 0.4, 0.5, 2, 2.5, 3, 4, 5, 8]), tr = R2(co * ra), x = cambioFold(tr, co);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [num2(tr), co], solA: [num2(tr), co, num2(x)], numeros: [x], data: {co, tr, ra}}; },
      pospct: r => { const tot = elige(r, [5000, 10000, 20000, 50000]), pc = elige(r, [0.5, 1, 1.5, 2, 4, 5, 8, 12]), pos = Math.round(tot * pc / 100), x = pctPositivas(pos, tot);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '%', a: [pos, tot], solA: [pos, tot, nfr(x, 2)], numeros: [x], data: {pos, tot, pc}}; }
    };
  })(),

  /* ── 5 · PCR cuantitativa ── */
  qpcr: (() => {
    const O = LABS.qpcr.op;
    return {
      pre: r => { const k = elige(r, [2, 3, 4, 5]);
        return {tipo: 'om', ...om(r, O.aum, [O.dis, O.lin, O.igual]), a: [k], solA: [k, 2 ** k], clave: [O.aum], numeros: [k], data: {k}}; },
      dct: r => { const t = elige(r, [22, 23.5, 24, 25.5, 26, 27.5, 28]), ref = elige(r, [16, 17.5, 18, 19.5, 20]), x = R2(deltaCt(t, ref));
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [num2(t), num2(ref)], solA: [num2(t), num2(ref), num2(x)], numeros: [x], data: {t, ref}}; },
      ddct: r => { const c = elige(r, [5, 6, 7, 8]), dd = elige(r, [-3, -2, -1, -0.5, 0.5, 1, 2]), tr = c + dd, x = deltaDeltaCt(tr, c);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [num2(c), num2(tr)], solA: [num2(c), num2(tr), num2(x)], numeros: [x], data: {c, tr, dd}}; },
      fold: r => { const d = elige(r, [-4, -3, -2, -1, -0.5, 0.5, 1, 2, 3]), x = foldQ(d);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: '', a: [num2(d)], solA: [num2(d), num2(x)], numeros: [x], data: {d}}; },
      completo: r => { const rc = 18, rt = elige(r, [17.5, 18, 18.5]), tc = elige(r, [24, 25, 26]), dd = elige(r, [-3, -2, -1, 1, 2]), dcc = tc - rc, dtt = dcc + dd, tt = R2(dtt + rt), ddv = deltaDeltaCt(deltaCt(tt, rt), deltaCt(tc, rc)), x = foldQ(ddv);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: '', a: [num2(tt), tc, num2(rt), rc], solA: [num2(tt), tc, num2(rt), rc, num2(deltaCt(tt, rt)), num2(dcc), num2(ddv), num2(x)], numeros: [x], data: {tt, tc, rt, rc, dd, ddv}}; }
    };
  })(),

  /* ── 6 · herida ── */
  herida: (() => {
    const O = LABS.herida.op;
    return {
      pre: r => { const w0 = elige(r, [500, 600, 800]), c = Math.round(w0 * elige(r, [0.5, 0.6, 0.7])), tr = Math.round(w0 * elige(r, [0.2, 0.3, 0.4])), vc = (w0 - c) / 24, vt = (w0 - tr) / 24;
        return {tipo: 'om', ...om(r, O.trat, [O.ctrl, O.igual, O.dep]), a: [w0, c, tr], solA: [w0, c, tr, num2(vc), num2(vt)], clave: [O.trat], numeros: [w0], data: {w0, c, tr, vc, vt}}; },
      cierre: r => { const w0 = elige(r, [500, 600, 800, 1000]), p = elige(r, [20, 25, 40, 50, 60, 75]), t = elige(r, [12, 24, 48]), w = Math.round(w0 * (1 - p / 100)), x = cierrePct(w0, w);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [w0, w, t], solA: [w0, w, t, nfr(x, 1)], numeros: [x], data: {w0, w, t, p}}; },
      vel: r => { const w0 = elige(r, [600, 800, 1000]), t = elige(r, [12, 24]), v = elige(r, [5, 10, 15, 20]), w = w0 - v * t, x = velCierre(w0, w, t);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'µm/h', a: [w0, w, t], solA: [w0, w, t, x], numeros: [x], data: {w0, w, t, v}}; },
      tcierre: r => { const v = elige(r, [5, 8, 10, 12, 15, 20]), k = elige(r, [10, 15, 20, 24, 30, 36, 40, 48]), w = v * k, x = tiempoCierre(w, v);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'h', a: [w, v], solA: [w, v, x], numeros: [x], data: {w, v, k}}; },
      razon: r => { const c = elige(r, [5, 8, 10, 12]), ra = elige(r, [1.5, 2, 2.5, 3]), t = R2(c * ra), x = t / c;
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [num2(t), c], solA: [num2(t), c, num2(x)], numeros: [x], data: {t, c, ra}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8695-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8695-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8695)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (microbiota, cultivo, biopelicula, citocinas, qpcr, herida)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
