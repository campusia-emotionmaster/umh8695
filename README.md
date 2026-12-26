# umh8695 · Mecanismos patológicos en trastornos de la piel

Laboratorios interactivos de **Mecanismos patológicos en trastornos de la piel** (UMH 8695, obligatoria, 5 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8695/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `microbiota`, `cultivo`, `biopelicula`, `citocinas`, `qpcr` o `herida`).

> *English summary.* Six interactive labs supporting Pathological mechanisms of skin disorders (diversity of the skin microbiota with Shannon and Simpson indices; culture and plate counts with exponential growth; biofilms with log reduction, MBEC and the crystal-violet cut-off; cytokines with ELISA standard curves, dilutions and flow-cytometry percentages; gene expression by quantitative PCR with 2^−ΔΔCt; wound closure in a scratch assay). Each follows predict → experiment → explain → practise. All data and patients are simulated; challenges are generated and marked by code; each simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. The app does not diagnose or guide treatment, does not replace the classes, seminars or laboratory, does not prepare the written test or the journal-club presentation and does not design or interpret any real experiment.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Microbiota | Describir una comunidad bacteriana | Abundancia relativa, riqueza, índices de Shannon y Simpson y equitatividad |
| Cultivo | Contar y hacer crecer microorganismos | UFC/mL a partir de las colonias y la dilución, generaciones y crecimiento exponencial |
| Biopelícula | Medir un tratamiento y una biopelícula | Reducción logarítmica, porcentaje eliminado, tolerancia (CMEB/CMI) y punto de corte ODc |
| Citocinas | Cuantificar una citocina y células positivas | Recta patrón de un ELISA, dilución, cambio respecto al control y porcentaje de positivas |
| PCR | Calcular un cambio de expresión génica | ΔCt, ΔΔCt y 2^−ΔΔCt con un gen de referencia |
| Herida | Medir el cierre de una herida in vitro | Porcentaje de cierre, velocidad, tiempo restante y comparación con el control |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

El resultado de aprendizaje de la ficha UMH (RA 1 y RA 3), su descripción y los objetivos formativos, los resultados esperados y la evaluación del programa de la Università del Piemonte Orientale (FA0510, en inglés) son los **literales de las fuentes** (las traducciones al español y al portugués son del equipo) (asignatura 8695, validada el sin validar (ficha UMH «validada N»; programa UPO 2026/27)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial los resultados de aprendizaje de la ficha UMH, su descripción (microbiota fisiológica de la piel y cicatrización de heridas) y los objetivos del programa UPO, solo en su parte de cálculo y razonamiento que se puede practicar sin un caso real.
- **No cubre** la inmunidad de las mucosas y de la piel, la patogenia de la psoriasis, la dermatitis atópica, el acné, la alopecia areata y el vitíligo, los patógenos concretos (bacterias, hongos, VPH, VHS y molusco), la tinción de Gram ni la microscopía, la elección de terapias dermatológicas (parte del RA 1) ni el diseño de proyectos para nuevas dianas, y **no sustituye las clases, los seminarios ni el laboratorio**; **no prepara la prueba escrita** (4 preguntas abiertas y 10 de opción múltiple o verdadero/falso) **ni la presentación del club de revistas**; cada estudiante las prepara con las diapositivas, los artículos y los libros del programa (Schwiertz; Brock; Abbas y colaboradores).
- **No hay** datos de pacientes ni de experimentos reales: los ejemplos son ficticios. La abundancia y la diversidad, el recuento en placa, la reducción logarítmica y el corte de una biopelícula, la curva patrón de un ELISA, el método 2^−ΔΔCt y el cierre de una herida son **modelos docentes con hipótesis simplificadoras**; los umbrales de recuento y de saturación son orientaciones, no normas. La app no diagnostica, no orienta ningún tratamiento ni diseña o interpreta ningún experimento real.
- **Aviso sobre las fuentes:** la ficha UMH solo contiene la descripción y los resultados de aprendizaje 1 y 3 (no hay RA 2), sin objetivos, unidades, horas ni evaluación, y figura como no validada. La ficha indica el semestre 1 y el programa UPO un periodo anual. El programa UPO está en inglés, con dos módulos (Pathology of skin disorders, 3 CFU, y Microbiology of skin disorders, 2 CFU).

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para diagnosticar, orientar un tratamiento ni diseñar o interpretar un experimento real.
- El recuento supone una placa dentro del intervalo contable y un cultivo en fase exponencial; la curva patrón es lineal en su tramo útil; el método 2^−ΔΔCt supone eficiencias del 100 % en los dos genes y un gen de referencia estable; el cierre de la herida supone un ritmo constante y el ensayo no separa migración de proliferación.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (abundancia y diversidad, recuento y crecimiento exponencial, reducción logarítmica y corte de una biopelícula, recta patrón de un ELISA, método 2^−ΔΔCt, cierre de una herida, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Grice y Segre (2011) doi:10.1038/nrmicro2537 · Byrd et al. (2018) doi:10.1038/nrmicro.2017.157 · Kong et al. (2012) doi:10.1101/gr.131029.111 · Stepanović et al. (2000) doi:10.1016/S0167-7012(00)00122-6 · Livak y Schmittgen (2001) doi:10.1006/meth.2001.1262 · Gurtner et al. (2008) doi:10.1038/nature07039 · Shannon (1948) doi:10.1002/j.1538-7305.1948.tb01338.x · Schwiertz; Brock; Abbas y colaboradores (libros del programa UPO, sin DOI) · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)) y Letizia Fracchia ([0000-0003-3505-1919](https://orcid.org/0000-0003-3505-1919), responsable de la asignatura, Università del Piemonte Orientale). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. Letizia Fracchia (ORCID 0000-0003-3505-1919, confianza media: único registro con publicaciones con coautores UPO) figura como responsable de la asignatura en el programa UPO y se incluye como coautora: conviene que confirme su ORCID y su conformidad para publicar bajo MIT. Chiara Porta (ORCID 0000-0002-7183-5561, confianza media: único registro con ese nombre, sin afiliación en ORCID) consta como docente del módulo de patología y no se incluye como coautora sin su consentimiento. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25667957.svg)](https://doi.org/10.5281/zenodo.25667957)

Borrás Rocher, F. y Fracchia, L. (2026). *umh8695: interactive labs for pathological mechanisms of skin disorders (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25667957 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25667958. Los metadatos de cita están en `CITATION.cff`.
