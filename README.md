# STOA — Manual técnico del arte de vivir

**🌐 Ver en vivo: [stoa101.pages.dev](https://stoa101.pages.dev)**

> *«Primero dite quién quieres ser; después, haz lo que tengas que hacer.»*
> — Epicteto, *Discursos* III.23.1

**STOA** es un sitio web para aprender estoicismo desde cero. Lo presenta como un **plano técnico**: cada sección es una *lámina* dibujada a plumilla, con retícula de papel milimetrado, cotas, cajetín y trazos que se dibujan solos mientras lees.

El estoicismo nació en Atenas hacia el 300 a. C., cuando Zenón de Citio empezó a enseñar bajo la *Stoa Poikile*, el «pórtico pintado» del ágora. De ese pórtico viene el nombre de la escuela, y también el de este proyecto. STOA quiere que esas ideas se puedan leer, explorar y practicar cada día: un pasaje diario, los filósofos que construyeron la escuela, las cuatro virtudes, una caja de herramientas para practicarlas y una biblioteca básica para seguir aprendiendo.

No hace falta saber nada de filosofía. Basta con curiosidad y unos minutos al día.

---

## Índice

- [Las láminas](#las-láminas)
- [Diseño e interacción](#diseño-e-interacción)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo ejecutarlo](#cómo-ejecutarlo)
- [Cómo editar el contenido](#cómo-editar-el-contenido)
- [Fuentes y notas](#fuentes-y-notas)
- [Autor](#autor)

---

## Las láminas

El sitio tiene una portada y seis láminas numeradas, de la `00` a la `05`.

### Portada · `index.html`

La puerta de entrada al manual.

- **Esfera armilar 3D** dibujada como plano técnico. Gira despacio y se puede arrastrar. Representa el cosmos ordenado por el *lógos*.
- **Pasaje de hoy**: el texto estoico que toca según la fecha, con un enlace para leerlo y practicarlo.
- **Marquesina** con las cuatro virtudes en griego: ΣΟΦΙΑ, ΔΙΚΑΙΟΣΥΝΗ, ΑΝΔΡΕΙΑ y ΣΩΦΡΟΣΥΝΗ.
- **Índice de láminas**: cinco tarjetas con iconos técnicos animados.
- **El pórtico pintado**: el origen del nombre «estoico» y las tres partes de la filosofía según el símil del huerto (lógica, física y ética). Lo acompaña una **columna dórica en vista explosionada** cuyas piezas se ensamblan al hacer scroll.

### Lámina 00 · Bienvenida · `bienvenida.html`

Una introducción de unos 8 minutos para quien empieza.

- Saludo **χαῖρε** («¡alégrate!») presentado como entrada de diccionario, con pronunciación y acepciones.
- **Alzado de la Stoa Poikile**: cada intercolumnio del pórtico es una lámina del manual y lleva a ella al pulsarlo.
- **Etimología**: el recorrido de la palabra desde *στοά* hasta el «estoico» del diccionario actual.
- **Qué es el estoicismo**: las tres ideas en las que se apoya todo el sistema. No todo depende de ti; el único bien es el carácter; vivir según la naturaleza.
- **Qué no es**: los mitos más comunes, desmontados.
- **Qué vas a aprender**: el programa del manual, lámina por lámina.
- **Un día estoico** en tres tiempos: prepararse por la mañana, atender durante el día y revisar por la noche.
- **Vocabulario mínimo**: los términos griegos clave.

### Lámina 01 · Pasaje diario · `pasaje.html`

**365 pasajes**, uno para cada día del año, sacados de:

- Marco Aurelio: *Meditaciones*
- Séneca: *Cartas a Lucilio* y *Diálogos*
- Epicteto: *Enquiridión* y *Discursos*
- Musonio Rufo y Zenón

Cada pasaje trae su **referencia exacta** (libro y capítulo) y un **ejercicio de reflexión** para ponerlo en práctica ese día. Funciones:

- **Reloj de sol anual** arrastrable para elegir cualquier día del año.
- Navegación por fechas (anterior, siguiente, hoy).
- **Cuaderno personal**: tus notas se guardan en el navegador con `localStorage` y no salen nunca de tu equipo.

### Lámina 02 · Filósofos · `filosofos.html`

Los «arquitectos de la Stoa».

- **Regla del tiempo** interactiva con los tres periodos: Stoa Antigua, Stoa Media y Stoa Imperial.
- **Nueve maestros**, cada uno con un **retrato a plumilla generado por código** (`js/bust.js`): Zenón de Citio, Cleantes de Aso, Crisipo de Solos, Panecio de Rodas, Posidonio de Apamea, Séneca, Musonio Rufo, Epicteto y Marco Aurelio.
- Una ficha por filósofo: origen, papel en la escuela, obras, idea principal, una anécdota y una cita con su fuente.
- **La Stoa después de la Stoa**: los herederos del estoicismo a lo largo de la historia.

### Lámina 03 · Virtudes · `valores.html`

Las cuatro virtudes cardinales.

- **Mecanismo de cuatro engranajes**, uno por virtud: sabiduría (*sophía*), justicia (*dikaiosýne*), coraje (*andreía*) y templanza (*sophrosýne*). Al pulsar un engranaje se abre su ficha: definición, partes, vicio opuesto, práctica diaria y una cita.
- **¿Depende de mí?**: un ejercicio interactivo sobre la *dicotomía del control* de Epicteto.
- **Siguiente lámina**: enlace a las herramientas del oficio, donde se practican.

### Lámina 04 · Herramientas del oficio · `herramientas.html`

Ocho prácticas estoicas convertidas en instrumentos de taller y guardadas en una caja de bandejas.

- **Caja de bandejas articuladas** en perspectiva caballera. Al hacer scroll se sueltan los cierres y se despliegan sus cuatro bandejas: **Juicio** (tamiz y lupa), **Tiempo** (reloj de arena y barómetro), **Perspectiva** (astrolabio y compás) y **Forja** (yunque y plomada). En el fondo está el *Enquiridión*, «lo que se tiene a mano». En móvil la caja se abre sola, y con `prefers-reduced-motion` aparece ya abierta.
- **Ficha técnica** de cada herramienta: despiece con piezas numeradas, principio, término griego o latino, modo de empleo, por qué esa herramienta, cuándo usarla y fuente antigua. Cada herramienta tiene su microanimación: el tamiz criba, la aguja del barómetro oscila, el compás traza su círculo, la plomada se balancea…
- **Lista de piezas** navegable con el teclado y **herramienta del día**, que cambia según la fecha.
- **Jornada del artesano**: qué herramientas usar al amanecer, durante el día y al anochecer.

### Lámina 05 · Lecturas · `lecturas.html`

Una «lista de piezas» con los libros para seguir aprendiendo.

- **Por dónde empezar**: una ruta de lectura recomendada.
- **Biblioteca** de 14 obras, cada una dibujada como un libro en perspectiva caballera, con nivel, extensión, por qué leerla y cómo empezarla.
  - Clásicos: *Enquiridión*, *Meditaciones*, *Sobre la brevedad de la vida*, *Sobre la tranquilidad del alma*, *Cartas a Lucilio*, *Discursos*, las *Disertaciones* de Musonio Rufo, *Sobre los deberes* de Cicerón y el libro VII de Diógenes Laercio.
  - Modernos: *El arte de la buena vida* (Irvine), *Cómo ser un estoico* (Pigliucci), *El obstáculo es el camino* (Holiday), *Cómo pensar como un emperador romano* (Robertson) y *La ciudadela interior* (Hadot).
- **Filtros** por nivel (inicial, intermedio, avanzado) y tipo (clásico, moderno).

---

## Diseño e interacción

Todo el sitio imita un plano de arquitecto o una lámina de grabado:

- **Retícula viva**: papel milimetrado dibujado en `<canvas>` que respira y se deforma como una lupa de tinta alrededor del cursor.
- **Cursor de dibujante**: cruz con anillo y coordenadas X/Y en tiempo real. Al pasar sobre algo interactivo cambia de etiqueta (`→ ABRIR`, `◐ TEMA`…).
- **Trazos que se dibujan**: las ilustraciones SVG se trazan por capas (construcción, contorno, sombreado, cotas) cuando entran en pantalla.
- **Tipografía animada**: efecto de máquina de escribir, *scramble* técnico en la navegación y palabras que se asientan como tinta.
- **Cotas reactivas**: al pasar sobre una tarjeta aparecen sus medidas reales en milímetros.
- **Marco de lámina** con marcas de registro, una **regla de desplazamiento** que indica el progreso de lectura y un **cajetín** en el pie con fecha, hora y escala, como en un plano de verdad.
- **Tema claro y oscuro**, que se recuerda entre visitas y cambia con una transición de vista.
- **Transiciones entre láminas** con *View Transitions* y un barrido de respaldo para los navegadores que no las soportan.
- **Parallax** sutil y botones con atracción magnética.

### Accesibilidad y rendimiento

- Respeta `prefers-reduced-motion`: si el usuario lo pide, se desactivan las animaciones.
- Enlace «Saltar al contenido», `aria-label` descriptivos en todas las figuras SVG y regiones `aria-live` para los avisos.
- Los efectos de cursor solo se activan con puntero fino (ratón), y la versión móvil tiene menú desplegable.
- La retícula se limita a ~30 fps y se pausa cuando la pestaña no está visible.

---

## Tecnologías

- **HTML5**, **CSS3** y **JavaScript vanilla** (ES5, sin frameworks).
- **SVG** para todas las ilustraciones, generadas por código, y **Canvas 2D** para la retícula.
- **Google Fonts**: [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) para los textos y [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) para las etiquetas técnicas.
- **Sin dependencias, sin build y sin servidor**: son archivos estáticos.

---

## Estructura del proyecto

```
stoa/
├── index.html            Portada
├── bienvenida.html       Lámina 00 · Bienvenida
├── pasaje.html           Lámina 01 · Pasaje diario
├── filosofos.html        Lámina 02 · Filósofos
├── valores.html          Lámina 03 · Virtudes
├── herramientas.html     Lámina 04 · Herramientas del oficio
├── lecturas.html         Lámina 05 · Lecturas
│
├── css/
│   ├── base.css          Variables, temas, tipografía, layout, navegación y pie
│   ├── drawing.css       Estilos de trazo SVG, tramas y capas de dibujo
│   ├── motion.css        Animaciones, revelados y transiciones
│   └── pages.css         Estilos específicos de cada lámina
│
└── js/
    ├── sketch.js         Utilidades de dibujo: SVG, tramas de grabado, animación
    │                     de trazado, engranajes, efectos de texto
    ├── core.js           Común a todas las láminas: tema, retícula viva, cursor,
    │                     revelados, cotas, navegación, cajetín y transiciones
    ├── bust.js           Generador de retratos a plumilla (curvas Catmull-Rom,
    │                     tramas, cabeza, barba, vestimenta)
    │
    ├── data/             Contenido (fácil de editar)
    │   ├── pasajes.js    365 pasajes con referencia y ejercicio
    │   ├── filosofos.js  Periodos y fichas de los nueve filósofos
    │   ├── valores.js    Las cuatro virtudes y dicotomía del control
    │   ├── herramientas.js Bandejas, momentos del día y las ocho herramientas
    │   └── lecturas.js   Biblioteca de libros
    │
    └── pages/            Lógica e ilustraciones de cada lámina
        ├── home.js       Esfera armilar, pasaje de hoy, marquesina, columna dórica
        ├── bienvenida.js Alzado de la Stoa, un día estoico
        ├── pasaje.js     Pasaje del día, cuaderno, reloj de sol anual
        ├── filosofos.js  Regla del tiempo, retratos, fichas, herederos
        ├── valores.js    Engranajes, «¿depende de mí?»
        ├── herramientas.js Caja de bandejas, dibujo de herramientas, ficha, jornada
        └── lecturas.js   Libros en perspectiva caballera, filtros, ruta
```

---

## Cómo ejecutarlo

Es un sitio estático, así que hay dos opciones:

**1. Abrir directamente**: haz doble clic en `index.html`.

**2. Con un servidor local** (recomendado, para que funcionen bien las transiciones y `localStorage`):

```bash
# Con Python
python -m http.server 8000

# o con Node.js
npx serve .
```

Después abre <http://localhost:8000> (o la URL que indique `serve`).

### Publicación

El sitio está publicado en **[Cloudflare Pages](https://stoa101.pages.dev)** (plan gratuito), conectado a este repositorio: **cada `git push` a `main` lo vuelve a desplegar solo**, sin build. Cloudflare sirve las páginas con URLs limpias (`/pasaje` en lugar de `/pasaje.html`).

Al ser estático, también funcionaría en cualquier otro hosting (GitHub Pages, Netlify, Vercel…) subiendo la carpeta tal cual.

---

## Cómo editar el contenido

Todo el contenido está en `js/data/`, separado de la lógica, así que se puede ampliar sin tocar el código de las láminas.

**Pasajes** (`js/data/pasajes.js`): un objeto por día, en orden.

```js
{ a: 'Marco Aurelio',        // autor
  o: 'Meditaciones',         // obra
  r: 'V.20',                 // referencia (libro.capítulo)
  t: 'Lo que impide la acción hace avanzar la acción...',  // texto
  q: 'Elige un obstáculo de esta semana...' }              // ejercicio del día
```

**Filósofos** (`js/data/filosofos.js`): `name`, `born`/`died` (los años a. C. van en negativo), `periodo`, `origin`, `role`, `works`, `idea`, `fact`, `quote`, `ref` y un objeto `face` con los rasgos que usa `bust.js` para dibujar el retrato (pelo, barba, nariz, ojos, edad, vestimenta…).

**Virtudes** (`js/data/valores.js`): `name`, `greek`, `translit`, `def`, `parts`, `vice`, `practice`, `quote`, `ref`.

**Herramientas** (`js/data/herramientas.js`): cada principio tiene `term`, `latin`, `def`, `practice`, `why` y `ref`, más `tool` (el dibujo que usa, de los definidos en `js/pages/herramientas.js`), `toolName`, `tray` (bandeja `A`–`D`, definidas en `STOA.bandejas`) y `when` (`manana` | `dia` | `noche`, definidos en `STOA.momentos`).

**Lecturas** (`js/data/lecturas.js`): `title`, `subtitle`, `author`, `date`, `nivel` (`inicial` | `intermedio` | `avanzado`), `tipo` (`clasico` | `moderno`), `pages`, `why`, `start`.

---

## Fuentes y notas

- Los pasajes son versiones en español hechas a partir de las **obras originales, que son de dominio público**. Cada uno lleva su referencia de libro y capítulo para poder consultarlo en cualquier edición.
- Las fechas de los autores antiguos son **aproximadas**. Las fuentes principales son Diógenes Laercio (*Vidas de los filósofos ilustres*, libro VII) y las obras conservadas de cada autor.
- Las obras modernas de la sección de lecturas aparecen solo como recomendaciones. Sus derechos pertenecen a sus autores y editoriales.

---

## Autor

Hecho por **Luis García** · @iaconluis

[X](https://x.com/iaconluis) · [YouTube](https://www.youtube.com/@iaconluis) · [TikTok](https://www.tiktok.com/@iaconluis) · [Instagram](https://www.instagram.com/iaconluis_/)
