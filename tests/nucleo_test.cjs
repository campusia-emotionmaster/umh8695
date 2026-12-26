/* Pruebas de la lógica pura de umh8695:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (abundancia relativa y diversidad de Shannon y Simpson, recuento en placa y crecimiento exponencial, reducción logarítmica y corte de una biopelícula, recta patrón de un ELISA, método 2^−ΔΔCt y cierre de una herida in vitro). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · microbiota */
ok(cerca(N.abunRel(50, 1000), 5, 1e-12) && cerca(N.shannonH([1, 1, 1, 1]), Math.log(4), 1e-12) && cerca(N.shannonH([5, 0, 5]), Math.log(2), 1e-12) && cerca(N.simpsonD([70, 20, 10]), 0.46, 1e-12) && cerca(N.pielouJ(Math.log(4), 4), 1, 1e-12) && N.riquezaS([3, 0, 2]) === 2 && N.shannonH([64, 12, 12, 12]) < Math.log(4) && N.simpsonD([64, 12, 12, 12]) < N.simpsonD([25, 25, 25, 25]), 'microbiota: abundancia, Shannon (máximo ln S con reparto igual), Simpson, equitatividad y riqueza');
/* 2 · cultivo */
ok(cerca(N.ufcMl(30, 0.1, 4), 3e6, 1) && cerca(N.generaciones(8), 3, 1e-12) && cerca(N.tGeneracion(8, 90), 30, 1e-9) && cerca(N.creceN(100, 60, 20), 800, 1e-9) && cerca(N.log10Ufc(2, 5), 5.30103, 1e-5) && cerca(N.ufcMl(300, 0.1, 5), 10 * N.ufcMl(30, 0.1, 5), 1e-3), 'cultivo: UFC/mL, generaciones, tiempo de generación, crecimiento exponencial y logaritmo');
/* 3 · biopelícula */
ok(cerca(N.logRed(1e6, 1e3), 3, 1e-12) && cerca(N.pctElim(2), 99, 1e-9) && cerca(N.pctElim(0), 0, 1e-12) && cerca(N.tolerancia(2, 200), 100, 1e-12) && cerca(N.odCorte(0.05, 0.01), 0.08, 1e-12) && N.catBiofilm(0.05, 0.08) === 0 && N.catBiofilm(0.1, 0.08) === 1 && N.catBiofilm(0.2, 0.08) === 2 && N.catBiofilm(0.5, 0.08) === 3, 'biopelícula: reducción logarítmica, porcentaje eliminado, tolerancia, corte ODc y categoría');
/* 4 · citocinas */
ok(cerca(N.concElisa(0.34, 0.04, 0.005), 60, 1e-9) && cerca(N.concOriginal(25, 10), 250, 1e-12) && cerca(N.cambioFold(20, 40), 0.5, 1e-12) && cerca(N.pctPositivas(25, 5000), 0.5, 1e-12), 'citocinas: concentración con la recta patrón, dilución, cambio respecto al control y porcentaje de positivas');
/* 5 · qPCR */
ok(cerca(N.deltaCt(24, 18), 6, 1e-12) && cerca(N.deltaDeltaCt(3, 6), -3, 1e-12) && cerca(N.foldQ(-3), 8, 1e-12) && cerca(N.foldQ(0), 1, 1e-12) && cerca(N.foldQ(1), 0.5, 1e-12) && N.foldQ(-2) > 1 && N.foldQ(2) < 1, 'qPCR: ΔCt, ΔΔCt y expresión relativa 2^−ΔΔCt (negativo = aumento)');
/* 6 · herida */
ok(cerca(N.cierrePct(500, 200), 60, 1e-12) && cerca(N.velCierre(500, 200, 24), 12.5, 1e-12) && cerca(N.tiempoCierre(300, 12.5), 24, 1e-12) && cerca(N.cierrePct(500, 500), 0, 1e-12) && cerca(N.cierrePct(500, 0), 100, 1e-12), 'herida: porcentaje de cierre, velocidad y tiempo restante');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
