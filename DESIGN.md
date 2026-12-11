---
name: Taza A
description: Una mesa de cata nocturna, vista como el tablero de un juego.
colors:
  table: "#141f54"
  table-deep: "#111a46"
  tray: "#202c65"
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
typography:
  display:
    fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif'
    fontWeight: 700
    lineHeight: 0.89
    letterSpacing: "-0.018em"
  heading:
    fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif'
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.018em"
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    fontSize: "1rem"
    lineHeight: 1.5
  action:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    fontSize: "1rem"
    fontWeight: 730
    lineHeight: 1.2
  choice:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    fontSize: "0.92rem"
    fontWeight: 680
  brand:
    fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif'
    fontSize: "2.06rem"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "0.015em"
rounded:
  action: "0.5rem"
  choice: "0.42rem"
  field: "0.45rem"
  tray: "0.75rem"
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
  ballot-progress-current:
    backgroundColor: "{colors.tangerine}"
    textColor: "{colors.on-action}"
  ballot-tray:
    backgroundColor: "{colors.tray}"
    rounded: "{rounded.tray}"
  note-choice:
    backgroundColor: "#1b275f"
    textColor: "{colors.ceramic}"
    typography: "{typography.choice}"
    rounded: "{rounded.choice}"
    padding: "0.51rem 0.6rem"
  note-choice-selected:
    backgroundColor: "{colors.ceramic}"
    textColor: "{colors.on-action}"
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

La interfaz acompaña la escena con títulos condensados, texto claro y acciones breves en voseo salvadoreño. Preguntas, controles, estados y resultados se leen y se operan en HTML.

**Key Characteristics:**

- Cobalto oscuro de borde a borde y mandarina en la acción que hace avanzar la ronda.
- Luz cálida dirigida, relleno frío y sombras de contacto en la taza y las fichas.
- Encuadres ortográficos por etapa e información de juego en HTML.

## Colors

### Primary

- **Mandarina** (`tangerine`) para la acción principal y el paso actual. `tangerine-lit` aclara la acción al pasar el puntero. `on-action` da contraste al texto y la flecha.
- **Durazno** (`focus`) para el contorno visible del foco, con `2px` de grosor y `4px` de separación.

### Secondary

- **Notas de cata** (`cacao`, `naranja`, `caramelo`, `flores`, `nuez`, `miel`) para las fichas, los puntos de las opciones y los resultados de esa nota. El color de naranja pertenece también a la leyenda de cata y conserva el nombre de la nota a su lado.

### Neutral

- **Cobalto** (`table`) para el fondo, **azul profundo** (`table-deep`) para los campos, **bandeja** (`tray`) para la papeleta y **pista** (`surface`) para las barras.
- **Cerámica** (`ceramic`) para el texto principal y las opciones elegidas. **Neblina** (`muted`) para instrucciones y metadatos, y **guía** (`line`) para las divisiones finas.

**The Mandarin Rule.** Reservá la mandarina de la interfaz para la acción que hace avanzar la ronda y para señalar el paso actual. Usá blanco cerámica para marcar opciones elegidas.

## Typography

Barlow Condensed 700, con Arial Narrow como primera alternativa, reúne marca, titulares y valores destacados. La pila del sistema sostiene el cuerpo y los controles.

- **Inicio.** La pregunta usa `clamp(3.7rem, 8vw, 7rem)` en escritorio y `clamp(3.25rem, 13.75vw, 5.25rem)` hasta `600px`, con `3rem` hasta `360px`. «Sabe igual?» pasa a la segunda línea en móvil.
- **Títulos de ronda.** Los `h1` generales van de `2.9rem` a `5.4rem` y la papeleta usa de `2.25rem` a `4rem`. Los `h2` van de `1.75rem` a `2.42rem`.
- **Lectura.** El cuerpo usa `1rem` con interlineado `1.5`. Los controles de elección usan `0.92rem` y pasan a `0.88rem` hasta `600px`. Los conteos y números de paso usan cifras tabulares.

## Layout

El margen lateral usa `clamp(1rem, 4vw, 4.5rem)`. El contenido mide hasta `62rem`, el formulario de preparación hasta `40rem` y la escena centrada hasta `91rem`. La altura de la escena usa `svh` con límites propios de cada etapa.

