# DayOne — Inglés Americano (A1–A2) & Dev

Plataforma web ligera para hispanohablantes que quieren aprender y practicar **inglés estadounidense** de nivel básico a elemental (**CEFR A1 y A2**) junto con **inglés técnico para programación** (*HTML, CSS, JavaScript, Git, Python y SQL*). Combina **repetición espaciada (SRS)** inspirada en Anki con ejercicios de **recuerdo activo**, audio `en-US` integrado y puntuación estilo Duolingo, sin frameworks ni dependencias externas.

## Cómo usarla

Tienes dos formas de usar DayOne:

### 1. En línea / como app instalada (PWA)
Ábrela directamente en **[https://dayone-en.netlify.app/](https://dayone-en.netlify.app/)** (Netlify) o en **[https://kennywaddell.github.io/DayOne-EN/](https://kennywaddell.github.io/DayOne-EN/)** (GitHub Pages) desde el navegador de tu computadora o celular, e instálala como **Progressive Web App (PWA)** para seguir estudiando sin conexión después de la primera carga.

### 2. Descargando el código fuente (`.zip`, 100% local sin internet)
1. Descarga el repositorio en formato `.zip` y descomprímelo.
2. Haz doble clic en `index.html` para abrirlo directo en tu navegador (`file://`), sin instalar Node, Python ni servidores.
3. *(Opcional)* Si quieres probar el Service Worker y la instalación PWA en local, levanta un servidor estático dentro de la carpeta:

```bash
python3 -m http.server 8080
```

Y abre `http://localhost:8080/`.

---

## Guía rápida de estudio

- **Ruta ordenada, Repaso aleatorio, Difíciles y Desafío Global:** empieza en **Nivel A1** desde la *Unidad 1* (orden progresivo), pulsa **🎲 Repaso aleatorio** en el nivel activo, enfócate en **🎯 Difíciles** con tus tarjetas falladas o acepta **🔥 Desafío Global (410)** para mezclar todas las tarjetas oficiales (A1 + A2 + Dev). Además puedes alternar la dirección con **⇄ ES→EN / EN→ES**.
- **410 tarjetas de memoria (*flashcards*):**
  - **Nivel A1 (190 tarjetas en 9 unidades):** Saludos y cortesía (incluidos modales clásicos), Presentación, Verbo To Be y negación, Preguntas y tiempo, Comida/familia/objetos, Rutina/lugares/clima, Alfabeto/números (1–100)/colores, Días/meses/estaciones/verbos base (`to have`, `to do`), y Animales/cuerpo/cocina.
  - **Nivel A2 (100 tarjetas en 6 unidades):** Pasado simple, Planes y futuro, Comparativos/superlativos/cuantificadores, Modales y presente perfecto, Vida diaria/direcciones/salud, y Adverbios de frecuencia/obligaciones/hogar.
  - **Dev · Código (120 tarjetas en 6 unidades):** Inglés técnico para HTML, CSS, JavaScript, Consola/Errores/Git, Python y Entornos, y SQL/Bases de Datos/Auth.
- **Cinco modos de práctica (Active Recall + Oído):**
  - **Opciones:** selección múltiple con atajos `1`–`4`.
  - **Bloques:** ordena las palabras de la frase entre fichas reales y palabras distractoras.
  - **Escribir:** escritura libre tolerante a puntuación, contracciones en inglés (`don't` / `do not`) y tildes en español (`EN→ES`).
  - **Dictado:** escucha el audio en inglés sin ver el texto y escríbelo (en inglés o traducido al español en `EN→ES`).
  - **Emparejar:** relaciona 4 frases en español con sus 4 equivalentes en inglés en dos columnas.
  - **Auto:** alterna progresivamente entre los 5 modos dentro de la sesión, con **Auto 🔊** reproduciendo la pronunciación antes (en *Dictado* / `EN→ES`) y **2 veces** al responder.
- **Repetición Espaciada (SM-2 mejorado):** cada acierto alarga el repaso (1 día → 3 días → multiplicador dinámico hasta un tope de **31 días**), premiando la escritura directa sin pistas y suavizando los olvidos en tarjetas maduras. Si fallas, la tarjeta vuelve 2 turnos después.
- **Ayudas, recuperación y Tutor:** pide una **💡 Pista** en cualquier momento, pulsa **✅ Ya me la sé** si ya dominas la frase (pasa directo a 31 días), **↻ Repetir** tras responder, o usa **👁️ Ver respuesta** (con confirmación) si te quedas atascado. Al acumular 3 fallos se abre la explicación completa con ejemplo.
- **Mini-Logros y tarjetas PNG en HD:** desbloquea **14 logros** (incluidos *Oído Fino*, *Centenario* y el megalogro *Leyenda DayOne*), escribe tu nombre o apodo si quieres firmarla y descarga tu tarjeta en **PNG HD (`2400×1260`)** tras practicar al menos **15 tarjetas**.
- **Mazos propios, Anki y respaldo:** añade tarjetas, pega listas (`español = inglés | pista`), **importa/exporta archivos de Anki (`.csv` / `.txt`)** en **Mis Mazos**, y respalda todo tu progreso en `.json`.

## Consejos para aprovecharla mejor

- **Constancia corta:** 10–15 minutos al día funcionan mucho mejor que sesiones largas aisladas.
- **Pasa a escribir pronto:** usa *Opciones* para familiarizarte, pero cambia a *Escribir* en cuanto reconozcas las frases para forzar el recuerdo activo real.
- **Haz respaldo periódico:** si limpias los datos del navegador o cambias de equipo, descarga tu `.json` desde **Respaldo**.

## Limitaciones actuales

Conviene tener claros estos límites de la versión actual:
- **Audio universal en los 3 mazos oficiales:** todas las 410 tarjetas oficiales incluyen audio real pregrabado en inglés estadounidense (`en-US`, sprite Opus en `assets/audio/voices.ogg`) que funciona sin internet y sin depender de voces del sistema. Para las tarjetas creadas manualmente en *Mis Mazos* (o si falla el audio empaquetado), usa automáticamente `speechSynthesis` del navegador/Android como respaldo.
- **Sin cuentas ni nube:** el progreso y los mazos propios viven en el `localStorage` de cada navegador; si cambias de dispositivo necesitas exportar/importar tu `.json`.
- **Enfoque actual (A1–A2 & Dev) y próximo Nivel B1:** cubre vocabulario, gramática práctica, comprensión auditiva (`Dictado` + `Auto 🔊`), frases esenciales A1–A2 e inglés técnico de programación, sin evaluación oral por micrófono. En futuras actualizaciones se añadirá el **Nivel B1 (Intermedio)**.

## Estructura del proyecto

- `index.html` — Interfaz principal (`Ruta`, `Mis Mazos`, `Guía`, `Logros`, `Respaldo`).
- `styles.css` — Estilos Mobile-First (`320px+`) con tema oscuro y claro.
- `js/` — Módulos separados sin bundler (`config.js`, `storage.js`, `audio.js`, `share.js`, `custom.js`).
- `app.js` — Orquestador de interfaz, sesión de estudio, 5 modos bidireccionales (`ES↔EN`) y eventos.
- `data/a1.js` — Mazo A1 (`window.DECK_A1`, 190 tarjetas).
- `data/a2.js` — Mazo A2 (`window.DECK_A2`, 100 tarjetas).
- `data/dev.js` — Mazo Dev · Código (`window.DECK_DEV`, 120 tarjetas).
- `data/audio_map.js` — Índice de marcas de tiempo (`window.AUDIO_MAP`) para las 410 locuciones.
- `assets/audio/voices.ogg` — Audio sprite Opus unificado con la voz `en-US` para las 410 tarjetas.
- `assets/icons/` — 36 iconos vectoriales reutilizables para logros.
- `assets/scenes/` — 40 ilustraciones SVG (unDraw) mostradas en las tarjetas de práctica, celebraciones y guía de estudio.
- `scripts/build_audio.py` — Script auxiliar en Python (`edge-tts` + `ffmpeg`) para regenerar el audio sprite si añades nuevas tarjetas.
- `tests/run.js` y `.github/workflows/ci.yml` — Suite de pruebas automáticas en Node e integración continua en cada `push`.
- `manifest.json`, `sw.js`, `icon.svg` y `_headers` — Configuración PWA offline y cabeceras de seguridad para Netlify.
- `LICENSE` — Licencia GNU GPLv3.

## Licencia

Distribuido bajo la licencia **GNU General Public License v3.0 (GPLv3)**. Consulta el archivo [LICENSE](LICENSE) para más detalles.

## Créditos

Proyecto abierto hecho con amor y cariño por **[Kenny Waddell](https://github.com/KennyWaddell/)**.

Iconos vectoriales basados en [Twemoji](https://github.com/jdecked/twemoji) (**CC-BY 4.0**) e ilustraciones de escenas de [unDraw](https://undraw.co/) (código abierto).
