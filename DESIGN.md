---
name: Taza A
description: Una mesa de cata nocturna, vista como el tablero de un juego.
colors:
  table: "#141f54"
  table-deep: "#111a46"
  surface: "#25336e"
  ceramic: "#f5f4ee"
  muted: "#bac5ec"
  line: "#6574a98c"
  tangerine: "#ff9d52"
  tangerine-lit: "#ffb67c"
  on-action: "#221731"
  focus: "#ffd19e"
  cacao: "#e0a485"
  naranja: "#ff9d53"
  caramelo: "#e8bf78"
  flores: "#c9b9ed"
  nuez: "#8dcaba"
  miel: "#efd889"
  frutal: "#f5a9bd"
  tostado: "#cfa591"
typography:
  display:
    fontFamily: 'Karrik, "Gabarito Variable", sans-serif'
    fontWeight: 400
    lineHeight: 0.94
    letterSpacing: "-0.038em"
  heading:
    fontFamily: '"Gabarito Variable", system-ui, sans-serif'
    fontWeight: 650
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  body:
    fontFamily: '"Gabarito Variable", system-ui, sans-serif'
    fontSize: "1rem"
    lineHeight: 1.5
  action:
    fontFamily: '"Gabarito Variable", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 730
    lineHeight: 1.2
  choice:
    fontFamily: '"Gabarito Variable", system-ui, sans-serif'
    fontSize: "0.92rem"
    fontWeight: 680
  brand:
    fontFamily: 'Karrik, "Gabarito Variable", sans-serif'
    fontSize: "1.9rem"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.02em"
rounded:
  action: "0.5rem"
  choice: "0.42rem"
  field: "0.45rem"
  meter: "10px"
spacing:
  gutter-min: "1rem"
  gutter-max: "4.5rem"
  content-width: "62rem"
  scene-width: "91rem"
  form-width: "40rem"
  choices-gap: "0.55rem"
components:
  button-primary:
    backgroundColor: "{colors.tangerine}"
    textColor: "{colors.on-action}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.66rem 1.2rem"
  button-primary-hover:
    backgroundColor: "{colors.tangerine-lit}"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.ceramic}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.66rem 1.2rem"
  button-text:
    backgroundColor: transparent
    textColor: "{colors.ceramic}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.66rem 1.2rem"
  input-field:
    backgroundColor: "{colors.table-deep}"
    textColor: "{colors.ceramic}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0.72rem 0.85rem"
  brand-link:
    textColor: "{colors.ceramic}"
    typography: "{typography.brand}"
  note-choice:
    textColor: "{colors.ceramic}"
    typography: "{typography.choice}"
  note-choice-selected:
    textColor: "{colors.tangerine-lit}"
  vote-chip:
    backgroundColor: "#4d65b2"
  tally-track:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.meter}"
    height: "0.45rem"
---

# Design System: Taza A

## Overview

**Creative North Star: «Una mesa de cata nocturna, vista como el tablero de un juego»**

La taza de cerámica blanca mate y su platillo ocupan el foco de luz sobre un tablero de cobalto oscuro. Las guías concéntricas sitúan la taza y las fichas redondas en el mismo plano. El encuadre cambia con la ronda y se abre cuando llega el momento de ver los votos.

Karrik da carácter a la marca, la portada y la nota ganadora. Gabarito acompaña las fichas con preguntas y acciones breves en voseo salvadoreño. Preguntas, controles, estados y resultados se leen y se operan en HTML.

**Key Characteristics:**

- Cobalto oscuro de borde a borde y mandarina en la acción que hace avanzar la ronda.
- Luz cálida dirigida, relleno frío y sombras de contacto en la taza y las fichas.
- Encuadres ortográficos por etapa e información de juego en HTML.

## Colors

### Primary

- **Mandarina** (`tangerine`) para la acción principal. `tangerine-lit` aclara la acción al pasar el puntero y distingue las fichas elegidas. `on-action` da contraste al texto y la flecha.
- **Durazno** (`focus`) para el contorno visible del foco, con `2px` de grosor y `4px` de separación.

### Secondary

- **Notas de cata** (`cacao`, `naranja`, `frutal`, `caramelo`, `flores`, `nuez`, `miel`, `tostado`) para las fichas y los nombres junto a sus recuentos. La clave histórica `naranja` se presenta como Cítricos.

### Neutral

- **Cobalto** (`table`) para el fondo, **azul profundo** (`table-deep`) para los campos y **pista** (`surface`) para las barras de cuerpo.
- **Cerámica** (`ceramic`) para el texto principal. **Neblina** (`muted`) para instrucciones y metadatos, y **guía** (`line`) para las divisiones finas.

## Typography

Karrik Regular se sirve desde `public/fonts/`. Activá las mayúsculas alternas (`ss01`) en la marca y la nota ganadora. El titular de portada usa Karrik en caja de oración.

Gabarito Variable se usa para las preguntas, las instrucciones y los controles. El cuerpo usa `1rem` con interlineado `1.5`. Los recuentos usan cifras tabulares.

## Layout

El margen lateral usa `clamp(1rem, 4vw, 4.5rem)`. El contenido mide hasta `62rem`, el formulario de preparación hasta `40rem` y la escena centrada hasta `91rem`. La altura de la escena usa `svh` con límites propios de cada etapa.

La portada enmarca la taza a la derecha y deja la invitación en el borde inferior izquierdo. En móvil, la taza queda arriba y la invitación entra desde abajo. En la papeleta, la pregunta va encima de la mesa y las acciones se alinean al borde inferior. Los nombres y controles de las fichas comparten sus posiciones con la geometría 3D.