La cuadrícula de notas pasa de seis a tres columnas hasta `800px`. Hasta `600px`, la acción de inicio ocupa el ancho disponible hasta `24rem`, la papeleta toma el ancho de la ventana y sus acciones respetan el área segura inferior. Los recuentos del resultado pasan a una columna. Hasta `360px`, las opciones de nota reducen el espaciado lateral y el diámetro de su punto.

## Elevation & Depth

En la escena, una luz cálida incide desde arriba a la izquierda. Una luz ambiental fría y otra de contorno separan la cerámica mate del tablero. Las sombras físicas anclan los objetos al plano. Una máscara horizontal y vertical funde la escena en el cobalto de la página.

En HTML, el fondo de la bandeja y los filetes definen las capas. El doble contorno de la opción elegida usa `0 0 0 2px var(--tray), 0 0 0 3px var(--ceramic)`. La ficha estática usa `1px 2px #172955, 2px 4px 4px #0d153a70` para conservar el canto y la sombra sobre el tablero.

## Shapes

Los círculos aparecen en el borde de la taza, el platillo, las guías, las fichas, la marca y los números de paso. Los controles rectangulares usan radios cortos y borde de `1px`. La bandeja tiene esquinas de `0.75rem` en escritorio y se alinea a los bordes en móvil.

## Components

- **Acciones.** El botón principal usa mandarina, texto oscuro y flecha cuando anticipa un avance. El secundario usa un filete claro y la acción de texto se apoya en el nombre, el subrayado o una flecha de regreso. Comparten una altura mínima de `3rem` y el foco visible. El principal se aclara al pasar el puntero y pasa a azul apagado mientras está deshabilitado.
- **Campos.** La etiqueta queda encima del campo de azul profundo, con texto cerámica y borde visible. Las opciones excluyentes usan radios nativos. Los errores aparecen como texto junto a los controles y se anuncian como alertas.
- **Papeleta y progreso.** Tres pasos sobre una línea inferior distinguen el paso actual y los ya recorridos. Las opciones de nota combinan punto y nombre. Una opción elegida toma el fondo cerámica y un doble contorno, y una opción deshabilitada baja el contraste de fondo y borde.
- **Mesa y fichas.** La cámara ortográfica usa cinco poses fijas, declaradas en `components/table-layout.ts`. Inicio presenta la taza de frente en ángulo, preparación la acerca, la papeleta la mira desde arriba, espera la desplaza hacia el fondo y revelación la coloca a la derecha. WebGL acerca a la taza las fichas de las notas elegidas o de la predicción. En la espera, cada voto recibido ocupa una ficha boca abajo. En la revelación se levantan y giran hacia su cara grabada, agrupadas por nota. Con movimiento reducido, la cámara y las fichas saltan a su posición final.
- **Mesa estática.** Cada encuadre tiene un WebP de escritorio y otro móvil, capturados desde la misma cámara de Three.js y disponibles en `public/mesa/`. Mientras carga WebGL, o si falla o pierde el contexto, se muestra la captura. Las fichas redondas de los votos se superponen en HTML y CSS. La proyección ortográfica, la escala y las posiciones provienen de las mismas poses y del mismo cálculo de distribución que WebGL. Los rótulos y recuentos de HTML acompañan ambas versiones de la mesa.
- **Resultados.** La predicción y la nota de la mesa comparten una comparación con divisiones finas. Las barras redondeadas repiten el color de cada nota junto al nombre y el total. El cuerpo usa barras neutras.

## Do's and Don'ts

### Do:

- **Do** mantené la taza y las fichas en el mismo plano de luz, con las guías y el cobalto del tablero.
- **Do** usá voseo en títulos y acciones de la ronda, con instrucciones como «Elegí hasta dos notas».
- **Do** conservá las poses fijas con movimiento reducido y actualizá las capturas WebP si cambia su cámara o el tablero.

### Don't:

- **Don't** pintés de mandarina las opciones seleccionadas de la papeleta. Usá el fondo cerámica y el doble contorno.
- **Don't** pongás preguntas, controles ni recuentos dentro del canvas o de la captura. Mantenelos en HTML.
- **Don't** dependás únicamente del color para comunicar una nota, una selección o un resultado. Incluí nombres, estados de selección y conteos.
