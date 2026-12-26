/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, abunRel, shannonH, simpsonD, pielouJ, riquezaS,   ufcMl, generaciones, tGeneracion, creceN, log10Ufc,   logRed, pctElim, tolerancia, odCorte, catBiofilm,   concElisa, concOriginal, cambioFold, pctPositivas,   deltaCt, deltaDeltaCt, foldQ,   cierrePct, velCierre, tiempoCierre, };', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
const OPC4 = r => r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4;
const sumA = a => a.reduce((x, y) => x + y, 0);
/* 1 · microbiota */
ok(bucle(150, sd => { const r = gen('microbiota', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'It falls' && d.H1 < d.H0 && d.H1 > 0 && cerca(d.dom + 3 * d.o, 100, 1e-9); }), 'microbiota: con una especie dominante el Shannon baja respecto al reparto igual');
ok(bucle(200, sd => { const r = gen('microbiota', 'abund', sd), d = r.data; return cerca(r.ok, d.pc, 1e-9) && d.n < d.tot && Number.isInteger(d.n); }) && bucle(200, sd => { const r = gen('microbiota', 'shannon', sd), d = r.data; return cerca(r.ok, Math.log(d.n), 1e-12) && cerca(r.ok, X.shannonH(Array(d.n).fill(7)), 1e-9); }), 'microbiota: abundancia relativa y Shannon con taxones igual de abundantes');
ok(bucle(200, sd => { const r = gen('microbiota', 'simpson', sd), d = r.data; return sumA(d.t) === 100 && cerca(r.ok, 1 - sumA(d.t.map(x => (x / 100) ** 2)), 1e-12) && r.ok > 0 && r.ok < 1; }) && bucle(200, sd => { const r = gen('microbiota', 'pielou', sd), d = r.data; return cerca(r.ok, d.H / Math.log(d.S), 1e-12) && r.ok > 0.4 && r.ok <= 1; }), 'microbiota: Simpson y equitatividad de Pielou');
/* 2 · cultivo */
ok(bucle(150, sd => { const r = gen('cultivo', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'About a tenth of them' && d.col >= 60 && d.col / 10 >= 6; }), 'cultivo: con una dilución diez veces mayor hay una décima parte de colonias');
ok(bucle(200, sd => { const r = gen('cultivo', 'ufc', sd), d = r.data; return cerca(r.ok * 1e6, d.col / (d.vol * 10 ** -d.e), 1e-3 * r.ok * 1e6) && r.ok > 0.1 && r.ok < 3000; }) && bucle(200, sd => { const r = gen('cultivo', 'logufc', sd), d = r.data; return cerca(r.ok, Math.log10(d.m * 10 ** d.e), 1e-9) && r.ok > 4 && r.ok < 9; }), 'cultivo: UFC/mL en millones y logaritmo decimal');
ok(bucle(200, sd => { const r = gen('cultivo', 'tgen', sd), d = r.data; return cerca(r.ok, d.g, 1e-9) && d.F === 2 ** d.k && cerca(d.T0, d.k * d.g, 1e-9); }) && bucle(200, sd => { const r = gen('cultivo', 'crece', sd), d = r.data; return cerca(r.ok, d.N0 * 2 ** d.k, 1e-9) && cerca(d.t / d.g, d.k, 1e-9) && r.ok > d.N0; }), 'cultivo: tiempo de generación y crecimiento exponencial');
/* 3 · biopelícula */
ok(bucle(150, sd => { const r = gen('biopelicula', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'It is usually much higher than the MIC' && d.mic >= 1; }), 'biopelícula: la CMEB suele ser mucho mayor que la CMI');
ok(bucle(200, sd => { const r = gen('biopelicula', 'logred', sd), d = r.data; return cerca(r.ok, Math.log10((d.m0 * 10 ** d.e0) / (d.m1 * 10 ** d.e1)), 1e-12) && r.ok >= 1.3 && r.ok <= 6.8; }) && bucle(200, sd => { const r = gen('biopelicula', 'pctelim', sd), d = r.data; return cerca(r.ok, 100 - 100 * 10 ** -d.lr, 1e-9) && r.ok > 60 && r.ok < 100; }), 'biopelícula: reducción logarítmica y porcentaje eliminado');
ok(bucle(200, sd => { const r = gen('biopelicula', 'tol', sd), d = r.data; return cerca(r.ok, d.k, 1e-9) && cerca(d.mbec, d.mic * d.k, 1e-9) && r.ok >= 10; }) && bucle(200, sd => { const r = gen('biopelicula', 'odc', sd), d = r.data; return cerca(r.ok, d.m + 3 * d.s, 1e-9) && r.ok > d.m; }), 'biopelícula: tolerancia y punto de corte ODc');
/* 4 · citocinas */
ok(bucle(150, sd => { const r = gen('citocinas', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'Dilute the sample, repeat the assay and multiply the result by the dilution factor' && d.od > d.mx; }), 'citocinas: una densidad óptica por encima del patrón más alto exige diluir y repetir');
ok(bucle(200, sd => { const r = gen('citocinas', 'conc', sd), d = r.data; return cerca(r.ok, d.c, 0.02 * d.c) && d.od <= 1.8 && d.od > d.a0 && cerca(d.od, d.a0 + d.b * d.c, 1e-9); }) && bucle(200, sd => { const r = gen('citocinas', 'dilucion', sd), d = r.data; return cerca(r.ok, d.c * d.f, 1e-9) && r.ok > d.c; }), 'citocinas: concentración con la recta patrón y con la dilución');
ok(bucle(200, sd => { const r = gen('citocinas', 'fold', sd), d = r.data; return cerca(r.ok, d.tr / d.co, 1e-9) && cerca(r.ok, d.ra, 0.01 * d.ra); }) && bucle(200, sd => { const r = gen('citocinas', 'pospct', sd), d = r.data; return cerca(r.ok, d.pc, 0.01) && Number.isInteger(d.pos) && d.pos < d.tot; }), 'citocinas: cambio respecto al control y porcentaje de células positivas');
/* 5 · qPCR */
ok(bucle(150, sd => { const r = gen('qpcr', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'It increases by a factor of 2 raised to the difference in cycles' && d.k >= 2; }), 'qPCR: un Ct menor con el mismo gen de referencia es un aumento de 2 elevado a los ciclos');
ok(bucle(200, sd => { const r = gen('qpcr', 'dct', sd), d = r.data; return cerca(r.ok, d.t - d.ref, 0.01) && r.ok > 0; }) && bucle(200, sd => { const r = gen('qpcr', 'ddct', sd), d = r.data; return cerca(r.ok, d.dd, 1e-9) && cerca(r.ok, d.tr - d.c, 1e-9); }), 'qPCR: ΔCt y ΔΔCt');
ok(bucle(200, sd => { const r = gen('qpcr', 'fold', sd), d = r.data; return cerca(r.ok, 2 ** -d.d, 1e-12) && (d.d < 0 ? r.ok > 1 : r.ok < 1); }) && bucle(200, sd => { const r = gen('qpcr', 'completo', sd), d = r.data; return cerca(r.ok, 2 ** -d.dd, 1e-6 * r.ok + 1e-9) && cerca(d.ddv, d.dd, 1e-9) && cerca(d.rc, 18, 0); }), 'qPCR: expresión relativa 2^−ΔΔCt y cálculo completo con los cuatro Ct');
/* 6 · herida */
ok(bucle(150, sd => { const r = gen('herida', 'pre', sd), d = r.data; return OPC4(r) && r.opc[r.ok].en === 'The treated dish' && d.tr < d.c && d.c < d.w0 && d.vt > d.vc; }), 'herida: la placa tratada, con el hueco más estrecho, cierra más deprisa');
ok(bucle(200, sd => { const r = gen('herida', 'cierre', sd), d = r.data; return cerca(r.ok, d.p, 1e-9) && d.w > 0 && d.w < d.w0 && Number.isInteger(d.w); }) && bucle(200, sd => { const r = gen('herida', 'vel', sd), d = r.data; return cerca(r.ok, d.v, 1e-9) && d.w > 0 && cerca(d.w0 - d.w, d.v * d.t, 1e-9); }), 'herida: porcentaje de cierre y velocidad');
ok(bucle(200, sd => { const r = gen('herida', 'tcierre', sd), d = r.data; return cerca(r.ok, d.k, 1e-9) && cerca(d.w, d.v * d.k, 1e-9); }) && bucle(200, sd => { const r = gen('herida', 'razon', sd), d = r.data; return cerca(r.ok, d.ra, 1e-9) && r.ok > 1; }), 'herida: tiempo para cerrar y razón de velocidades');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('microbiota', {}, null, ahora); ok(e1.pl === 'abund' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'microbiota.abund': {caja: 3, ts: ahora}, 'microbiota.shannon': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('microbiota', caj, 'shannon', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('microbiota', {'microbiota.abund': {caja: 2, ts: ahora}, 'microbiota.shannon': {caja: 2, ts: ahora}, 'microbiota.simpson': {caja: 2, ts: ahora}, 'microbiota.pielou': {caja: 2, ts: ahora}, 'microbiota.pielou': {caja: 1, ts: ahora - 3 * 864e5}}, 'abund', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'microbiota.shannon', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({microbiota: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, cultivo: {pre: {ok: true}, post: [{ok: true}]}, herida: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8695-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'microbiota', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['abund', 1], ['shannon', 1], ['simpson', 0]]), reg('b', [['abund', 1], ['shannon', 0], ['simpson', 0]]), reg('c', [['abund', 0], ['shannon', 0], ['simpson', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['microbiota.simpson'].p === 0 && ag.items['microbiota.abund'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'microbiota.simpson') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.microbiota.retos.abund.enun.pt = ''; copia.cultivo.retos.ufc.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('abund.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