## Elevation & Depth

En la escena, una luz cálida incide desde arriba a la izquierda. Una luz ambiental fría y otra de contorno separan la cerámica mate del tablero. Las sombras físicas anclan los objetos al plano. Una máscara horizontal y vertical funde la escena en el cobalto de la página.

Las fichas elegidas se elevan y su contorno mandarina marca la selección. Los filetes separan las acciones y el detalle de la ronda del encuadre de la mesa.

## Shapes

Los círculos aparecen en el borde de la taza, el platillo, las guías, las fichas y la marca. Los controles rectangulares usan radios cortos y borde de `1px`.

## Components

- **Acciones.** El botón principal usa mandarina, texto oscuro y flecha cuando anticipa un avance. El secundario usa un filete claro y la acción de texto se apoya en el nombre, el subrayado o una flecha de regreso. Comparten una altura mínima de `3rem` y el foco visible. El principal se aclara al pasar el puntero y pasa a azul apagado mientras está deshabilitado.
- **Campos.** La etiqueta queda encima del campo de azul profundo, con texto cerámica y borde visible. Las opciones excluyentes usan radios nativos. Los errores aparecen como texto junto a los controles y se anuncian como alertas.
- **Papeleta y progreso.** Un indicador junto a la instrucción ubica la pregunta en la secuencia. Seleccioná hasta dos fichas de nota, luego una ficha de cuerpo y una de predicción. Las fichas tienen nombre, foco visible y un objetivo de al menos `44px` de alto.
- **Mesa y fichas.** La cámara ortográfica usa cinco poses fijas, declaradas en `components/table-layout.ts`. Inicio presenta la taza de frente en ángulo, preparación la acerca, la papeleta la mira desde arriba, espera la desplaza hacia el fondo y revelación la coloca a la derecha. En la espera, cada voto recibido ocupa una ficha boca abajo. Al revelar, las fichas giran y se agrupan por nota. Con movimiento reducido, la cámara y las fichas saltan a su posición final.
- **Mesa estática.** Cada encuadre tiene un WebP de escritorio y otro móvil, capturados desde la misma cámara de Three.js y disponibles en `public/mesa/`. Mientras carga WebGL, o si falla o pierde el contexto, se muestra la captura. Las fichas redondas de los votos se superponen en HTML y CSS. La proyección ortográfica, la escala y las posiciones provienen de las mismas poses y del mismo cálculo de distribución que WebGL. Los rótulos y recuentos de HTML acompañan ambas versiones de la mesa.
- **Resultados.** El titular presenta el resultado de la mesa. «Lo que marcó la mesa» coloca el total de personas junto al recuento 3D. Cada fila alinea su cifra con las fichas y muestra el denominador cuando hay espacio. «Tu predicción» tiene una sección propia con la ficha elegida, cuántas personas la marcaron y el acierto cuando corresponde. «De la bolsa» identifica la procedencia de las notas. El cuerpo de la taza conserva dos barras con sus cifras.

## Referencias de la revelación

La revisión eliminó metadatos atenuados que mezclaban la participación con la predicción y explicaciones que repetían la unidad o la procedencia. Nielsen Norman Group observó jerarquías débiles e información repetida en prototipos generados a partir de instrucciones amplias. [Estudio de NN/G](https://www.nngroup.com/articles/vague-prototyping/)

En el ranking mundial de noviembre de 2026 de Similarweb, Google y YouTube ocupan los dos primeros lugares. Google identifica la procedencia junto al resultado. YouTube coloca el recuento en el mismo bloque de la encuesta al cerrarla. El medallero de Wikipedia usa encabezados de columna y cifras alineadas para que cada valor tenga contexto en su propia fila. [Ranking de Similarweb](https://www.similarweb.com/top-websites/) · [Procedencia en Google Search](https://developers.google.com/search/docs/appearance/site-names) · [Encuestas de YouTube](https://support.google.com/youtube/answer/2524549/live-chat-basics) · [Medallero de Wikipedia](https://en.wikipedia.org/wiki/2024_Summer_Olympics_medal_table#Medal_table)

La disposición de la predicción y la bolsa responde al ancho del bloque con consultas de contenedor. El recuento conserva la proyección de Three.js para que cada cifra siga a su grupo. `text-wrap: balance` equilibra el titular en empates. El distintivo de la bolsa conserva un borde redondeado como base y adopta un bisel con `corner-shape` cuando el navegador lo admite. [CSS Wrapped 2026](https://chrome.dev/css-wrapped-2026/) · [Consultas de contenedor](https://web-platform-dx.github.io/web-features-explorer/features/container-queries/) · [Text-wrap balance](https://web-platform-dx.github.io/web-features-explorer/features/text-wrap-balance/) · [Compatibilidad de corner-shape](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape)

## Do's and Don'ts

### Do:

- **Do** mantené la taza y las fichas en el mismo plano de luz, con las guías y el cobalto del tablero.
- **Do** usá voseo en títulos y acciones de la ronda, con instrucciones como «Elegí hasta dos notas».
- **Do** conservá las poses fijas con movimiento reducido y actualizá las capturas WebP si cambia su cámara o el tablero.

### Don't:

- **Don't** pongás preguntas, controles ni recuentos dentro del canvas o de la captura. Mantenelos en HTML.
- **Don't** dependás únicamente del color para comunicar una nota, una selección o un resultado. Incluí nombres, estados de selección y conteos.
